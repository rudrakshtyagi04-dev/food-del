import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Restaurant, GroceryStore } from "../types";
import { useAuthStore } from "../store/useAuthStore";
import {
  Utensils,
  ShoppingBag,
  Search,
  Filter,
  Check,
  MapPin,
  Star,
  Clock,
  Sparkles,
  Tag,
  ArrowRight
} from "lucide-react";

export default function Home() {
  const { currentAddress, detectAndSetPresentLocation } = useAuthStore();
  const [detecting, setDetecting] = useState(false);
  const [activeTab, setActiveTab] = useState<"food" | "grocery">("food");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [stores, setStores] = useState<GroceryStore[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [restRes, storeRes] = await Promise.all([
          axios.get(`/restaurants?search=${searchQuery}&cuisine=${selectedCuisine}&isVeg=${vegOnly}`),
          axios.get(`/grocery-stores?search=${searchQuery}`)
        ]);

        if (restRes.data.success) {
          setRestaurants(restRes.data.data);
        }
        if (storeRes.data.success) {
          setStores(storeRes.data.data);
        }
      } catch (error) {
        console.error("Error loading home catalog", error);
      } finally {
        setLoading(false);
      }
    }

    // Debounce search slightly
    const timer = setTimeout(() => {
      loadData();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCuisine, vegOnly]);

  const cuisineTags = [
    "All Cuisines",
    "North Indian",
    "South Indian",
    "Chinese",
    "Italian",
    "Desserts",
    "Street Food",
    "Biryani",
    "Healthy"
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      
      {/* 1. Sleek Interface Hero Promo Slider */}
      <div className="relative h-64 md:h-72 w-full rounded-[2.5rem] overflow-hidden bg-zinc-900 flex items-center shadow-xl">
        <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/60 to-transparent"></div>
        <div className="relative z-10 pl-8 pr-4 md:pl-16 text-white max-w-2xl space-y-3.5">
          <span className="inline-block px-3 py-1 bg-red-600 text-[10px] font-black uppercase tracking-widest rounded-full">
            Limited Campus Offer
          </span>
          <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tighter">
            Zero Delivery Fee on your first 3 orders.
          </h1>
          <p className="text-stone-300 text-xs md:text-sm font-medium">
            Tired of hostel food? Order late-night combos or 15-min groceries! Use code <span className="text-orange-500 font-extrabold">AHAAR2026</span> for extra 20% off.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/smart-basket"
              className="px-5 py-2.5 bg-white text-zinc-900 font-extrabold rounded-xl text-xs hover:bg-stone-100 transition shadow-lg shrink-0"
            >
              Smart Basket
            </Link>
            <Link
              to="/budget-finder"
              className="px-5 py-2.5 border border-white/30 text-white font-extrabold rounded-xl text-xs backdrop-blur-sm hover:bg-white/10 transition shrink-0"
            >
              Budget Meal Finder
            </Link>
          </div>
        </div>
      </div>

      {/* Primary Category Ecosystem Toggle Tabs */}
      <div className="mt-8 flex flex-col md:flex-row gap-4 md:items-center md:justify-between border-b border-stone-200 pb-5 dark:border-stone-800">
        <div className="flex self-start bg-stone-100 dark:bg-zinc-900 p-1 rounded-2xl border border-stone-200/60 dark:border-stone-800">
          <button
            onClick={() => {
              setActiveTab("food");
              setSelectedCuisine("");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === "food"
                ? "bg-orange-600 text-white shadow-md shadow-orange-600/10"
                : "text-stone-500 hover:text-stone-800 dark:hover:text-stone-300"
            }`}
          >
            🍔 Food Delivery
          </button>
          <button
            onClick={() => {
              setActiveTab("grocery");
              setSelectedCuisine("");
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
              activeTab === "grocery"
                ? "bg-orange-600 text-white shadow-md shadow-orange-600/10"
                : "text-stone-500 hover:text-stone-800 dark:hover:text-stone-300"
            }`}
          >
            🥦 Grocery Store
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-400">
          <MapPin className="h-3.5 w-3.5 text-orange-600 animate-pulse" />
          <span className="truncate max-w-[180px] sm:max-w-xs md:max-w-md text-stone-600 dark:text-stone-300">
            {currentAddress ? `${currentAddress.title}: ${currentAddress.addressLine}` : "Indiranagar, Bengaluru Campus Radius"}
          </span>
          <button
            onClick={async () => {
              setDetecting(true);
              const res = await detectAndSetPresentLocation();
              setDetecting(false);
              alert(res.message);
            }}
            disabled={detecting}
            className="ml-1.5 px-2 py-1 bg-orange-100 hover:bg-orange-200 text-orange-700 dark:bg-orange-950/40 dark:hover:bg-orange-900/40 dark:text-orange-400 rounded-md text-[10px] transition cursor-pointer font-black shrink-0"
          >
            {detecting ? "Locating..." : "Use Live GPS"}
          </button>
        </div>
      </div>

      {/* Interactive Live Search & Filter Bar */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        
        {/* Search */}
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder={activeTab === "food" ? "Search dishes, restaurants, cuisines..." : "Search groceries, milk, staples, brands..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900 dark:focus:border-orange-500 transition"
          />
        </div>

        {/* Veg Only filter (Food tab) */}
        {activeTab === "food" && (
          <div className="flex items-center gap-4">
            <button
              onClick={() => setVegOnly(!vegOnly)}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                vegOnly
                  ? "border-veg-500 bg-veg-500/10 text-veg-600"
                  : "border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
              }`}
            >
              <span className={`inline-block h-2 w-2 rounded-full bg-veg-500 ${vegOnly ? 'animate-ping' : ''}`}></span>
              Pure Veg Only
            </button>
          </div>
        )}

      </div>

      {/* Cuisine Quick Tags (Only displayed in Food tab) */}
      {activeTab === "food" && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {cuisineTags.map((tag) => {
            const isSelected = selectedCuisine === tag || (tag === "All Cuisines" && selectedCuisine === "");
            return (
              <button
                key={tag}
                onClick={() => setSelectedCuisine(tag === "All Cuisines" ? "" : tag)}
                className={`shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-medium transition ${
                  isSelected
                    ? "bg-orange-500 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Listing Viewport */}
      {loading ? (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="h-80 w-full animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800"></div>
          ))}
        </div>
      ) : activeTab === "food" ? (
        
        // --- FOOD VIEWPORT ---
        restaurants.length === 0 ? (
          <div className="mt-16 text-center">
            <p className="text-sm text-slate-500">No restaurants match your search or filters.</p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCuisine("");
                setVegOnly(false);
              }}
              className="mt-2 text-xs font-bold text-orange-500 hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <h2 className="font-display text-xl font-black tracking-tight text-zinc-900 dark:text-white mb-6">
              Trending Restaurants in Campus Radius
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((rest) => (
                <Link
                  key={rest.id}
                  to={`/restaurants/${rest.id}`}
                  className="group bg-white rounded-[2rem] border border-stone-150/80 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-stone-200/80 dark:border-zinc-850 dark:bg-zinc-900 dark:hover:shadow-none transition-all duration-300"
                >
                  {/* Photo & Special Badges */}
                  <div className="relative h-44 w-full overflow-hidden bg-stone-100 dark:bg-zinc-800">
                    <img
                      src={rest.image}
                      alt={rest.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    
                    {/* Offer Tag */}
                    {rest.offer && (
                      <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-orange-600 px-3 py-1 text-[10px] font-black uppercase tracking-tight text-white shadow-sm">
                        <Tag className="h-3 w-3" /> {rest.offer}
                      </span>
                    )}

                    {/* Pure Veg Indicator badge */}
                    {rest.isVeg && (
                      <span className="absolute top-3 right-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[9px] font-bold text-white shadow-sm uppercase tracking-wider">
                        Pure Veg
                      </span>
                    )}
                  </div>

                  {/* Info Card Body */}
                  <div className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-sm text-zinc-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition truncate">
                        {rest.name}
                      </h3>
                      <span className="flex items-center gap-0.5 shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                        {rest.rating} ★
                      </span>
                    </div>

                    <p className="line-clamp-1 text-[10px] font-medium text-stone-500 dark:text-stone-400">{rest.cuisine}</p>

                    {/* Delivery metrics bar */}
                    <div className="flex items-center justify-between border-t border-stone-50 pt-3 text-[10px] font-bold text-stone-400 dark:border-zinc-800 uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-stone-400" /> {rest.deliveryTime}
                      </span>
                      <span>•</span>
                      <span>{rest.distance} km</span>
                      <span>•</span>
                      <span className="font-extrabold text-orange-600 dark:text-orange-400">
                        {rest.deliveryFee === 0 ? "FREE DELIVERY" : `₹${rest.deliveryFee} FEE`}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )
      ) : (
        
        // --- GROCERY VIEWPORT ---
        stores.length === 0 ? (
          <div className="mt-16 text-center">
            <p className="text-sm text-slate-500">No grocery stores matching your search.</p>
            <button
              onClick={() => setSearchQuery("")}
              className="mt-2 text-xs font-bold text-orange-500 hover:underline"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <h2 className="font-display text-xl font-black tracking-tight text-zinc-900 dark:text-white mb-6">
              Superfast Stores (15 Min Ingress)
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stores.map((store) => (
                <Link
                  key={store.id}
                  to={`/grocery-stores/${store.id}`}
                  className="group bg-white rounded-[2rem] border border-stone-150/80 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-stone-200/80 dark:border-zinc-850 dark:bg-zinc-900 dark:hover:shadow-none transition-all duration-300"
                >
                  {/* Photo */}
                  <div className="relative h-44 w-full overflow-hidden bg-stone-100 dark:bg-zinc-800">
                    <img
                      src={store.image}
                      alt={store.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    {store.offer && (
                      <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-[10px] font-black uppercase tracking-tight text-white shadow-sm">
                        <Tag className="h-3 w-3" /> {store.offer}
                      </span>
                    )}

                    <span className="absolute top-3 right-3 rounded-full bg-orange-600 px-2.5 py-0.5 text-[9px] font-extrabold text-white shadow-sm">
                      INSTANT
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display font-bold text-sm text-zinc-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition truncate">
                        {store.name}
                      </h3>
                      <span className="flex items-center gap-0.5 shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                        {store.rating} ★
                      </span>
                    </div>

                    <p className="text-[10px] font-medium text-stone-500 dark:text-stone-400">Fresh staples, dairy products, bakery & essentials.</p>

                    {/* Delivery metrics */}
                    <div className="flex items-center justify-between border-t border-stone-50 pt-3 text-[10px] font-bold text-stone-400 dark:border-zinc-800 uppercase tracking-wider">
                      <span className="flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400">
                        <Clock className="h-3.5 w-3.5" /> 15 MINS
                      </span>
                      <span>•</span>
                      <span>{store.distance} km</span>
                      <span>•</span>
                      <span className="font-extrabold text-orange-600 dark:text-orange-400">
                        {store.deliveryFee === 0 ? "FREE DELIVERY" : `₹${store.deliveryFee} FEE`}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )
      )}

    </div>
  );
}
