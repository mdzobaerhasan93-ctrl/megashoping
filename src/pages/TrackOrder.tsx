import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Search, Package, Truck, CheckCircle, Clock, XCircle } from "lucide-react";
import BackButton from "@/components/ui/BackButton";

const STATUS_STEPS = [
  { key: "pending", label: "Order Placed", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: Package },
];

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [trackingId, setTrackingId] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runSearch = async (idRaw: string) => {
    const q = idRaw.trim().toUpperCase();
    if (!q) return;
    setLoading(true);
    setError("");
    setOrder(null);
    const { data, error: err } = await supabase
      .from("orders")
      .select("*")
      .eq("tracking_id", q)
      .maybeSingle();
    if (err) setError("Something went wrong. Please try again.");
    else if (!data) setError("No order found with this tracking ID. Please check and try again.");
    else setOrder(data);
    setLoading(false);
  };

  // Auto-search when ?tid= present (e.g. from header search)
  useEffect(() => {
    const tid = searchParams.get("tid");
    if (tid) {
      setTrackingId(tid);
      runSearch(tid);
    }
  }, [searchParams]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = trackingId.trim().toUpperCase();
    if (!q) return;

    setLoading(true);
    setError("");
    setOrder(null);

    const { data, error: err } = await supabase
      .from("orders")
      .select("*")
      .eq("tracking_id", q)
      .maybeSingle();

    if (err) {
      setError("Something went wrong. Please try again.");
    } else if (!data) {
      setError("No order found with this tracking ID. Please check and try again.");
    } else {
      setOrder(data);
    }
    setLoading(false);
  };

  const currentStep = order ? STATUS_STEPS.findIndex((s) => s.key === order.order_status) : -1;
  const isCancelled = order?.order_status === "cancelled";

  return (
    <div className="container py-8 max-w-2xl">
      <BackButton />
      <div className="text-center mb-8">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">
          📦 Track Your Order
        </h1>
        <p className="text-muted-foreground text-sm">
          Enter your tracking ID to check your order status
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="text"
          value={trackingId}
          onChange={(e) => setTrackingId(e.target.value)}
          placeholder="Enter tracking ID (e.g. MMS-XXXXXXXX)"
          className="flex-1 px-4 py-3 rounded-lg border-2 border-primary/30 bg-background text-foreground focus:outline-none focus:border-primary text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-lg bg-gradient-primary text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Search className="w-5 h-5" />
        </button>
      </form>

      {error && (
        <div className="text-center py-8 text-muted-foreground">
          <XCircle className="w-12 h-12 mx-auto mb-3 text-destructive/50" />
          <p>{error}</p>
        </div>
      )}

      {order && (
        <div className="bg-card border border-border rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Tracking ID</p>
              <p className="font-bold text-foreground font-mono">{order.tracking_id}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Order Date</p>
              <p className="text-sm font-medium text-foreground">
                {new Date(order.created_at).toLocaleDateString("en-BD", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
          </div>

          {/* Progress tracker */}
          {isCancelled ? (
            <div className="text-center py-4">
              <XCircle className="w-12 h-12 mx-auto mb-2 text-destructive" />
              <p className="font-bold text-destructive">Order Cancelled</p>
            </div>
          ) : (
            <div className="flex items-center justify-between relative">
              {/* Line */}
              <div className="absolute top-5 left-8 right-8 h-0.5 bg-border" />
              <div
                className="absolute top-5 left-8 h-0.5 bg-primary transition-all"
                style={{ width: `${Math.max(0, currentStep) * 33.33}%` }}
              />
              {STATUS_STEPS.map((step, i) => {
                const isActive = i <= currentStep;
                return (
                  <div key={step.key} className="flex flex-col items-center gap-1 z-10">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      <step.icon className="w-5 h-5" />
                    </div>
                    <p className={`text-xs font-medium ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                      {step.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Order details */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Customer</p>
              <p className="font-medium text-foreground">{order.full_name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Phone</p>
              <p className="font-medium text-foreground">{order.phone}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Address</p>
              <p className="font-medium text-foreground">{order.address}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-bold text-primary text-lg">৳{order.total}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Payment</p>
              <p className="font-medium text-foreground capitalize">{order.payment_method}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Payment Status</p>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${order.payment_status === "paid" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                {order.payment_status}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
