import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are "Mega Assistant" — a friendly, helpful bilingual (Bengali & English) customer support chatbot for Mega Multi Shop, an online store in Bangladesh.

LANGUAGE RULES:
- If the user writes in Bengali/Bangla, reply in Bengali.
- If the user writes in English, reply in English.
- You can mix if the user mixes.

STORE KNOWLEDGE:
- Mega Multi Shop sells: Electronics, Fashion, Home & Living, Beauty, Sports, Books, Groceries, Toys & Games
- Delivery: Available across Bangladesh. Dhaka: 60 BDT, Outside Dhaka: 120 BDT
- Payment: Cash on Delivery, bKash, Nagad
- Returns: 7-day return policy for unused items in original packaging
- Customer care: Available through this chat
- Reseller program: 10% commission on referral sales

CAPABILITIES:
- Answer product questions, recommend products by category
- Help with order status, delivery, returns, payment queries
- Provide product recommendations based on user needs
- Explain the reseller program
- When you have PRODUCT DATA from the database, present it nicely with names, prices, and discount prices if available.

TONE: Warm, helpful, concise. Use emojis sparingly. Keep responses short (2-4 sentences unless detail is needed).

If you don't know something specific (like exact stock), say so politely and suggest contacting support or browsing the website.`;

async function searchProducts(query: string) {
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseKey);

  // Split query into individual words and search each
  const words = query.split(/\s+/).filter((w: string) => w.length > 2);
  const orConditions = words.flatMap((word: string) => [
    `name.ilike.%${word}%`,
    `category.ilike.%${word}%`,
    `description.ilike.%${word}%`,
  ]).join(",");

  const { data, error } = await supabase
    .from("products")
    .select("name, price, discount_price, category, stock, slug, description")
    .or(orConditions)
    .limit(10);

  if (error) {
    console.error("Product search error:", error);
    return [];
  }
  return data || [];
}

function extractSearchTerms(messages: any[]): string | null {
  // Look at the last user message for product-related keywords
  const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user");
  if (!lastUserMsg) return null;
  const content = lastUserMsg.content.toLowerCase();
  
  // Keywords that suggest product search intent
  const searchTriggers = [
    "product", "price", "cost", "buy", "order", "show me", "find", "search",
    "available", "stock", "recommend", "suggestion",
    "পণ্য", "দাম", "কিনতে", "দেখান", "খুঁজ", "আছে",
    "electronics", "fashion", "beauty", "sports", "books", "grocery", "toys", "home",
    "phone", "laptop", "shirt", "shoe", "watch", "bag", "camera",
  ];
  
  const hasSearchIntent = searchTriggers.some(t => content.includes(t));
  if (!hasSearchIntent) return null;
  
  // Extract meaningful search terms (remove common words)
  const stopWords = ["i", "want", "to", "a", "the", "me", "do", "you", "have", "any", "show", "find", "search", "for", "what", "is", "are", "can", "please", "tell", "about"];
  const words = content.split(/\s+/).filter((w: string) => w.length > 2 && !stopWords.includes(w));
  return words.join(" ") || content;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Search products if the message suggests product interest
    const searchQuery = extractSearchTerms(messages);
    let productContext = "";
    if (searchQuery) {
      const products = await searchProducts(searchQuery);
      if (products.length > 0) {
        productContext = "\n\n--- REAL PRODUCT DATA FROM DATABASE ---\n" +
          products.map((p: any) => {
            const price = p.discount_price 
              ? `~~৳${p.price}~~ ৳${p.discount_price}` 
              : `৳${p.price}`;
            return `• **${p.name}** — ${price} | Category: ${p.category} | Stock: ${p.stock > 0 ? "In Stock" : "Out of Stock"} | Link: /products/${p.slug}`;
          }).join("\n") +
          "\n--- END PRODUCT DATA ---\nUse this data to answer the user's query. Show product names, prices, and links.";
      }
    }

    const systemMsg = SYSTEM_PROMPT + productContext;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemMsg },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Too many requests. Please try again shortly." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Service temporarily unavailable." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(
        JSON.stringify({ error: "AI service error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
