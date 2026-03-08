import { useEffect, useState } from "react";
import { categories } from "@/data/categories";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Package, ShoppingCart, Users, DollarSign, LogOut, Image, UserCheck, Plus, Pencil, Trash2, X, Check, XCircle, Bell } from "lucide-react";

type Tab = "dashboard" | "products" | "orders" | "banners" | "resellers" | "notifications";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user, isAdmin, loading, rolesLoaded, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  useEffect(() => {
    if (!loading && rolesLoaded && (!user || !isAdmin)) {
      navigate("/");
      toast.error("Admin access required");
    }
  }, [loading, rolesLoaded, user, isAdmin, navigate]);

  if (loading || !rolesLoaded) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!isAdmin) return null;

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const tabs = [
    { id: "dashboard" as Tab, label: "Dashboard", icon: DollarSign },
    { id: "products" as Tab, label: "Products", icon: Package },
    { id: "orders" as Tab, label: "Orders", icon: ShoppingCart },
    { id: "banners" as Tab, label: "Banners", icon: Image },
    { id: "resellers" as Tab, label: "Resellers", icon: UserCheck },
    { id: "notifications" as Tab, label: "Notifications", icon: Bell },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-gradient-dark text-primary-foreground">
        <div className="container flex items-center justify-between py-4">
          <div>
            <h1 className="text-lg font-display font-bold">Admin Dashboard</h1>
            <p className="text-xs opacity-70">Mega Multi Shop</p>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm opacity-80 hover:opacity-100 transition-opacity">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      {/* Tab navigation */}
      <div className="bg-card border-b border-border">
        <div className="container flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="container py-6">
        {activeTab === "dashboard" && <DashboardTab />}
        {activeTab === "products" && <ProductsTab />}
        {activeTab === "orders" && <OrdersTab />}
        {activeTab === "banners" && <BannersTab />}
        {activeTab === "resellers" && <ResellersTab />}
        {activeTab === "notifications" && <NotificationsTab />}
      </div>
    </div>
  );
}

function DashboardTab() {
  const [stats, setStats] = useState({ products: 0, orders: 0, revenue: 0 });

  useEffect(() => {
    (async () => {
      const [{ count: pc }, { count: oc }, { data: rev }] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("total").eq("order_status", "delivered"),
      ]);
      const revenue = rev?.reduce((s: number, o: any) => s + Number(o.total), 0) || 0;
      setStats({ products: pc || 0, orders: oc || 0, revenue });
    })();
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[
        { label: "Products", value: stats.products, icon: Package, color: "text-primary" },
        { label: "Orders", value: stats.orders, icon: ShoppingCart, color: "text-success" },
        { label: "Revenue", value: `৳${stats.revenue.toLocaleString()}`, icon: DollarSign, color: "text-accent" },
      ].map((s) => (
        <div key={s.label} className="bg-card rounded-lg border border-border p-5 shadow-card">
          <s.icon className={`w-6 h-6 ${s.color} mb-2`} />
          <p className="text-2xl font-bold text-foreground">{s.value}</p>
          <p className="text-sm text-muted-foreground">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

function ProductsTab() {
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", slug: "", price: "", discount_price: "", stock: "", category: "", description: "" });
  const [imageFiles, setImageFiles] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const fetchProducts = async () => {
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false }).limit(100);
    if (data) setProducts(data);
  };

  useEffect(() => { fetchProducts(); }, []);

  const resetForm = () => {
    setForm({ name: "", slug: "", price: "", discount_price: "", stock: "", category: "", description: "" });
    setImageFiles([]);
    setEditing(null);
    setShowForm(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    const promises = Array.from(files).map((file) => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });
    Promise.all(promises).then((results) => {
      setImageFiles((prev) => [...prev, ...results]);
      setUploading(false);
    });
  };

  const removeImage = (index: number) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    const slug = form.slug || form.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const payload = {
      name: form.name,
      slug,
      price: Number(form.price) || 0,
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      stock: Number(form.stock) || 0,
      category: form.category,
      description: form.description,
      images: imageFiles.length > 0 ? imageFiles : [],
    };

    if (editing) {
      const { error } = await supabase.from("products").update(payload).eq("id", editing.id);
      if (error) toast.error(error.message);
      else { toast.success("Product updated"); resetForm(); fetchProducts(); }
    } else {
      const { error } = await supabase.from("products").insert(payload);
      if (error) toast.error(error.message);
      else { toast.success("Product created"); resetForm(); fetchProducts(); }
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message);
    else { toast.success("Product deleted"); fetchProducts(); }
  };

  const startEdit = (p: any) => {
    setForm({
      name: p.name,
      slug: p.slug,
      price: String(p.price),
      discount_price: p.discount_price ? String(p.discount_price) : "",
      stock: String(p.stock),
      category: p.category,
      description: p.description || "",
    });
    setImageFiles(p.images || []);
    setEditing(p);
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display font-bold text-foreground">Products ({products.length})</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-5 mb-4 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-foreground">{editing ? "Edit Product" : "New Product"}</h3>
            <button onClick={resetForm}><X className="w-5 h-5" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { key: "name", label: "Name", type: "text" },
              { key: "slug", label: "Slug", type: "text" },
              { key: "price", label: "Price (BDT)", type: "number" },
              { key: "discount_price", label: "Discount Price", type: "number" },
              { key: "stock", label: "Stock", type: "number" },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-muted-foreground mb-1">{f.label}</label>
                <input
                  type={f.type}
                  value={(form as any)[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  maxLength={200}
                />
              </div>
            ))}
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>{cat.icon} {cat.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              rows={3}
              maxLength={2000}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted-foreground mb-1">Product Images</label>
            <div className="flex flex-wrap gap-3 mb-2">
              {imageFiles.map((img, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg border border-border overflow-hidden group">
                  <img src={img} alt={`Product ${i + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute top-0.5 right-0.5 p-0.5 rounded-full bg-destructive text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              <label className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors">
                <Plus className="w-5 h-5 text-muted-foreground" />
                <span className="text-[10px] text-muted-foreground mt-0.5">{uploading ? "..." : "Upload"}</span>
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            <p className="text-xs text-muted-foreground">Upload product images (JPG, PNG). Multiple images supported.</p>
          </div>
          <button onClick={handleSave} className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm">
            {editing ? "Update" : "Create"} Product
          </button>
        </div>
      )}

      <div className="bg-card border border-border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-3 font-medium text-muted-foreground">Image</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Name</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Category</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Price</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Stock</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="p-3">
                  {p.images?.[0] ? (
                    <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded bg-muted flex items-center justify-center text-xs text-muted-foreground">—</div>
                  )}
                </td>
                <td className="p-3 font-medium text-foreground">{p.name}</td>
                <td className="p-3 text-muted-foreground">{p.category}</td>
                <td className="p-3">
                  {p.discount_price ? (
                    <><span className="line-through text-muted-foreground mr-1">৳{p.price}</span><span className="text-primary font-medium">৳{p.discount_price}</span></>
                  ) : (
                    <span>৳{p.price}</span>
                  )}
                </td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => startEdit(p)} className="p-1.5 rounded bg-primary/10 text-primary hover:bg-primary/20"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded bg-destructive/10 text-destructive hover:bg-destructive/20"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No products yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
      if (data) setOrders(data);
    })();
  }, []);

  const updateStatus = async (id: string, field: string, value: string) => {
    const { error } = await supabase.from("orders").update({ [field]: value }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Updated");
      setOrders(orders.map((o) => (o.id === id ? { ...o, [field]: value } : o)));
    }
  };

  const statusColors: Record<string, string> = {
    pending: "bg-warning/10 text-warning",
    confirmed: "bg-primary/10 text-primary",
    shipped: "bg-info/10 text-info",
    delivered: "bg-success/10 text-success",
    cancelled: "bg-destructive/10 text-destructive",
  };

  return (
    <div>
      <h2 className="text-lg font-display font-bold text-foreground mb-4">Orders ({orders.length})</h2>
      <div className="bg-card border border-border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-3 font-medium text-muted-foreground">Tracking ID</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Customer</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Phone</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Total</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Payment</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0">
                <td className="p-3 font-mono text-xs text-primary">{o.tracking_id || "—"}</td>
                <td className="p-3 font-medium text-foreground">{o.full_name}</td>
                <td className="p-3 text-muted-foreground">{o.phone}</td>
                <td className="p-3 font-medium">৳{o.total}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${o.payment_status === "paid" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                    {o.payment_status}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[o.order_status] || ""}`}>
                    {o.order_status}
                  </span>
                </td>
                <td className="p-3">
                  <select
                    value={o.order_status}
                    onChange={(e) => updateStatus(o.id, "order_status", e.target.value)}
                    className="px-2 py-1 rounded border border-input bg-background text-xs"
                  >
                    {["pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No orders yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BannersTab() {
  const [banners, setBanners] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", image_url: "", link: "", sort_order: "0" });

  const fetchBanners = async () => {
    const { data } = await supabase.from("banners").select("*").order("sort_order");
    if (data) setBanners(data);
  };

  useEffect(() => { fetchBanners(); }, []);

  const handleSave = async () => {
    const { error } = await supabase.from("banners").insert({
      title: form.title,
      image_url: form.image_url,
      link: form.link || null,
      sort_order: Number(form.sort_order) || 0,
    });
    if (error) toast.error(error.message);
    else { toast.success("Banner added"); setShowForm(false); setForm({ title: "", image_url: "", link: "", sort_order: "0" }); fetchBanners(); }
  };

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from("banners").update({ is_active: !current }).eq("id", id);
    fetchBanners();
  };

  const deleteBanner = async (id: string) => {
    if (!confirm("Delete this banner?")) return;
    await supabase.from("banners").delete().eq("id", id);
    fetchBanners();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display font-bold text-foreground">Banners</h2>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      {showForm && (
        <div className="bg-card border border-border rounded-lg p-5 mb-4 space-y-3">
          {[
            { key: "title", label: "Title" },
            { key: "image_url", label: "Image URL" },
            { key: "link", label: "Link (optional)" },
            { key: "sort_order", label: "Sort Order" },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-xs font-medium text-muted-foreground mb-1">{f.label}</label>
              <input
                value={(form as any)[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm"
                maxLength={500}
              />
            </div>
          ))}
          <div className="flex gap-2">
            <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">Save</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {banners.map((b) => (
          <div key={b.id} className="bg-card border border-border rounded-lg p-4 flex items-center gap-4">
            <img src={b.image_url} alt={b.title} className="w-24 h-16 object-cover rounded" onError={(e) => { (e.target as HTMLImageElement).src = "/placeholder.svg"; }} />
            <div className="flex-1">
              <p className="font-medium text-foreground">{b.title}</p>
              <p className="text-xs text-muted-foreground">{b.is_active ? "Active" : "Inactive"}</p>
            </div>
            <button onClick={() => toggleActive(b.id, b.is_active)} className={`px-3 py-1 rounded text-xs font-medium ${b.is_active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
              {b.is_active ? "Active" : "Inactive"}
            </button>
            <button onClick={() => deleteBanner(b.id)} className="p-1.5 rounded bg-destructive/10 text-destructive hover:bg-destructive/20">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {banners.length === 0 && <p className="text-center text-muted-foreground py-8">No banners yet</p>}
      </div>
    </div>
  );
}

function ResellersTab() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<"registrations" | "withdrawals">("registrations");

  const fetchRegistrations = async () => {
    const { data } = await supabase.from("reseller_registrations").select("*").order("created_at", { ascending: false });
    if (data) setRegistrations(data);
  };

  const fetchWithdrawals = async () => {
    const { data } = await supabase.from("reseller_withdrawals").select("*").order("requested_at", { ascending: false });
    if (data) setWithdrawals(data);
  };

  useEffect(() => { fetchRegistrations(); fetchWithdrawals(); }, []);

  const handleApprove = async (reg: any) => {
    await supabase.from("reseller_registrations").update({ status: "approved" }).eq("id", reg.id);
    await supabase.from("user_roles").insert({ user_id: reg.user_id, role: "reseller" as any });
    toast.success("Reseller approved");
    fetchRegistrations();
  };

  const handleReject = async (id: string) => {
    await supabase.from("reseller_registrations").update({ status: "rejected" }).eq("id", id);
    toast.success("Registration rejected");
    fetchRegistrations();
  };

  const handleWithdrawalStatus = async (id: string, status: string) => {
    const update: any = { status };
    if (status === "paid") update.processed_at = new Date().toISOString();
    await supabase.from("reseller_withdrawals").update(update).eq("id", id);
    toast.success(`Withdrawal ${status}`);
    fetchWithdrawals();
  };

  const statusColors: Record<string, string> = {
    pending: "bg-warning/10 text-warning",
    approved: "bg-success/10 text-success",
    rejected: "bg-destructive/10 text-destructive",
    paid: "bg-primary/10 text-primary",
  };

  return (
    <div>
      <div className="flex gap-2 mb-4">
        <button onClick={() => setActiveSubTab("registrations")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeSubTab === "registrations" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
          Registrations ({registrations.length})
        </button>
        <button onClick={() => setActiveSubTab("withdrawals")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeSubTab === "withdrawals" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
          Withdrawals ({withdrawals.length})
        </button>
      </div>

      {activeSubTab === "registrations" && (
        <>
          <h2 className="text-lg font-display font-bold text-foreground mb-4">Reseller Registrations</h2>
          <div className="bg-card border border-border rounded-lg overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">User ID</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((r) => (
                  <tr key={r.id} className="border-b border-border last:border-0">
                    <td className="p-3 text-foreground text-xs font-mono">{r.user_id.slice(0, 8)}...</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[r.status]}`}>{r.status}</span>
                    </td>
                    <td className="p-3 text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="p-3 flex gap-2">
                      {r.status === "pending" && (
                        <>
                          <button onClick={() => handleApprove(r)} className="p-1.5 rounded bg-success/10 text-success hover:bg-success/20"><Check className="w-4 h-4" /></button>
                          <button onClick={() => handleReject(r.id)} className="p-1.5 rounded bg-destructive/10 text-destructive hover:bg-destructive/20"><XCircle className="w-4 h-4" /></button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {registrations.length === 0 && (
                  <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No registrations</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeSubTab === "withdrawals" && (
        <>
          <h2 className="text-lg font-display font-bold text-foreground mb-4">Withdrawal Requests</h2>
          <div className="bg-card border border-border rounded-lg overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Reseller ID</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Method</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Details</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((w) => (
                  <tr key={w.id} className="border-b border-border last:border-0">
                    <td className="p-3 text-foreground text-xs font-mono">{w.reseller_id.slice(0, 8)}...</td>
                    <td className="p-3 font-medium text-foreground">৳{w.amount}</td>
                    <td className="p-3 text-muted-foreground">{w.payment_method}</td>
                    <td className="p-3 text-muted-foreground text-xs">{w.payment_details || "—"}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[w.status]}`}>{w.status}</span>
                    </td>
                    <td className="p-3 text-muted-foreground text-xs">{new Date(w.requested_at).toLocaleDateString()}</td>
                    <td className="p-3">
                      {w.status === "pending" && (
                        <div className="flex gap-1">
                          <button onClick={() => handleWithdrawalStatus(w.id, "paid")} className="p-1.5 rounded bg-success/10 text-success hover:bg-success/20" title="Mark Paid">
                            <Check className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleWithdrawalStatus(w.id, "rejected")} className="p-1.5 rounded bg-destructive/10 text-destructive hover:bg-destructive/20" title="Reject">
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {withdrawals.length === 0 && (
                  <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No withdrawal requests</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function NotificationsTab() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, processed: 0, pending: 0 });

  const fetchNotifications = async () => {
    const { data } = await supabase
      .from("commission_notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    if (data) {
      setNotifications(data);
      setStats({
        total: data.length,
        processed: data.filter(n => n.processed).length,
        pending: data.filter(n => !n.processed).length,
      });
    }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markAsProcessed = async (id: string) => {
    await supabase.from("commission_notifications").update({ processed: true }).eq("id", id);
    toast.success("Marked as processed");
    fetchNotifications();
  };

  const deleteNotification = async (id: string) => {
    if (!confirm("Delete this notification?")) return;
    await supabase.from("commission_notifications").delete().eq("id", id);
    toast.success("Notification deleted");
    fetchNotifications();
  };

  const markAllProcessed = async () => {
    await supabase.from("commission_notifications").update({ processed: true }).eq("processed", false);
    toast.success("All marked as processed");
    fetchNotifications();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-display font-bold text-foreground">Commission Notifications</h2>
        {stats.pending > 0 && (
          <button onClick={markAllProcessed} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
            Mark All Processed
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-card rounded-lg border border-border p-4">
          <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          <p className="text-sm text-muted-foreground">Total Notifications</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <p className="text-2xl font-bold text-warning">{stats.pending}</p>
          <p className="text-sm text-muted-foreground">Pending</p>
        </div>
        <div className="bg-card rounded-lg border border-border p-4">
          <p className="text-2xl font-bold text-success">{stats.processed}</p>
          <p className="text-sm text-muted-foreground">Processed</p>
        </div>
      </div>

      {/* Notifications Table */}
      <div className="bg-card border border-border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left p-3 font-medium text-muted-foreground">Reseller</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Email</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Commission</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Order ID</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
              <th className="text-left p-3 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {notifications.map((n) => (
              <tr key={n.id} className={`border-b border-border last:border-0 ${!n.processed ? "bg-warning/5" : ""}`}>
                <td className="p-3 text-foreground">
                  <span className="font-medium">{n.reseller_name || "—"}</span>
                  <br />
                  <span className="text-xs text-muted-foreground font-mono">{n.reseller_id.slice(0, 8)}...</span>
                </td>
                <td className="p-3 text-muted-foreground text-xs">{n.reseller_email || "—"}</td>
                <td className="p-3 font-medium text-success">৳{n.commission_amount}</td>
                <td className="p-3 text-xs font-mono text-muted-foreground">{n.order_id ? n.order_id.slice(0, 8) + "..." : "—"}</td>
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${n.processed ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                    {n.processed ? "Processed" : "Pending"}
                  </span>
                </td>
                <td className="p-3 text-muted-foreground text-xs">{new Date(n.created_at).toLocaleString()}</td>
                <td className="p-3 flex gap-1">
                  {!n.processed && (
                    <button onClick={() => markAsProcessed(n.id)} className="p-1.5 rounded bg-success/10 text-success hover:bg-success/20" title="Mark Processed">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button onClick={() => deleteNotification(n.id)} className="p-1.5 rounded bg-destructive/10 text-destructive hover:bg-destructive/20" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {notifications.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No notifications yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
