import { useState, useEffect } from "react";
import axios from "axios";
import { useCartStore } from "../store/useCartStore";
import { DollarSign, Star, Clock, AlertCircle, Plus } from "lucide-react";

interface BudgetGroup {
  restaurant: {
    id: string;
    name: string;
    image: string;
    cuisine: string;
    deliveryTime: string;
    deliveryFee: number;
  };
  items: Array<{
    id: string;
    name: string;
    price: number;
    discountPrice?: number;
    image: string;
    category: string;
    isVeg: boolean;
  }>;
}

export default function BudgetFinder() {
  const { addItem } = useCartStore();
  const [budget, setBudget] = useState(200);
  const [results, setResults] = useState<BudgetGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBudgetMeals() {
      setLoading(true);
      try {
        const res = await axios.get(`/smart/budget-meal?budget=${budget}`);
        if (res.data.success) {
          setResults(res.data.data);
        }
      } catch (err) {
        console.error("Error fetching budget meals", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBudgetMeals();
  }, [budget]);

  const handleAddDish = (dish: any, rest: any) => {
    const sellerPayload = {
      id: rest.id,
      name: rest.name,
      type: "restaurant" as const,
      deliveryFee: rest.deliveryFee
    };

    const cartItem = {
      itemId: dish.id,
      name: dish.name,
      price: dish.discountPrice || dish.price,
      quantity: 1,
      image: dish.image
    };

    const res = addItem(cartItem, sellerPayload);
    if (!res.success && res.conflict) {
      alert("Your cart already has items from another seller. Please clear your cart first before adding this dish!");
    } else {
      alert(`'${dish.name}' added to checkout cart successfully!`);
    }
  };

  const budgetOptions = [100, 200, 300, 500];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      
      {/* Title Header */}
      <div className="text-center max-w-lg mx-auto space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center justify-center gap-1.5">
          <DollarSign className="h-7 w-7 text-emerald-500 shrink-0" /> Budget Meal Finder
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Tight on cash? Select your budget limit to find mouth-watering restaurant dishes that fit within your budget perfectly, grouped by restaurant.
        </p>
      </div>

      {/* Selector buttons */}
      <div className="mt-8 flex justify-center gap-3">
        {budgetOptions.map((opt) => (
          <button
            key={opt}
            onClick={() => setBudget(opt)}
            className={`flex h-12 w-24 items-center justify-center gap-1 rounded-2xl border text-sm font-extrabold transition shadow-xs ${
              budget === opt
                ? "border-emerald-500 bg-emerald-500 text-white shadow-md scale-105"
                : "border-slate-100 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            ₹{opt}
          </button>
        ))}
      </div>

      {/* Main viewport */}
      {loading ? (
        <div className="mt-10 space-y-6">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 w-full animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800"></div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="mt-12 text-center py-12 rounded-3xl border border-dashed border-slate-200 text-slate-500 text-xs">
          No menu items found within ₹{budget}. Try selecting a higher budget option!
        </div>
      ) : (
        <div className="mt-8 space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
          
          {results.map((group) => (
            <div
              key={group.restaurant.id}
              className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4"
            >
              
              {/* Restaurant Header row */}
              <div className="flex flex-wrap items-center justify-between border-b border-slate-50 bg-slate-50/40 p-4 dark:border-slate-800 dark:bg-slate-950/20 gap-3">
                <div className="flex gap-3 items-center">
                  <img
                    src={group.restaurant.image}
                    alt={group.restaurant.name}
                    className="h-10 w-10 rounded-full object-cover shrink-0 border border-slate-100 dark:border-slate-800"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-slate-950 dark:text-white">{group.restaurant.name}</p>
                    <p className="text-slate-500 truncate max-w-xs">{group.restaurant.cuisine}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-[11px] font-semibold text-slate-400">
                  <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {group.restaurant.deliveryTime}</span>
                  <span>•</span>
                  <span>{group.restaurant.deliveryFee === 0 ? "Free Delivery" : `₹${group.restaurant.deliveryFee} Delivery`}</span>
                </div>
              </div>

              {/* Items under budget list */}
              <div className="p-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {group.items.map((dish) => (
                  <div
                    key={dish.id}
                    className="flex gap-3 p-3 rounded-2xl border border-slate-100/60 bg-slate-50/10 dark:border-slate-800/80 dark:bg-slate-900/40 items-center justify-between hover:border-emerald-500/40 transition group"
                  >
                    <div className="flex gap-3 items-center min-w-0 text-xs">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="h-12 w-12 rounded-xl object-cover border border-slate-100 dark:border-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`flex h-3.5 w-3.5 items-center justify-center border-2 rounded-xs p-0.5 shrink-0 ${
                              dish.isVeg ? "border-veg-500" : "border-red-500"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${dish.isVeg ? "bg-veg-500" : "bg-red-500"}`}></span>
                          </span>
                          <p className="font-bold text-slate-800 dark:text-slate-200 group-hover:text-emerald-500 transition truncate">
                            {dish.name}
                          </p>
                        </div>
                        <p className="text-emerald-600 font-extrabold mt-0.5">₹{dish.discountPrice || dish.price}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddDish(dish, group.restaurant)}
                      className="rounded-xl bg-emerald-500 p-2 text-white hover:bg-emerald-600 shadow-sm transition"
                      title="Add to Cart"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

            </div>
          ))}

        </div>
      )}

    </div>
  );
}
