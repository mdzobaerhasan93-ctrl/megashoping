import { useState } from "react";
import { Sparkles, Loader2, ChevronDown, ChevronUp, FileDown, FileText, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { exportRecordsCSV, exportRecordsPDF, shareText } from "@/lib/exportUtils";

interface Props {
  orderId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  orderDate: string;
}

export default function OrderAIInsight({ orderId, productName, quantity, price, total, orderDate }: Props) {
  const [open, setOpen] = useState(false);
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    const willOpen = !open;
    setOpen(willOpen);
    if (willOpen && !insight) {
      setLoading(true);
      try {
        const { data, error } = await supabase.functions.invoke("order-ai-insight", {
          body: { orderId, productName, quantity, price, total, orderDate },
        });
        if (error) throw error;
        if ((data as any)?.error) toast.error((data as any).error);
        else setInsight((data as any).insight || "");
      } catch (e: any) {
        toast.error(e?.message || "AI ইনসাইট তৈরি ব্যর্থ");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <>
      <button
        onClick={toggle}
        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
      >
        <Sparkles className="w-3 h-3" />
        AI ইনসাইট
        {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>
      {open && (
        <div className="mt-2 p-3 rounded-lg bg-primary/5 border border-primary/20 text-xs text-foreground whitespace-pre-wrap leading-relaxed">
          {loading ? (
            <span className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-3 h-3 animate-spin" /> AI বিশ্লেষণ করছে...
            </span>
          ) : (
            insight || "কোনো ইনসাইট পাওয়া যায়নি।"
          )}
        </div>
      )}
    </>
  );
}
