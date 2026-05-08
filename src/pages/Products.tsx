import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { List, type RowComponentProps } from "react-window";
import ProductCard from "@/components/product/ProductCard";
import { categories } from "@/data/categories";
import { useAllProducts } from "@/hooks/useProducts";
import { useWishlist } from "@/hooks/useWishlist";
import BackButton from "@/components/ui/BackButton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Product } from "@/types";

function ProductSkeleton() {
  return (
    <div className="bg-card rounded-xl border border-border p-2 space-y-2 animate-pulse">
      <div className="aspect-square rounded-lg bg-muted" />
      <div className="h-3 bg-muted rounded w-3/4" />
      <div className="h-3 bg-muted rounded w-1/2" />
      <div className="h-4 bg-muted rounded w-1/3" />
    </div>
  );
}

const GAP = 12; // matches Tailwind gap-3

function getColumnsForWidth(w: number) {
  if (w >= 1024) return 4; // lg
  if (w >= 640) return 3; // sm
  return 2;
}

type RowProps = {
  items: Product[];
  columns: number;
  cellWidth: number;
  isWishlisted: (id: string) => boolean;
  onToggleWishlist: (id: string) => void;
};

function ProductRow({ index, style, items, columns, cellWidth, isWishlisted, onToggleWishlist }: RowComponentProps<RowProps>) {
  const start = index * columns;
  const rowItems = items.slice(start, start + columns);
  return (
    <div style={style} className="flex" >
      <div className="flex gap-3 px-0" style={{ paddingBottom: GAP }}>
        {rowItems.map((p) => (
          <div key={p.id} style={{ width: cellWidth }}>
            <ProductCard
              product={p}
              isWishlisted={isWishlisted(p.id)}
              onToggleWishlist={() => onToggleWishlist(p.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Products() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const { products, loading } = useAllProducts();
  const wishlist = useWishlist();

  const filteredProducts = useMemo(() => {
    let result = products;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
      );
    }
    if (category) {
      result = result.filter((p) => p.category === category);
    }
    return result;
  }, [products, search, category]);

  // Incremental rendering: render in chunks to keep UI snappy even with many products
  const CHUNK = 24;
  const [visibleCount, setVisibleCount] = useState(CHUNK);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Reset visible count whenever filters change
  useEffect(() => {
    setVisibleCount(CHUNK);
  }, [search, category, filteredProducts.length]);

  // IntersectionObserver-based progressive reveal
  useEffect(() => {
    if (!sentinelRef.current) return;
    if (visibleCount >= filteredProducts.length) return;
    const el = sentinelRef.current;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          // Use rAF so reveal happens off the main paint
          requestAnimationFrame(() =>
            setVisibleCount((c) => Math.min(c + CHUNK, filteredProducts.length))
          );
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visibleCount, filteredProducts.length]);

  const paginatedProducts = filteredProducts.slice(0, visibleCount);

  const title = search
    ? `Search: "${search}"`
    : category
    ? categories.find((c) => c.slug === category)?.name || category
    : "All Products";

  return (
    <div className="container py-6">
      <BackButton />
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <span className="text-foreground">{title}</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-56 flex-shrink-0">
          <div className="bg-card rounded-lg border border-border p-4 sticky top-36">
            <h3 className="font-display font-bold text-foreground mb-3">Categories</h3>
            <ul className="space-y-1">
              <li>
                <Link
                  to="/products"
                  className={`block px-3 py-2 rounded text-sm transition-colors ${
                    !category ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  All Products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Collapsible>
                    <div className="space-y-1">
                      <Link
                        to={`/products?category=${cat.slug}`}
                        className={`block px-3 py-2 rounded text-sm transition-colors ${
                          category === cat.slug ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                        }`}
                      >
                        {cat.icon} {cat.name}
                      </Link>
                      {cat.subcategories && cat.subcategories.length > 0 && (
                        <CollapsibleTrigger className="w-full text-left">
                          <div className="ml-2 px-3 py-1 rounded text-xs text-muted-foreground hover:text-foreground transition-colors">
                            + Show subcategories
                          </div>
                        </CollapsibleTrigger>
                      )}
                      {cat.subcategories && (
                        <CollapsibleContent>
                          <div className="ml-6 space-y-1">
                            {cat.subcategories.map((subcat) => (
                              <Link
                                key={subcat.id}
                                to={`/products?category=${subcat.slug}`}
                                className={`block px-3 py-2 rounded text-xs transition-colors ${
                                  category === subcat.slug ? "bg-primary/80 text-primary-foreground" : "hover:bg-muted text-muted-foreground"
                                }`}
                              >
                                {subcat.name}
                              </Link>
                            ))}
                          </div>
                        </CollapsibleContent>
                      )}
                    </div>
                  </Collapsible>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground">{title}</h1>
            <span className="text-sm text-muted-foreground">
              {loading ? "" : `${filteredProducts.length} products`}
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-lg text-muted-foreground">No products found.</p>
              <Link to="/products" className="text-primary hover:underline mt-2 inline-block">View all products</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlist.isInWishlist(product.id)}
                    onToggleWishlist={() => wishlist.toggleWishlist(product.id)}
                  />
                ))}
              </div>
              {visibleCount < filteredProducts.length && (
                <div ref={sentinelRef} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <ProductSkeleton key={i} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
