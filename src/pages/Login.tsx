import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple demo login
    if (username.trim() && password.trim()) {
      toast.success("Login feature coming soon with Lovable Cloud!");
    }
  };

  const handleAdminLogin = () => {
    navigate("/admin-login");
  };

  return (
    <div className="container py-16 max-w-md mx-auto">
      <div className="bg-card rounded-xl border border-border p-8 shadow-card">
        <h1 className="text-2xl font-display font-bold text-foreground text-center mb-6">
          Welcome Back
        </h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Email / Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              placeholder="Enter your email"
              maxLength={100}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm"
              placeholder="Enter your password"
              maxLength={100}
            />
          </div>
          <button
            type="submit"
            className="w-full px-6 py-3 rounded-lg bg-gradient-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Sign In
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>Don't have an account? <span className="text-primary cursor-pointer hover:underline">Sign up</span></p>
        </div>

        {/* Hidden admin entry - small tick icon */}
        <div className="mt-4 flex justify-center">
          <button
            onClick={handleAdminLogin}
            className="text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors p-1"
            aria-label="Admin access"
            title=""
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
