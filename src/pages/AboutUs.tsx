import { Store, Truck, Shield, Users, Heart } from "lucide-react";

export default function AboutUs() {
  return (
    <div className="min-h-[60vh]">
      {/* Hero */}
      <section className="bg-gradient-primary text-primary-foreground py-16">
        <div className="container text-center">
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">আমাদের সম্পর্কে</h1>
          <p className="text-lg opacity-90 max-w-2xl mx-auto">
            Mega Multi Shop — বাংলাদেশের সেরা মাল্টি-ভেন্ডর মার্কেটপ্লেস। সেরা পণ্য, সেরা দাম, দ্রুত ডেলিভারি।
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="container py-12">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h2 className="text-2xl font-display font-bold text-foreground mb-4">আমাদের মিশন</h2>
          <p className="text-muted-foreground leading-relaxed">
            আমরা বিশ্বাস করি যে প্রতিটি মানুষ সেরা মানের পণ্য সাশ্রয়ী মূল্যে পাওয়ার যোগ্য। 
            Mega Multi Shop তৈরি হয়েছে বাংলাদেশের মানুষের কথা ভেবে — যেখানে আপনি পাবেন 
            বিশ্বস্ত বিক্রেতাদের কাছ থেকে সেরা পণ্য, নিরাপদ পেমেন্ট এবং দ্রুত ডেলিভারি সেবা।
          </p>
        </div>

        {/* Values */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { icon: Shield, title: "বিশ্বস্ততা", desc: "১০০% অরিজিনাল পণ্যের গ্যারান্টি" },
            { icon: Truck, title: "দ্রুত ডেলিভারি", desc: "সারা বাংলাদেশে ৩-৫ দিনে ডেলিভারি" },
            { icon: Heart, title: "কাস্টমার কেয়ার", desc: "২৪/৭ সাপোর্ট এবং সহজ রিটার্ন পলিসি" },
            { icon: Users, title: "রিসেলার প্রোগ্রাম", desc: "রেফারেল করে আয় করুন ১০% কমিশন" },
          ].map((item) => (
            <div key={item.title} className="bg-card border border-border rounded-xl p-6 text-center hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <item.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-display font-bold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* Story */}
        <div className="bg-card border border-border rounded-xl p-8 max-w-3xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Store className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-display font-bold text-foreground">আমাদের গল্প</h2>
          </div>
          <div className="space-y-4 text-muted-foreground leading-relaxed text-sm">
            <p>
              ২০২৪ সালে Mega Multi Shop যাত্রা শুরু করে একটি সাধারণ লক্ষ্য নিয়ে — বাংলাদেশের 
              প্রতিটি মানুষের কাছে মানসম্পন্ন পণ্য পৌঁছে দেওয়া। আমরা শুরু করেছি ছোট করে, কিন্তু 
              আমাদের স্বপ্ন বড়।
            </p>
            <p>
              আমাদের টিম প্রতিনিয়ত কাজ করে যাচ্ছে নতুন নতুন পণ্য যোগ করতে, ডেলিভারি সিস্টেম 
              উন্নত করতে এবং আপনাদের শপিং অভিজ্ঞতাকে আরও সহজ ও আনন্দদায়ক করতে।
            </p>
            <p>
              আমাদের রিসেলার প্রোগ্রামের মাধ্যমে হাজারো মানুষ ঘরে বসে আয় করছে। আপনিও 
              আমাদের পরিবারের অংশ হতে পারেন!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
