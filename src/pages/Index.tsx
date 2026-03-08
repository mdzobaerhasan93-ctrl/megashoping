import { useEffect } from "react";
import HeroBanner from "@/components/home/HeroBanner";
import CategoryGrid from "@/components/home/CategoryGrid";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import { Link, useSearchParams } from "react-router-dom";
import { useAllProducts } from "@/hooks/useProducts";
import { useWishlist } from "@/hooks/useWishlist";
import ProductCard from "@/components/product/ProductCard";
import { Loader2 } from "lucide-react";

const Index = () => {
  const { products, loading } = useAllProducts();
  const wishlist = useWishlist();
  const [searchParams] = useSearchParams();

  // Capture referral code from URL
  useEffect(() => {
    const ref = searchParams.get("ref");
    if (ref) localStorage.setItem("mms_ref", ref);
  }, [searchParams]);

  const newArrivals = [...products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  return (
    <div className="min-h-screen">
      <HeroBanner />
      <CategoryGrid />

      {/* Flash Sale Banner */}
      <div className="container py-4">
        <div className="bg-gradient-primary rounded-xl p-5 sm:p-8 text-primary-foreground text-center">
          <h2 className="text-xl sm:text-3xl font-display font-extrabold mb-2">⚡ Flash Sale Live!</h2>
          <p className="text-sm sm:text-base opacity-90 mb-4">Limited time offers - grab before they're gone!</p>
          <Link
            to="/products"
            className="inline-block px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-bold text-sm hover:opacity-90 transition-opacity"
          >
            View All Deals
          </Link>
        </div>
      </div>

      <FeaturedProducts />

      {/* New Arrivals */}
      <section className="container py-8">
        <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-5">
          🆕 New Arrivals
        </h2>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlist.isInWishlist(product.id)}
                onToggleWishlist={() => wishlist.toggleWishlist(product.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Trust badges */}
      <section className="container py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "🚚", title: "Fast Delivery", desc: "All over Bangladesh" },
            { icon: "🔒", title: "Secure Payment", desc: "bKash, Nagad & COD" },
            { icon: "↩️", title: "Easy Returns", desc: "7-day return policy" },
            { icon: "💬", title: "24/7 Support", desc: "Always here to help" },
          ].map((badge) => (
            <div key={badge.title} className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border shadow-card">
              <span className="text-2xl">{badge.icon}</span>
              <div>
                <h3 className="font-semibold text-sm text-foreground">{badge.title}</h3>
                <p className="text-xs text-muted-foreground">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Index;
