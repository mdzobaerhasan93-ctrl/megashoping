import { useParams, Link } from "react-router-dom";
import { Star, ShoppingCart, Minus, Plus, ChevronLeft } from "lucide-react";
import { getProductBySlug, products } from "@/data/products";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/product/ProductCard";
import { useState } from "react";
import { toast } from "sonner";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProductBySlug(slug || "");
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);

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

  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 6);

  const handleAdd = () => {
    addToCart(product, qty);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="container py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link to="/" className="hover:text-primary"><ChevronLeft className="w-4 h-4 inline" /> Home</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-primary capitalize">
          {product.category.replace("-", " ")}
        </Link>
        <span>/</span>
        <span className="text-foreground truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* Product */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {/* Image */}
        <div className="bg-muted rounded-xl aspect-square flex items-center justify-center text-muted-foreground font-display text-lg p-8 text-center">
          {product.name}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground mb-2">
            {product.name}
          </h1>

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

          {/* Price */}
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

          {/* Delivery info */}
          <div className="bg-muted rounded-lg p-4 space-y-2 text-sm">
            <p className="font-medium text-foreground">🚚 Delivery Info</p>
            <p>Dhaka: ৳100 | Outside Dhaka: ৳150</p>
            <p>Estimated delivery: 2-5 business days</p>
          </div>
        </div>
      </div>

      {/* Reviews */}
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

      {/* Related */}
      {related.length > 0 && (
        <section>
          <h2 className="text-lg font-display font-bold text-foreground mb-4">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
