import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "@/components/product/ProductCard";
import { products, searchProducts, getProductsByCategory } from "@/data/products";
import { categories } from "@/data/categories";
import { Link } from "react-router-dom";

export default function Products() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const filteredProducts = useMemo(() => {
    if (search) return searchProducts(search);
    if (category) return getProductsByCategory(category);
    return products.slice(0, 60);
  }, [search, category]);

  const title = search
    ? `Search: "${search}"`
    : category
    ? categories.find((c) => c.slug === category)?.name || category
    : "All Products";

  return (
    <div className="container py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <span className="text-foreground">{title}</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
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
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className={`block px-3 py-2 rounded text-sm transition-colors ${
                      category === cat.slug ? "bg-primary text-primary-foreground" : "hover:bg-muted"
                    }`}
                  >
                    {cat.icon} {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Products grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl sm:text-2xl font-display font-bold text-foreground">{title}</h1>
            <span className="text-sm text-muted-foreground">{filteredProducts.length} products</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-lg text-muted-foreground">No products found.</p>
              <Link to="/products" className="text-primary hover:underline mt-2 inline-block">View all products</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
