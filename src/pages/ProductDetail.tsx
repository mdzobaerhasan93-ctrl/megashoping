import { useParams, Link } from "react-router-dom";
import { Star, ShoppingCart, Minus, Plus, ChevronLeft, Heart, Share2, Copy, MessageCircle, Loader2, Send } from "lucide-react";
import { useProductBySlug, useRelatedProducts } from "@/hooks/useProducts";
import { useWishlist } from "@/hooks/useWishlist";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import ProductCard from "@/components/product/ProductCard";
import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { product, loading } = useProductBySlug(slug || "");
  const { addToCart } = useCart();
  const { user, isReseller } = useAuth();
  const wishlist = useWishlist();
  const [qty, setQty] = useState(1);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const related = useRelatedProducts(product?.category || "", product?.id || "");

  // Capture referral code from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) {
      localStorage.setItem("referralCode", ref);
    }
  }, []);

  if (loading) {
    return (
      <div className="container py-16 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <Link to="/products" className="text-primary hover:underline">Browse products</Link>
      </div>
    );
  }

  const discount = product.discountPrice
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAdd = () => {
    addToCart(product, qty);
    toast.success(`${product.name} added to cart!`);
  };

  const wishlisted = wishlist.isInWishlist(product.id);

  // Generate affiliate link with referral code
  const getAffiliateLink = () => {
    const baseUrl = window.location.origin;
    const refCode = user?.id?.slice(0, 8) || "";
    return `${baseUrl}/product/${product.slug}?ref=${refCode}`;
  };

  const copyAffiliateLink = () => {
    const link = getAffiliateLink();
    navigator.clipboard.writeText(link);
    toast.success("Affiliate link copied!");
    setShowShareMenu(false);
  };

  const shareOnWhatsApp = () => {
    const link = getAffiliateLink();
    const text = `🛒 Check out this product!\n\n*${product.name}*\n💰 Price: ৳${product.discountPrice || product.price}\n\n${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    setShowShareMenu(false);
  };

  const shareOnFacebook = () => {
    const link = getAffiliateLink();
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`, "_blank");
    setShowShareMenu(false);
  };

  return (
    <div className="container py-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link to="/" className="hover:text-primary"><ChevronLeft className="w-4 h-4 inline" /> Home</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-primary capitalize">
          {product.category.replace("-", " ")}
        </Link>
        <span>/</span>
        <span className="text-foreground truncate max-w-[200px]">{product.name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="relative bg-muted rounded-xl aspect-square overflow-hidden flex items-center justify-center">
          {product.images && product.images.length > 0 && product.images[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-muted-foreground font-display text-lg p-8 text-center">{product.name}</span>
          )}
          <button
            onClick={() => wishlist.toggleWishlist(product.id)}
            className="absolute top-3 right-3 p-2 rounded-full bg-card/80 backdrop-blur border border-border hover:bg-card transition-colors"
          >
            <Heart className={`w-5 h-5 ${wishlisted ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
          </button>
        </div>

        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground">
              {product.name}
            </h1>
            {/* Share/Affiliate Button */}
            <div className="relative">
              <button
                onClick={() => setShowShareMenu(!showShareMenu)}
                className="p-2 rounded-lg border border-border bg-card hover:bg-muted transition-colors"
                title="Share product"
              >
                <Share2 className="w-5 h-5 text-muted-foreground" />
              </button>
              {showShareMenu && (
                <div className="absolute right-0 top-full mt-1 w-56 bg-card rounded-lg shadow-elevated border border-border py-2 z-50">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-xs font-semibold text-foreground">
                      {isReseller ? "🎉 Share & Earn Commission!" : "Share this product"}
                    </p>
                    {isReseller && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Earn 10% on every order!
                      </p>
                    )}
                  </div>
                  <button
                    onClick={copyAffiliateLink}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                  >
                    <Copy className="w-4 h-4" /> Copy Link
                  </button>
                  <button
                    onClick={shareOnWhatsApp}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" /> Share on WhatsApp
                  </button>
                  <button
                    onClick={shareOnFacebook}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                  >
                    <Share2 className="w-4 h-4" /> Share on Facebook
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${i < Math.floor(product.rating) ? "fill-accent text-accent" : "text-border"}`}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {product.rating} ({product.reviewCount} reviews)
            </span>
          </div>

          <div className="mb-2 text-xs text-muted-foreground font-mono">
            Product ID: {product.id.slice(0, 8).toUpperCase()}
          </div>

          <div className="mb-4">
            {product.discountPrice ? (
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold text-primary">৳{product.discountPrice}</span>
                <span className="text-lg text-muted-foreground line-through">৳{product.price}</span>
                <span className="px-2 py-0.5 text-xs font-bold rounded bg-secondary text-secondary-foreground">
                  -{discount}%
                </span>
              </div>
            ) : (
              <span className="text-3xl font-bold text-foreground">৳{product.price}</span>
            )}
          </div>

          <p className="text-sm text-muted-foreground mb-4">{product.description}</p>

          <div className="mb-4">
            <span className={`text-sm font-medium ${product.stock > 0 ? "text-success" : "text-destructive"}`}>
              {product.stock > 0 ? `✓ In Stock (${product.stock} available)` : "✕ Out of Stock"}
            </span>
          </div>

          {product.stock > 0 && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-border rounded-lg">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-2 hover:bg-muted transition-colors">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 py-2 font-medium text-sm">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="p-2 hover:bg-muted transition-colors">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={handleAdd}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
            </div>
          )}

          <div className="bg-muted rounded-lg p-4 space-y-2 text-sm">
            <p className="font-medium text-foreground">🚚 Delivery Info</p>
            <p>Dhaka: ৳100 | Outside Dhaka: ৳150</p>
            <p>Estimated delivery: 2-5 business days</p>
          </div>
        </div>
      </div>

      <section className="mb-12">
        <h2 className="text-lg font-display font-bold text-foreground mb-4">Customer Reviews</h2>
        <div className="space-y-3">
          {[
            { name: "Rahim", rating: 5, comment: "Excellent product! Arrived quickly and as described." },
            { name: "Fatima", rating: 4, comment: "Good quality for the price. Would recommend." },
            { name: "Karim", rating: 5, comment: "Very happy with this purchase. Will buy again!" },
          ].map((review, i) => (
            <div key={i} className="bg-card p-4 rounded-lg border border-border">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm">{review.name}</span>
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className={`w-3 h-3 ${j < review.rating ? "fill-accent text-accent" : "text-border"}`} />
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{review.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section>
          <h2 className="text-lg font-display font-bold text-foreground mb-4">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {related.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                isWishlisted={wishlist.isInWishlist(p.id)}
                onToggleWishlist={() => wishlist.toggleWishlist(p.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
