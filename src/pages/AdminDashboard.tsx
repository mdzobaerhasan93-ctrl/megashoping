import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, BarChart3, LogOut } from "lucide-react";
import { products } from "@/data/products";

export default function AdminDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem("mega-admin") !== "true") {
      navigate("/login");
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("mega-admin");
    navigate("/");
  };

  const stats = [
    { label: "Total Products", value: products.length.toLocaleString(), icon: Package, color: "text-primary" },
    { label: "Total Orders", value: "2,847", icon: ShoppingCart, color: "text-success" },
    { label: "Total Users", value: "12,543", icon: Users, color: "text-info" },
    { label: "Revenue (BDT)", value: "৳4,52,000", icon: DollarSign, color: "text-accent" },
    { label: "Growth", value: "+24%", icon: TrendingUp, color: "text-success" },
    { label: "Conversion", value: "3.2%", icon: BarChart3, color: "text-secondary" },
  ];

  const recentOrders = [
    { id: "ORD-001", customer: "Rahim Ahmed", total: "৳3,450", status: "Delivered", date: "Feb 22" },
    { id: "ORD-002", customer: "Fatima Begum", total: "৳1,200", status: "Shipped", date: "Feb 22" },
    { id: "ORD-003", customer: "Karim Hassan", total: "৳5,800", status: "Pending", date: "Feb 21" },
    { id: "ORD-004", customer: "Nasreen Akter", total: "৳890", status: "Confirmed", date: "Feb 21" },
    { id: "ORD-005", customer: "Jamal Uddin", total: "৳2,100", status: "Delivered", date: "Feb 20" },
  ];

  const statusColor: Record<string, string> = {
    Delivered: "bg-success/10 text-success",
    Shipped: "bg-info/10 text-info",
    Pending: "bg-warning/10 text-warning",
    Confirmed: "bg-primary/10 text-primary",
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Admin header */}
      <header className="bg-gradient-dark text-primary-foreground">
        <div className="container flex items-center justify-between py-4">
          <div>
            <h1 className="text-lg font-display font-bold">Admin Dashboard</h1>
            <p className="text-xs opacity-70">Mega Multi Shop</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm opacity-80 hover:opacity-100 transition-opacity"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <div className="container py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card rounded-lg border border-border p-4 shadow-card">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className="text-xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent orders */}
          <div className="lg:col-span-2 bg-card rounded-lg border border-border p-5">
            <h2 className="font-display font-bold text-foreground mb-4">Recent Orders</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-muted-foreground font-medium">Order</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Customer</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Total</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Status</th>
                    <th className="text-left py-2 text-muted-foreground font-medium">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-border last:border-0">
                      <td className="py-3 font-medium">{order.id}</td>
                      <td className="py-3">{order.customer}</td>
                      <td className="py-3 font-medium">{order.total}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground">{order.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick actions */}
          <div className="space-y-4">
            <div className="bg-card rounded-lg border border-border p-5">
              <h2 className="font-display font-bold text-foreground mb-4">Quick Actions</h2>
              <div className="space-y-2">
                {[
                  { label: "Manage Products", icon: "📦" },
                  { label: "View Orders", icon: "🛒" },
                  { label: "User Management", icon: "👥" },
                  { label: "Reseller Approvals", icon: "🤝" },
                  { label: "Commission Control", icon: "💰" },
                  { label: "Banner Control", icon: "🖼️" },
                ].map((action) => (
                  <button
                    key={action.label}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-left text-sm"
                  >
                    <span>{action.icon}</span>
                    <span>{action.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-primary rounded-lg p-5 text-primary-foreground">
              <h3 className="font-display font-bold mb-1">Sales Today</h3>
              <p className="text-3xl font-bold">৳45,200</p>
              <p className="text-sm opacity-80 mt-1">+18% from yesterday</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
