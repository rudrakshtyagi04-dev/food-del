import { useState, useEffect } from "react";
import axios from "axios";
import { Coupon, User, Restaurant, GroceryStore } from "../types";
import {
  TrendingUp,
  DollarSign,
  Users,
  Percent,
  Plus,
  ShieldCheck,
  ShieldAlert,
  Sliders,
  Trash2,
  AlertCircle
} from "lucide-react";

export default function Admin() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [stores, setStores] = useState<GroceryStore[]>([]);
  const [loading, setLoading] = useState(true);

  // New Coupon form
  const [newCode, setNewCode] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPct, setNewPct] = useState(15);
  const [newMax, setNewMax] = useState(100);
  const [newMin, setNewMin] = useState(200);

  // Platform Lock state
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    async function loadAdminData() {
      setLoading(true);
      try {
        const [coupRes, restRes, storeRes] = await Promise.all([
          axios.get("/coupons"),
          axios.get("/restaurants"),
          axios.get("/grocery-stores")
        ]);

        if (coupRes.data.success) setCoupons(coupRes.data.data);
        if (restRes.data.success) setRestaurants(restRes.data.data);
        if (storeRes.data.success) setStores(storeRes.data.data);
      } catch (err) {
        console.error("Error loading admin stats", err);
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode || !newDesc) return;

    try {
      const payload = {
        code: newCode.toUpperCase(),
        description: newDesc,
        discountPercent: Number(newPct),
        maxDiscount: Number(newMax),
        minOrder: Number(newMin),
        isActive: true
      };

      const res = await axios.post("/coupons", payload);
      if (res.data.success) {
        setCoupons([...coupons, res.data.data]);
        setNewCode("");
        setNewDesc("");
        setNewPct(15);
        setNewMax(100);
        setNewMin(200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!confirm("Are you sure you want to terminate this coupon campaign?")) return;
    try {
      const res = await axios.delete(`/coupons/${code}`);
      if (res.data.success) {
        setCoupons(coupons.filter((c) => c.code !== code));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 animate-pulse space-y-6">
        <div className="h-44 bg-slate-100 rounded-3xl dark:bg-slate-800"></div>
        <div className="h-20 bg-slate-100 rounded-2xl dark:bg-slate-800"></div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1.5 z-10">
          <span className="rounded bg-rose-500 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
            Super Administrator Portal
          </span>
          <h1 className="font-display text-2xl font-extrabold">AHAAR Operations Control</h1>
          <p className="text-xs text-slate-300">Global system orchestrator & campaign configurations</p>
        </div>
        <div className="z-10 flex gap-2">
          <button
            onClick={() => {
              setIsLocked(!isLocked);
              alert(isLocked ? "Platform emergency lock released!" : "EMERGENCY SYSTEM LOCK ACTIVE: Ordering operations suspended.");
            }}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow transition shrink-0 ${
              isLocked ? "bg-red-500 text-white hover:bg-red-600" : "bg-white/10 text-white border border-white/20 hover:bg-white/20"
            }`}
          >
            {isLocked ? "🔴 LOCK ACTIVE" : "🟢 ACTIVE STANDBY"}
          </button>
        </div>
      </div>

      {/* Statistical Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Verified Restaurants</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{restaurants.length} Kitchens</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
            <DollarSign className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Active Quick Stores</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{stores.length} Retailers</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
            <Users className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">User base Accounts</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">324 Active</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-purple-50 p-2 text-purple-600">
            <Percent className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Active Campaigns</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{coupons.length} Coupons</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Campaign settings (Left 2/3) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <Sliders className="h-4 w-4 text-orange-500" /> Promotional Campaigns Control
          </h3>

          <div className="space-y-3">
            {coupons.map((c) => (
              <div
                key={c.code}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="text-xs space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="font-black text-orange-600 dark:text-orange-400 uppercase tracking-widest">{c.code}</p>
                    <span className="rounded-sm bg-emerald-50 px-1.5 py-0.5 text-[8px] font-bold text-emerald-700">
                      {c.discountPercent}% OFF
                    </span>
                  </div>
                  <p className="text-slate-500">{c.description}</p>
                  <p className="text-[10px] text-slate-400 font-semibold">
                    Min Order: ₹{c.minOrder} • Max Cap: ₹{c.maxDiscount}
                  </p>
                </div>

                <button
                  onClick={() => handleDeleteCoupon(c.code)}
                  className="rounded-lg p-2 text-slate-400 hover:text-red-500 hover:bg-red-50/50 transition"
                  title="Terminate Coupon"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Create Campaign (Right 1/3) */}
        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <Plus className="h-4 w-4 text-orange-500" /> Create Campaign Coupon
          </h3>

          <form onSubmit={handleCreateCoupon} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3.5 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Coupon Promo Code:</label>
              <input
                type="text"
                placeholder="e.g. SPECIAL50"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none uppercase font-bold placeholder:font-normal focus:border-orange-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Promotional Description:</label>
              <input
                type="text"
                placeholder="e.g. Save 15% up to ₹100 on snacks"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Pct Discount:</label>
                <input
                  type="number"
                  value={newPct}
                  onChange={(e) => setNewPct(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Max Cap (₹):</label>
                <input
                  type="number"
                  value={newMax}
                  onChange={(e) => setNewMax(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Min Order (₹):</label>
                <input
                  type="number"
                  value={newMin}
                  onChange={(e) => setNewMin(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-600 transition"
            >
              Configure Coupon Campaign
            </button>
          </form>

          {/* Guidelines Notice */}
          <div className="rounded-2xl bg-orange-50/20 p-4 border border-orange-100 text-[11px] text-orange-700 dark:bg-orange-950/10 dark:border-orange-900/30 dark:text-orange-400 space-y-1">
            <p className="font-bold flex items-center gap-1"><AlertCircle className="h-4 w-4" /> Operational Note:</p>
            <p className="leading-normal">
              Any coupon code created here is instantly synchronized with our centralized backend database, allowing users to apply them immediately in real-time checkout!
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
