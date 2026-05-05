import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Search, Menu, X, User, ChevronDown, LogOut, Shield, Users2, Heart, Camera, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { categories } from "@/data/categories";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Header() {
  const { totalItems } = useCart();
  const { user, isAdmin, isReseller, signOut } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [catDropdown, setCatDropdown] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [imgSearching, setImgSearching] = useState(false);
  const navigate = useNavigate();

  const handleImageSearch = async (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image too large (max 5MB)");
      return;
    }
    setImgSearching(true);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const { data, error } = await supabase.functions.invoke("image-search", {
        body: { imageBase64: base64 },
      });
      if (error) throw error;
      const kw = (data?.keywords || "").trim();
      if (kw) {
        navigate(`/products?search=${encodeURIComponent(kw)}`);
        toast.success(`Searching: ${kw}`);
      } else {
        toast.error("Could not identify product");
      }
    } catch (e: any) {
      toast.error(e?.message || "Image search failed");
    } finally {
      setImgSearching(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (q === "admin" && isAdmin) {
      navigate("/admin");
      setSearchQuery("");
      return;
    }
    if (q) {
      navigate(`/products?search=${encodeURIComponent(q)}`);
      setSearchQuery("");
    }
  };

  const handleLogout = async () => {
    await signOut();
    setUserDropdown(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-gradient-primary text-primary-foreground">
        <div className="container flex items-center justify-between py-2 text-sm">
          <span className="hidden sm:block">🚚 Free delivery on orders over ৳2000!</span>
          <span className="sm:hidden text-xs">🚚 Free delivery over ৳2000!</span>
          <div className="flex items-center gap-2 sm:gap-4">
            {user ? (
              <>
                <Link to="/my-account" className="hover:underline text-primary-foreground text-xs sm:text-sm">
                  My Account
                </Link>
                {isReseller && (
                  <Link to="/reseller" className="hover:underline text-primary-foreground text-xs sm:text-sm">
                    💰 Reseller
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className="hover:underline text-primary-foreground text-xs sm:text-sm">
                    🛡️ Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="hover:underline text-primary-foreground text-xs sm:text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:underline text-primary-foreground text-xs sm:text-sm">
                  Login
                </Link>
                <Link to="/login?tab=signup" className="hover:underline text-primary-foreground text-xs sm:text-sm">
                  Sign Up
                </Link>
                <Link to="/become-reseller" className="hover:underline text-primary-foreground text-xs sm:text-sm font-semibold">
                  💰 Become a Reseller
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="bg-card shadow-card">
        <div className="container flex items-center gap-4 py-3">
          <button className="lg:hidden p-1" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          <Link to="/" className="flex-shrink-0">
            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-gradient-primary">
              Mega Multi Shop
            </h1>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-2xl hidden md:flex">
            <div className="relative w-full flex">
              <input
                type="text"
                placeholder="Search products... (type 'Admin' for admin panel)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-r-0 border-primary/30 bg-background text-foreground focus:outline-none focus:border-primary transition-colors rounded-l-lg"
              />
              <label className="px-3 flex items-center bg-background border-2 border-r-0 border-primary/30 cursor-pointer hover:bg-muted" title="ছবি দিয়ে সার্চ">
                {imgSearching ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5 text-primary" />}
                <input type="file" accept="image/*" className="hidden" disabled={imgSearching}
                  onChange={(e) => e.target.files?.[0] && handleImageSearch(e.target.files[0])} />
              </label>
              <button type="submit" className="px-5 bg-gradient-primary text-primary-foreground rounded-r-lg hover:opacity-90 transition-opacity">
                <Search className="w-5 h-5" />
              </button>
            </div>
          </form>

          {user && (
            <Link to="/wishlist" className="relative flex items-center gap-1 ml-auto md:ml-0" title="Wishlist">
              <Heart className="w-5 h-5 text-foreground" />
            </Link>
          )}

          <Link to="/cart" className="relative flex items-center gap-1 ml-auto md:ml-0">
            <ShoppingCart className="w-6 h-6 text-foreground" />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-secondary text-secondary-foreground text-xs flex items-center justify-center font-bold animate-pulse-glow">
                {totalItems}
              </span>
            )}
          </Link>
        </div>

        <form onSubmit={handleSearch} className="md:hidden px-4 pb-3">
          <div className="relative flex">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border-2 border-r-0 border-primary/30 bg-background text-foreground focus:outline-none focus:border-primary text-sm rounded-l-lg"
            />
            <label className="px-3 flex items-center bg-background border-2 border-r-0 border-primary/30 cursor-pointer" title="ছবি দিয়ে সার্চ">
              {imgSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4 text-primary" />}
              <input type="file" accept="image/*" capture="environment" className="hidden" disabled={imgSearching}
                onChange={(e) => e.target.files?.[0] && handleImageSearch(e.target.files[0])} />
            </label>
            <button type="submit" className="px-4 bg-gradient-primary text-primary-foreground rounded-r-lg">
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Category nav */}
      <nav className="bg-card border-b border-border hidden lg:block">
        <div className="container">
          <div className="flex items-center gap-1">
            <Link to="/" className="px-4 py-2.5 text-sm font-medium text-primary hover:underline">
              🏠 Home
            </Link>
            <div className="relative" onMouseEnter={() => setCatDropdown(true)} onMouseLeave={() => setCatDropdown(false)}>
              <button className="flex items-center gap-1 px-4 py-2.5 text-sm font-medium text-foreground hover:text-primary transition-colors">
                All Categories <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {catDropdown && (
                <div className="absolute top-full left-0 w-56 bg-card rounded-lg shadow-elevated border border-border py-2 z-50">
                  {categories.map((cat) => (
                    <Link key={cat.id} to={`/products?category=${cat.slug}`} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-muted transition-colors">
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            {categories.slice(0, 6).map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.slug}`} className="px-3 py-2.5 text-sm text-muted-foreground hover:text-primary transition-colors whitespace-nowrap">
                {cat.name}
              </Link>
            ))}
            <Link to="/products" className="px-3 py-2.5 text-sm font-medium text-primary hover:underline">
              View All
            </Link>
            <Link to="/about" className="px-3 py-2.5 text-sm text-muted-foreground hover:text-primary transition-colors whitespace-nowrap">
              About Us
            </Link>
            <Link to="/contact" className="px-3 py-2.5 text-sm text-muted-foreground hover:text-primary transition-colors whitespace-nowrap">
              Contact Us
            </Link>
          </div>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-card border-b border-border animate-slide-in-right">
          <div className="py-2">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-primary hover:bg-muted transition-colors">
              <span>🏠</span>
              <span>Home</span>
            </Link>
            {categories.map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.slug}`} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-muted transition-colors">
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
