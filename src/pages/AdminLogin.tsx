import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Demo admin credentials
    if (username === "admin" && password === "9192") {
      localStorage.setItem("mega-admin", "true");
      toast.success("Welcome, Admin!");
      navigate("/admin");
    } else {
      toast.error("Invalid credentials");
    }
  };

  return (
    <div className="container py-16 max-w-sm mx-auto">
      <div className="bg-card rounded-xl border border-border p-8 shadow-card">
        <h1 className="text-xl font-display font-bold text-foreground text-center mb-1">Admin Access</h1>
        <p className="text-sm text-muted-foreground text-center mb-6">Authorized personnel only</p>

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              maxLength={50}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              maxLength={50}
            />
          </div>
          <button
            type="submit"
            className="w-full px-6 py-3 rounded-lg bg-gradient-dark text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Access Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
