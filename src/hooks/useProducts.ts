import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Product } from "@/types";

function mapDbProduct(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    discountPrice: p.discount_price ?? undefined,
    stock: p.stock,
    category: p.category,
    description: p.description || "",
    images: p.images || [],
    rating: p.rating ?? 4.0,
    reviewCount: p.review_count ?? 0,
    createdAt: p.created_at,
  };
}

export function useAllProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setProducts(data.map(mapDbProduct));
      setLoading(false);
    })();
  }, []);

  return { products, loading };
}

export function useProductBySlug(slug: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) { setLoading(false); return; }
    (async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("slug", slug)
        .single();
      if (data) setProduct(mapDbProduct(data));
      setLoading(false);
    })();
  }, [slug]);

  return { product, loading };
}

export function useRelatedProducts(category: string, excludeId: string) {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    if (!category) return;
    (async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("category", category)
        .neq("id", excludeId)
        .limit(6);
      if (data) setProducts(data.map(mapDbProduct));
    })();
  }, [category, excludeId]);

  return products;
}
