import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { User, Package, MapPin, Phone, Mail, Save, Loader2 } from "lucide-react";
import BackButton from "@/components/ui/BackButton";

export default function MyAccount() {
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"profile" | "orders">("profile");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [authLoading, user, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="container py-8 max-w-4xl mx-auto">
      <BackButton />
      <h1 className="text-2xl font-display font-bold text-foreground mb-6">My Account</h1>

      <div className="flex gap-2 mb-6 border-b border-border">
        {[
          { id: "profile" as const, label: "Profile", icon: User },
          { id: "orders" as const, label: "Order History", icon: Package },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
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

      {activeTab === "profile" && <ProfileTab user={user} profile={profile} />}
      {activeTab === "orders" && <OrdersTab userId={user.id} />}
    </div>
  );
}

function ProfileTab({ user, profile }: { user: any; profile: any }) {
  const [form, setForm] = useState({
    full_name: profile?.full_name || "",
    phone: profile?.phone || "",
    address: profile?.address || "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || "",
        phone: profile.phone || "",
        address: profile.address || "",
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      toast.error("Name is required");
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: form.full_name.trim().slice(0, 100),
        phone: form.phone.trim().slice(0, 20),
        address: form.address.trim().slice(0, 500),
      })
      .eq("user_id", user.id);

    if (error) {
      // If no row exists, insert
      const { error: insertError } = await supabase.from("profiles").insert({
        user_id: user.id,
        full_name: form.full_name.trim().slice(0, 100),
        phone: form.phone.trim().slice(0, 20),
        address: form.address.trim().slice(0, 500),
      });
      if (insertError) toast.error(insertError.message);
      else toast.success("Profile saved!");
    } else {
      toast.success("Profile updated!");
    }
    setSaving(false);
  };

  return (
    <div className="bg-card rounded-xl border border-border p-6 shadow-card space-y-5">
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
          <User className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="font-medium text-foreground">{form.full_name || "User"}</p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            <Mail className="w-3.5 h-3.5" /> {user.email}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1">
            <User className="w-3.5 h-3.5" /> Full Name
          </label>
          <input
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
            placeholder="Your full name"
            maxLength={100}
          />
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1">
            <Phone className="w-3.5 h-3.5" /> Phone Number
          </label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
            placeholder="01XXXXXXXXX"
            maxLength={20}
          />
        </div>
        <div>
          <label className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1">
            <MapPin className="w-3.5 h-3.5" /> Address
          </label>
          <textarea
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
            placeholder="Your delivery address"
            rows={3}
            maxLength={500}
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}

function OrdersTab({ userId }: { userId: string }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [orderItems, setOrderItems] = useState<Record<string, any[]>>({});

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (data) setOrders(data);
      setLoading(false);
    })();
  }, [userId]);

  const loadItems = async (orderId: string) => {
    if (orderItems[orderId]) {
      setExpandedOrder(expandedOrder === orderId ? null : orderId);
      return;
    }
    const { data } = await supabase
      .from("order_items")
      .select("*")
      .eq("order_id", orderId);
    if (data) {
      setOrderItems((prev) => ({ ...prev, [orderId]: data }));
    }
    setExpandedOrder(orderId);
  };

  const statusColors: Record<string, string> = {
    pending: "bg-warning/10 text-warning",
    confirmed: "bg-primary/10 text-primary",
    shipped: "bg-info/10 text-info",
    delivered: "bg-success/10 text-success",
    cancelled: "bg-destructive/10 text-destructive",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-card rounded-xl border border-border p-12 text-center shadow-card">
        <Package className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-foreground font-medium">No orders yet</p>
        <p className="text-sm text-muted-foreground mt-1">Your order history will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div key={order.id} className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
          <button
            onClick={() => loadItems(order.id)}
            className="w-full p-4 flex items-center justify-between hover:bg-muted/30 transition-colors text-left"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6">
              <div>
                <p className="text-xs text-muted-foreground">Tracking ID</p>
                <p className="font-mono text-sm font-medium text-primary">{order.tracking_id || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="text-sm text-foreground">{new Date(order.created_at).toLocaleDateString("en-GB")}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="text-sm font-bold text-foreground">৳{order.total}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[order.order_status] || ""}`}>
                {order.order_status}
              </span>
              <span className="text-muted-foreground text-xs">{expandedOrder === order.id ? "▲" : "▼"}</span>
            </div>
          </button>

          {expandedOrder === order.id && (
            <div className="border-t border-border p-4 bg-muted/20">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Payment</p>
                  <p className="text-foreground">{order.payment_method}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Payment Status</p>
                  <p className="text-foreground">{order.payment_status}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">City</p>
                  <p className="text-foreground">{order.city}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-foreground">{order.address}</p>
                </div>
              </div>

              {orderItems[order.id] && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Items</p>
                  <div className="space-y-2">
                    {orderItems[order.id].map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between text-sm bg-background rounded-lg p-3 border border-border">
                        <div>
                          <p className="font-medium text-foreground">{item.product_name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-medium text-foreground">৳{item.price * item.quantity}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
