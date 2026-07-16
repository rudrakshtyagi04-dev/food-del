import { useState } from "react";
import axios from "axios";
import { useCartStore } from "../store/useCartStore";
import { Sparkles, ShoppingCart, Utensils, Box, ArrowRight, AlertCircle, Trash, Plus } from "lucide-react";

interface ClassifiedItem {
  name: string;
  category: "Food" | "Grocery" | "Daily Essentials";
  recommendation?: {
    type: "dish" | "product" | "restaurant";
    name: string;
    price?: number;
    sellerId: string;
    sellerName?: string;
    image: string;
    brand?: string;
  };
}

export default function SmartBasket() {
  const { addItem, items } = useCartStore();
  const [textList, setTextList] = useState("");
  const [loading, setLoading] = useState(false);
  const [classifiedData, setClassifiedData] = useState<ClassifiedItem[]>([]);

  const handleClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textList.trim()) return;

    setLoading(true);
    try {
      const res = await axios.post("/smart/smart-basket", { textList });
      if (res.data.success) {
        setClassifiedData(res.data.data);
      }
    } catch (e) {
      console.error("AI Smart Basket classification failed", e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecommend = (rec: any) => {
    const isGrocery = rec.type === "product";
    const sellerPayload = {
      id: rec.sellerId,
      name: rec.sellerName || "AHAAR Partner",
      type: isGrocery ? ("grocery" as const) : ("restaurant" as const),
      deliveryFee: isGrocery ? 15 : 20
    };

    const cartItem = {
      itemId: rec.type === "product" ? rec.name : rec.itemId || rec.name,
      name: rec.name,
      price: rec.price || 150,
      quantity: 1,
      image: rec.image
    };

    const res = addItem(cartItem, sellerPayload);
    if (!res.success && res.conflict) {
      alert("Your cart already has items from another seller. Please clear your cart first before adding this item!");
    } else {
      alert(`'${rec.name}' added to checkout cart successfully!`);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600 dark:bg-orange-950/20 dark:text-orange-400">
          <Sparkles className="h-3.5 w-3.5 text-orange-500" /> Server-Side Gemini API Grounding
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          AHAAR Smart Basket
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Paste your shopping notepad or type a custom list. Our integrated AI model will automatically categorize each entry and match them with trending dishes or local store inventories.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-5">
        
        {/* Form Column (Left 2/5) */}
        <div className="md:col-span-2 space-y-4">
          <form onSubmit={handleClassify} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Enter Checklist Notepad:</label>
              <textarea
                rows={8}
                placeholder="e.g.&#10;1kg fresh tomatoes&#10;Paneer Tikka Masala&#10;Washing detergent powder&#10;2 Liters of whole milk&#10;Dosa batter"
                value={textList}
                onChange={(e) => setTextList(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-3 text-xs outline-none focus:border-orange-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-orange-500 py-3 text-xs font-bold text-white shadow hover:bg-orange-600 transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  Analyzing via Gemini...
                </>
              ) : (
                <>
                  Analyze Checklist <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick instructions card */}
          <div className="rounded-2xl bg-orange-50/20 p-4 border border-orange-100 text-[11px] text-orange-700 dark:bg-orange-950/10 dark:border-orange-900/30 dark:text-orange-400 space-y-1.5">
            <div className="flex gap-1.5 items-center font-bold uppercase tracking-wider">
              <AlertCircle className="h-4 w-4 shrink-0 text-orange-500" /> AI Grounding Notice:
            </div>
            <p className="leading-relaxed">
              If the Gemini API secret is missing or unconfigured, the applet gracefully falls back to a deterministic keyword matching classifier, ensuring 100% server uptime!
            </p>
          </div>
        </div>

        {/* Classification columns Output (Right 3/5) */}
        <div className="md:col-span-3 space-y-6">
          
          {classifiedData.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-200 p-12 text-center text-xs text-slate-500 dark:border-slate-800">
              Your categorized checklist and recommendations will appear here. Try submitting a test list on the left!
            </div>
          ) : (
            <div className="space-y-6">
              
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
                  Classified Basket Results
                </h3>
                <button
                  onClick={() => setClassifiedData([])}
                  className="text-xs text-slate-400 hover:text-red-500 font-semibold"
                >
                  Clear Results
                </button>
              </div>

              {/* Loop categories */}
              {(["Food", "Grocery", "Daily Essentials"] as const).map((cat) => {
                const group = classifiedData.filter((i) => i.category === cat);
                if (group.length === 0) return null;

                const icon = cat === "Food" ? "🍔" : cat === "Grocery" ? "🥦" : "🧼";

                return (
                  <div key={cat} className="space-y-2.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                      <span>{icon}</span> {cat} ({group.length})
                    </p>

                    <div className="space-y-2">
                      {group.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 text-xs"
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span className="text-slate-800 dark:text-slate-200">{item.name}</span>
                            <span className="text-[9px] font-semibold text-slate-400 px-2 py-0.5 rounded-full bg-slate-50 dark:bg-slate-800">
                              {cat}
                            </span>
                          </div>

                          {/* Recommendation matching box */}
                          {item.recommendation ? (
                            <div className="flex gap-2.5 items-center rounded-xl bg-orange-50/20 border border-orange-100 p-2 text-[11px] dark:bg-orange-950/10 dark:border-orange-900/30">
                              <img
                                src={item.recommendation.image}
                                alt={item.recommendation.name}
                                className="h-10 w-10 rounded-lg object-cover shrink-0 border border-orange-100 dark:border-slate-800"
                              />
                              <div className="flex-grow min-w-0">
                                <p className="font-bold text-slate-950 dark:text-white truncate">
                                  {item.recommendation.name}
                                </p>
                                <p className="text-[10px] text-slate-400 font-semibold">
                                  {item.recommendation.type === "product"
                                    ? `Grocery Product • ${item.recommendation.brand || "AHAAR"}`
                                    : `Restaurant Specialty`}
                                </p>
                              </div>
                              <button
                                onClick={() => handleAddRecommend(item.recommendation)}
                                className="rounded-lg bg-orange-500 text-white px-2.5 py-1 text-[10px] font-bold hover:bg-orange-600 shadow transition shrink-0"
                              >
                                + Add
                              </button>
                            </div>
                          ) : (
                            <p className="text-[10px] text-slate-400 italic">No exact catalog matches. Add custom item manually or try searching in home catalog.</p>
                          )}

                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
