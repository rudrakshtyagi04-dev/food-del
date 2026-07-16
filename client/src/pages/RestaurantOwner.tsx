import { useState, useEffect } from "react";
import axios from "axios";
import { Restaurant, MenuItem, Order } from "../types";
import {
  Utensils,
  Plus,
  TrendingUp,
  Clock,
  CheckCircle,
  FileText,
  DollarSign,
  Edit2,
  Trash2,
  ListFilter,
  Layers,
  ShoppingBag,
  ShieldAlert
} from "lucide-react";

export default function RestaurantOwner() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Form for Restaurant Onboarding
  const [showOnboard, setShowOnboard] = useState(false);
  const [restName, setRestName] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [fssai, setFssai] = useState("");
  const [openingTime, setOpeningTime] = useState("09:00 AM");
  const [closingTime, setClosingTime] = useState("11:00 PM");
  const [address, setAddress] = useState("");
  const [restImage, setRestImage] = useState("");

  // Form for Adding Menu Item
  const [showAddDish, setShowAddDish] = useState(false);
  const [dishName, setDishName] = useState("");
  const [dishPrice, setDishPrice] = useState(150);
  const [dishDiscountPrice, setDishDiscountPrice] = useState<number | undefined>(undefined);
  const [dishDescription, setDishDescription] = useState("");
  const [dishCategory, setDishCategory] = useState("Main Course");
  const [dishIsVeg, setDishIsVeg] = useState(true);
  const [dishIsBestseller, setDishIsBestseller] = useState(false);
  const [dishImage, setDishImage] = useState("");

  useEffect(() => {
    async function loadMerchantPortal() {
      setLoading(true);
      try {
        const res = await axios.get("/restaurants/merchant/my-restaurant");
        if (res.data.success && res.data.data) {
          setRestaurant(res.data.data.restaurant);
          setMenuItems(res.data.data.menuItems);
          setOrders(res.data.data.orders as Order[]);
        } else {
          setShowOnboard(true);
        }
      } catch (err) {
        console.error("Error loading merchant portal", err);
        setShowOnboard(true);
      } finally {
        setLoading(false);
      }
    }
    loadMerchantPortal();
  }, []);

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restName || !cuisine || !fssai || !address) return;

    try {
      const payload = {
        name: restName,
        cuisine,
        image: restImage || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=600",
        deliveryTime: "30 Mins",
        deliveryFee: 20,
        distance: 1.5,
        fssai,
        openingTime,
        closingTime,
        address
      };

      const res = await axios.post("/restaurants", payload);
      if (res.data.success) {
        setRestaurant(res.data.data.restaurant);
        setMenuItems([]);
        setOrders([]);
        setShowOnboard(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName || !dishDescription) return;

    try {
      const payload = {
        name: dishName,
        price: Number(dishPrice),
        discountPrice: dishDiscountPrice ? Number(dishDiscountPrice) : undefined,
        description: dishDescription,
        image: dishImage || "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=400",
        category: dishCategory,
        isVeg: dishIsVeg,
        isBestseller: dishIsBestseller
      };

      const res = await axios.post("/restaurants/menu", payload);
      if (res.data.success) {
        setMenuItems([...menuItems, res.data.data]);
        setShowAddDish(false);
        // Reset form
        setDishName("");
        setDishPrice(150);
        setDishDiscountPrice(undefined);
        setDishDescription("");
        setDishImage("");
        setDishIsVeg(true);
        setDishIsBestseller(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDish = async (dishId: string) => {
    if (!confirm("Are you sure you want to delete this menu dish?")) return;
    try {
      const res = await axios.delete(`/restaurants/menu/${dishId}`);
      if (res.data.success) {
        setMenuItems(menuItems.filter((m) => m.id !== dishId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: any) => {
    try {
      const res = await axios.put(`/orders/${orderId}/status`, { orderStatus: nextStatus });
      if (res.data.success) {
        setOrders(orders.map((o) => (o.id === orderId ? { ...o, orderStatus: nextStatus } : o)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 animate-pulse space-y-6">
        <div className="h-44 bg-slate-100 rounded-3xl dark:bg-slate-800"></div>
        <div className="grid grid-cols-3 gap-4">
          <div className="h-20 bg-slate-100 rounded-2xl dark:bg-slate-800"></div>
          <div className="h-20 bg-slate-100 rounded-2xl dark:bg-slate-800"></div>
          <div className="h-20 bg-slate-100 rounded-2xl dark:bg-slate-800"></div>
        </div>
      </div>
    );
  }

  if (showOnboard) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <div className="text-center space-y-2">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <Utensils className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Register Your Restaurant
          </h1>
          <p className="text-xs text-slate-500">
            Configure your commercial kitchen, cuisine, and FSSAI details to begin serving university campuses!
          </p>
        </div>

        <form onSubmit={handleOnboard} className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Kitchen Name:</label>
              <input
                type="text"
                placeholder="e.g., Punjabi Dhaba Bistro"
                value={restName}
                onChange={(e) => setRestName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Primary Cuisines:</label>
              <input
                type="text"
                placeholder="e.g., North Indian, Biryani"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">FSSAI License Number (14 digits):</label>
              <input
                type="text"
                placeholder="e.g., 23321012000543"
                value={fssai}
                onChange={(e) => setFssai(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                maxLength={14}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Store Front Image URL:</label>
              <input
                type="text"
                placeholder="https://example.com/eatery.jpg"
                value={restImage}
                onChange={(e) => setRestImage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Opening Time:</label>
              <input
                type="text"
                value={openingTime}
                onChange={(e) => setOpeningTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Closing Time:</label>
              <input
                type="text"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Physical Address Coordinates:</label>
            <textarea
              rows={2}
              placeholder="e.g. Near Main Academic Block, Ground Floor Food Court"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-orange-500 py-3 text-xs font-bold text-white shadow hover:bg-orange-600 transition"
          >
            Create Restaurant Merchant Account
          </button>
        </form>
      </div>
    );
  }

  // Calculate high-level financial sales metrics
  const totalSales = orders.filter((o) => o.orderStatus === "Delivered").reduce((s, o) => s + o.pricing.subtotal, 0);
  const activeOrdersCount = orders.filter((o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      
      {/* 1. Header Hero row */}
      {restaurant && (
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1.5 z-10">
            <span className="rounded bg-orange-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
              Restaurant Owner Dashboard
            </span>
            <h1 className="font-display text-2xl font-extrabold">{restaurant.name}</h1>
            <p className="text-xs text-slate-300">{restaurant.cuisine} • FSSAI License: {restaurant.fssai}</p>
          </div>
          <button
            onClick={() => setShowAddDish(true)}
            className="z-10 flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-slate-100 shadow transition shrink-0"
          >
            <Plus className="h-4 w-4" /> Add Culinary Dish
          </button>
        </div>
      )}

      {/* 2. Statistical Highlights */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
            <DollarSign className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Gross Culinary Earnings</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">₹{totalSales}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
            <Clock className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Active Prep Queue</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{activeOrdersCount} Orders</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
            <Layers className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Catalog Dishes</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{menuItems.length} Recipes</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* 3. Orders dispatcher (Left 2/3) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <ShoppingBag className="h-4 w-4 text-orange-500" /> Active Dispatch Kitchen Queue
          </h3>

          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-center py-12 border border-dashed border-slate-200 rounded-3xl text-xs text-slate-400">
                Your kitchen currently has no customer orders.
              </p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <p className="text-slate-800 dark:text-slate-200">Order ID: <span className="font-mono text-slate-400">#{o.id.substring(0, 8)}</span></p>
                    <span className="rounded bg-orange-100/60 px-2 py-0.5 text-[10px] text-orange-700 font-bold">
                      {o.orderStatus.toUpperCase()}
                    </span>
                  </div>

                  {/* List dishes in order */}
                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                    {o.orderItems.map((item) => (
                      <div key={item.itemId} className="flex justify-between">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-2 flex flex-wrap items-center justify-between gap-2 dark:border-slate-800 text-xs text-slate-500">
                    <p>Total Payment: <span className="font-bold text-orange-500">₹{o.pricing.total}</span> ({o.paymentMethod})</p>
                    
                    {/* Action flow buttons to advance order status! */}
                    <div className="flex gap-1.5">
                      {o.orderStatus === "Placed" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "Confirmed")}
                          className="rounded-lg bg-orange-500 text-white px-2.5 py-1 font-bold hover:bg-orange-600 transition"
                        >
                          Accept Order
                        </button>
                      )}
                      {o.orderStatus === "Confirmed" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "Preparing")}
                          className="rounded-lg bg-emerald-500 text-white px-2.5 py-1 font-bold hover:bg-emerald-600 transition"
                        >
                          Start Preparing
                        </button>
                      )}
                      {o.orderStatus === "Preparing" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "PickedUp")}
                          className="rounded-lg bg-blue-500 text-white px-2.5 py-1 font-bold hover:bg-blue-600 transition"
                        >
                          Mark Ready / Picked
                        </button>
                      )}
                      {o.orderStatus === "PickedUp" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "OutForDelivery")}
                          className="rounded-lg bg-purple-500 text-white px-2.5 py-1 font-bold hover:bg-purple-600 transition"
                        >
                          Ship Rider
                        </button>
                      )}
                      {o.orderStatus === "OutForDelivery" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "Delivered")}
                          className="rounded-lg bg-teal-500 text-white px-2.5 py-1 font-bold hover:bg-teal-600 transition"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* 4. Menu listings (Right 1/3) */}
        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-orange-500" /> Kitchen Catalog Dishes
          </h3>

          <div className="space-y-3">
            {menuItems.length === 0 ? (
              <p className="text-center py-8 border border-dashed border-slate-200 rounded-3xl text-xs text-slate-400">
                Your catalog is currently empty.
              </p>
            ) : (
              menuItems.map((dish) => (
                <div
                  key={dish.id}
                  className="flex gap-2.5 p-2 rounded-2xl border border-slate-100 bg-white items-center justify-between dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex gap-2.5 items-center min-w-0 text-xs">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="h-10 w-10 rounded-lg object-cover border border-slate-100 dark:border-slate-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-850 dark:text-white truncate">{dish.name}</p>
                      <p className="text-[10px] text-slate-400 font-semibold">{dish.category} • ₹{dish.price}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteDish(dish.id)}
                    className="text-slate-400 hover:text-red-500 p-1.5 shrink-0 transition"
                    title="Delete dish"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* MODAL: ADD DISH */}
      {showAddDish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={handleAddDishSubmit} className="w-full max-w-sm rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in zoom-in-95">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Add New Specialty Dish
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Dish Name:</label>
                <input
                  type="text"
                  placeholder="e.g., Butter Chicken Bowl"
                  value={dishName}
                  onChange={(e) => setDishName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500 dark:bg-slate-800 dark:border-slate-700"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Price (₹):</label>
                  <input
                    type="number"
                    value={dishPrice}
                    onChange={(e) => setDishPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none dark:bg-slate-800 dark:border-slate-700"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Promo Price (₹):</label>
                  <input
                    type="number"
                    value={dishDiscountPrice || ""}
                    onChange={(e) => setDishDiscountPrice(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                    placeholder="None"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Description:</label>
                <input
                  type="text"
                  placeholder="e.g. Rich tomato gravy served with steam basmati rice"
                  value={dishDescription}
                  onChange={(e) => setDishDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Category:</label>
                  <select
                    value={dishCategory}
                    onChange={(e) => setDishCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none dark:bg-slate-800"
                  >
                    <option>Starters</option>
                    <option>Main Course</option>
                    <option>Breads</option>
                    <option>Desserts</option>
                    <option>Beverages</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Dish Photo URL:</label>
                  <input
                    type="text"
                    placeholder="Optional image url"
                    value={dishImage}
                    onChange={(e) => setDishImage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishIsVeg}
                    onChange={(e) => setDishIsVeg(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-orange-500"
                  />
                  <span>100% Pure Veg Dish</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dishIsBestseller}
                    onChange={(e) => setDishIsBestseller(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-orange-500"
                  />
                  <span>Mark Bestseller</span>
                </label>
              </div>

            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddDish(false)}
                className="w-1/2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600 shadow"
              >
                Add Dish
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
