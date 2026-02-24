import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Link } from "react-router-dom";

export default function ResellerRegister() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleRegister = async () => {
    if (!user) {
      toast.error("Please login first");
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("reseller_registrations").insert({ user_id: user.id });
    if (error) {
      if (error.message.includes("duplicate") || error.code === "23505") {
        toast.error("You already have a pending registration");
      } else {
        toast.error(error.message);
      }
    } else {
      toast.success("Registration submitted! Awaiting admin approval.");
      setSubmitted(true);
    }
    setLoading(false);
  };

  if (!user) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-display font-bold mb-4">Become a Reseller</h1>
        <p className="text-muted-foreground mb-4">Please login first to register as a reseller.</p>
        <Link to="/login" className="text-primary hover:underline">Login here</Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="container py-16 text-center">
        <h1 className="text-2xl font-display font-bold mb-4">🎉 Registration Submitted!</h1>
        <p className="text-muted-foreground">Your reseller application is under review. You'll be notified once approved.</p>
      </div>
    );
  }

  return (
    <div className="container py-16 max-w-md mx-auto">
      <div className="bg-card rounded-xl border border-border p-8 shadow-card text-center">
        <h1 className="text-2xl font-display font-bold text-foreground mb-2">Become a Reseller</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Earn 10% commission on every order through your referral link!
        </p>
        <ul className="text-left text-sm space-y-2 mb-6">
          <li className="flex items-start gap-2"><span className="text-success">✓</span> Get your unique referral link</li>
          <li className="flex items-start gap-2"><span className="text-success">✓</span> 10% commission on referred orders</li>
          <li className="flex items-start gap-2"><span className="text-success">✓</span> Track earnings in real-time</li>
          <li className="flex items-start gap-2"><span className="text-success">✓</span> Withdraw anytime via bKash/Nagad</li>
        </ul>
        <button
          onClick={handleRegister}
          disabled={loading}
          className="w-full px-6 py-3 rounded-lg bg-gradient-primary text-primary-foreground font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Apply to Become a Reseller"}
        </button>
      </div>
    </div>
  );
}
