import { useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import ProductCard from "@/components/product/ProductCard";
import { categories } from "@/data/categories";
import { useAllProducts } from "@/hooks/useProducts";
import { useWishlist } from "@/hooks/useWishlist";
import { ChevronLeft, ChevronRight } from "lucide-react";
import BackButton from "@/components/ui/BackButton";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const ITEMS_PER_PAGE = 20;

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

export default function Products() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const { products, loading } = useAllProducts();
  const wishlist = useWishlist();
  const [currentPage, setCurrentPage] = useState(1);

  // Reset page when search/category changes
  useMemo(() => { setCurrentPage(1); }, [search, category]);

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

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    let page: number;
                    if (totalPages <= 7) {
                      page = i + 1;
                    } else if (currentPage <= 4) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 3) {
                      page = totalPages - 6 + i;
                    } else {
                      page = currentPage - 3 + i;
                    }
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === page
                            ? "bg-primary text-primary-foreground"
                            : "border border-border hover:bg-muted text-foreground"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
