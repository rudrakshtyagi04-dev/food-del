import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Restaurant, MenuItem, Review } from "../types";
import { useCartStore } from "../store/useCartStore";
import { Star, Clock, Info, Shield, Plus, Minus, Search, Heart, MessageSquare, AlertTriangle, MapPin } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

export default function RestaurantDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { items, addItem, increaseQuantity, decreaseQuantity, clearCart } = useCartStore();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [isFavorite, setIsFavorite] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);

  // Conflict overlay trigger
  const [showConflictOverlay, setShowConflictOverlay] = useState(false);
  const [pendingItemToAdd, setPendingItemToAdd] = useState<{ item: MenuItem; seller: any } | null>(null);

  useEffect(() => {
    async function loadDetails() {
      if (!id) return;
      setLoading(true);
      try {
        const res = await axios.get(`/restaurants/${id}`);
        if (res.data.success) {
          setRestaurant(res.data.data.restaurant);
          setMenuItems(res.data.data.menuItems);
          setReviews(res.data.data.reviews);
        }

        // Check if favorite
        if (user) {
          const favsRes = await axios.get("/restaurants/favorites/all");
          if (favsRes.data.success) {
            const match = favsRes.data.data.some((f: any) => f.itemId === id && f.itemType === "restaurant");
            setIsFavorite(match);
          }
        }
      } catch (error) {
        console.error("Error loading restaurant details", error);
      } finally {
        setLoading(false);
      }
    }
    loadDetails();
  }, [id, user]);

  const handleToggleFavorite = async () => {
    if (!user) {
      alert("Please sign in to save favorite restaurants!");
      return;
    }
    try {
      const res = await axios.post("/restaurants/favorite", {
        itemId: id,
        itemType: "restaurant"
      });
      if (res.data.success) {
        setIsFavorite(res.data.isFavorite);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please sign in to write a review.");
      return;
    }
    if (!newComment.trim()) return;

    try {
      const res = await axios.post("/restaurants/review", {
        sellerId: id,
        rating: newRating,
        comment: newComment
      });

      if (res.data.success) {
        setReviews([res.data.data, ...reviews]);
        setNewComment("");
        setNewRating(5);
        // Refresh average rating locally
        if (restaurant) {
          const updatedReviews = [res.data.data, ...reviews];
          const avg = updatedReviews.reduce((s, r) => s + r.rating, 0) / updatedReviews.length;
          setRestaurant({ ...restaurant, rating: parseFloat(avg.toFixed(1)) });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = (dish: MenuItem) => {
    if (!restaurant) return;

    const sellerPayload = {
      id: restaurant.id,
      name: restaurant.name,
      type: "restaurant" as const,
      deliveryFee: restaurant.deliveryFee
    };

    const cartItem = {
      itemId: dish.id,
      name: dish.name,
      price: dish.discountPrice || dish.price,
      quantity: 1,
      image: dish.image
    };

    const result = addItem(cartItem, sellerPayload);

    if (!result.success && result.conflict) {
      // Trigger conflict modal
      setPendingItemToAdd({ item: dish, seller: sellerPayload });
      setShowConflictOverlay(true);
    }
  };

  const confirmClearAndAdd = () => {
    if (pendingItemToAdd) {
      clearCart();
      const dish = pendingItemToAdd.item;
      const cartItem = {
        itemId: dish.id,
        name: dish.name,
        price: dish.discountPrice || dish.price,
        quantity: 1,
        image: dish.image
      };
      addItem(cartItem, pendingItemToAdd.seller);
    }
    setShowConflictOverlay(false);
    setPendingItemToAdd(null);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 animate-pulse space-y-8">
        <div className="h-64 rounded-3xl bg-slate-100 dark:bg-slate-800"></div>
        <div className="h-10 w-1/3 bg-slate-100 dark:bg-slate-800 rounded"></div>
        <div className="space-y-4">
          <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-500">Restaurant coordinates offline or unavailable.</p>
        <Link to="/" className="mt-4 inline-block text-xs font-bold text-orange-500 underline">
          Return to Home
        </Link>
      </div>
    );
  }

  // Group menu categories
  const categories = ["All", ...Array.from(new Set(menuItems.map((item) => item.category)))];

  // Filter menu items
  const filteredMenu = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      
      {/* 1. Restaurant Hero Banner */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-zinc-900 text-white shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent z-10"></div>
        <img
          src={restaurant.image}
          alt={restaurant.name}
          referrerPolicy="no-referrer"
          className="h-64 w-full object-cover opacity-60 md:h-80 transition duration-500 hover:scale-105"
        />

        {/* Favorite Icon */}
        <button
          onClick={handleToggleFavorite}
          className="absolute right-6 top-6 z-20 rounded-full bg-white/25 p-3 backdrop-blur-md hover:bg-white/45 transition text-white shadow"
        >
          <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
        </button>

        {/* Floating Details */}
        <div className="absolute bottom-0 left-0 right-0 z-20 p-6 md:p-10 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {restaurant.isVeg && (
              <span className="rounded-full bg-emerald-600 px-3 py-1 text-[9px] font-extrabold uppercase tracking-widest text-white shadow-sm">
                100% Pure Veg
              </span>
            )}
            <span className="rounded-full bg-orange-600 px-3 py-1 text-[9px] font-extrabold uppercase tracking-widest text-white shadow-sm">
              Hyperlocal Top Pick
            </span>
          </div>

          <h1 className="font-display text-3xl font-black leading-none tracking-tighter sm:text-5xl">
            {restaurant.name}
          </h1>

          <p className="text-stone-300 text-xs sm:text-sm font-semibold tracking-wide">{restaurant.cuisine}</p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-stone-200">
            <span className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {restaurant.rating} Average Rating
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <Clock className="h-4 w-4" /> {restaurant.deliveryTime} (Est)
            </span>
            <span>•</span>
            <span>{restaurant.distance} km</span>
            <span>•</span>
            <span className="text-orange-500 font-black">{restaurant.deliveryFee === 0 ? "FREE DELIVERY" : `₹${restaurant.deliveryFee} FEE`}</span>
          </div>
        </div>
      </div>

      {/* 2. Restaurant Metadata Details */}
      <div className="mt-6 grid grid-cols-1 gap-4 rounded-3xl border border-stone-200/80 bg-white p-5 text-xs text-stone-500 md:grid-cols-3 dark:border-zinc-800 dark:bg-zinc-900 dark:text-stone-400 shadow-sm">
        <div className="flex items-center gap-2.5">
          <Shield className="h-4 w-4 text-orange-600 shrink-0" />
          <p className="font-medium">FSSAI License: <span className="font-bold text-zinc-900 dark:text-stone-300">{restaurant.fssai || "12345678901234"}</span></p>
        </div>
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-orange-600 shrink-0" />
          <p className="font-medium">Hours: <span className="font-bold text-zinc-900 dark:text-stone-300">{restaurant.openingTime || "09:00 AM"} - {restaurant.closingTime || "11:00 PM"}</span></p>
        </div>
        <div className="flex items-center gap-2.5">
          <MapPin className="h-4 w-4 text-orange-600 shrink-0" />
          <p className="truncate font-medium">Address: <span className="font-bold text-zinc-900 dark:text-stone-300">{restaurant.address || "Main Market, Sector 12"}</span></p>
        </div>
      </div>

      {/* 3. Menu Section layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* Menu Listings (Column Left 2/3) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Culinary Menu
            </h2>
            {/* Search menu */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search within dishes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-4 text-xs outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900 dark:focus:border-orange-500"
              />
            </div>
          </div>

          {/* Menu Categories Horizontal scroll */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-100 dark:border-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat
                    ? "bg-orange-500 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Dishes List */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {filteredMenu.length === 0 ? (
              <p className="py-12 text-center text-xs text-slate-500">No dishes matched your filters.</p>
            ) : (
              filteredMenu.map((dish) => {
                const cartMatch = items.find((i) => i.itemId === dish.id);
                return (
                  <div key={dish.id} className="flex gap-4 py-6 group items-start">
                    
                    {/* Dish Info */}
                    <div className="flex-grow space-y-2">
                      
                      {/* Veg/Non-Veg Logo indicator */}
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center border-2 p-0.5 rounded-sm ${
                            dish.isVeg ? "border-veg-500" : "border-red-500"
                          }`}
                          title={dish.isVeg ? "Vegetarian" : "Non-Vegetarian"}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${dish.isVeg ? "bg-veg-500" : "bg-red-500"}`}
                          ></span>
                        </span>
                        
                        {/* Bestseller Badge */}
                        {dish.isBestseller && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-amber-700 border border-amber-200">
                            Bestseller
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-orange-500 transition dark:text-white">
                        {dish.name}
                      </h3>

                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                          ₹{dish.discountPrice || dish.price}
                        </span>
                        {dish.discountPrice && (
                          <span className="text-xs text-slate-400 line-through">₹{dish.price}</span>
                        )}
                      </div>

                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {dish.description}
                      </p>
                    </div>

                    {/* Dish Photo & Cart Button */}
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-slate-100 shadow-sm border border-slate-100 dark:border-slate-800">
                      <img
                        src={dish.image}
                        alt={dish.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />

                      {/* Floating Add Button */}
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                        {cartMatch ? (
                          <div className="flex items-center gap-2 rounded-xl bg-orange-500 px-2 py-1 text-white shadow-md">
                            <button
                              onClick={() => decreaseQuantity(dish.id)}
                              className="rounded-lg p-0.5 hover:bg-orange-600 transition"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-xs font-bold px-1">{cartMatch.quantity}</span>
                            <button
                              onClick={() => increaseQuantity(dish.id)}
                              className="rounded-lg p-0.5 hover:bg-orange-600 transition"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddToCart(dish)}
                            className="flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-orange-600 border border-orange-100 hover:bg-orange-50 shadow-md transition"
                          >
                            <Plus className="h-3 w-3 shrink-0" /> ADD
                          </button>
                        )}
                      </div>
                    </div>

                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Reviews Section (Column Right 1/3) */}
        <div className="space-y-6">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-orange-500" /> Customer Reviews
          </h2>

          {/* Form to submit review */}
          {user ? (
            <form onSubmit={handlePostReview} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900/40">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Rate this Restaurant:</p>
              
              {/* Stars selection */}
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    className="p-0.5 text-amber-400 hover:scale-110 transition"
                  >
                    <Star className={`h-5 w-5 ${newRating >= star ? "fill-amber-400" : ""}`} />
                  </button>
                ))}
              </div>

              <textarea
                rows={3}
                placeholder="Delicious meal? Share your culinary feedback..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800"
                required
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-orange-500 py-2 text-center text-xs font-bold text-white hover:bg-orange-600 transition shadow-sm"
              >
                Post Review
              </button>
            </form>
          ) : (
            <div className="rounded-2xl bg-orange-50/40 p-4 border border-orange-100 text-center text-xs text-orange-700 dark:bg-orange-950/10 dark:border-orange-900/30 dark:text-orange-400">
              Please <Link to="/login" className="font-bold underline">Sign In</Link> to write reviews!
            </div>
          )}

          {/* Reviews list */}
          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-slate-100 p-3 bg-white dark:border-slate-800/80 dark:bg-slate-900/60 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{r.userName}</p>
                    <div className="flex gap-0.5 text-amber-400">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed italic">"{r.comment}"</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Seller Conflict React overlay Modal */}
      {showConflictOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-orange-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in zoom-in-95">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400 mx-auto">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-center font-display text-base font-bold text-slate-900 dark:text-white">
              Sellers Conflict
            </h3>
            <p className="mt-2 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Your cart already contains items from another restaurant or grocery store. You cannot buy from multiple sellers in the same order. 
              <br />
              <span className="font-semibold text-orange-600 dark:text-orange-400">Do you want to clear your cart and start fresh?</span>
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  setShowConflictOverlay(false);
                  setPendingItemToAdd(null);
                }}
                className="w-1/2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                No, Keep Cart
              </button>
              <button
                onClick={confirmClearAndAdd}
                className="w-1/2 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600 shadow"
              >
                Yes, Clear & Add
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
