import ProductCard from "@/components/product/ProductCard";
import { useAllProducts } from "@/hooks/useProducts";
import { useWishlist } from "@/hooks/useWishlist";

export default function FeaturedProducts() {
  const { products, loading } = useAllProducts();
  const wishlist = useWishlist();

  const featured = products
    .filter((p) => p.discountPrice && p.discountPrice < p.price)
    .slice(0, 12);

  if (!loading && featured.length === 0) return null;

  return (
    <section className="container py-8">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-xl sm:text-2xl font-display font-bold text-foreground">
          🔥 Featured Deals
        </h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {featured.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isWishlisted={wishlist.isInWishlist(product.id)}
            onToggleWishlist={() => wishlist.toggleWishlist(product.id)}
          />
        ))}
      </div>
    </section>
  );
}
