import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { GroceryStore, Product, Review } from "../types";
import { useCartStore } from "../store/useCartStore";
import { Star, Clock, Info, Shield, Plus, Minus, Search, Heart, MessageSquare, AlertTriangle, Box, MapPin } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";

export default function GroceryDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const { items, addItem, increaseQuantity, decreaseQuantity, clearCart } = useCartStore();

  const [store, setStore] = useState<GroceryStore | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [isFavorite, setIsFavorite] = useState(false);

  // Feedback
  const [newComment, setNewComment] = useState("");
  const [newRating, setNewRating] = useState(5);

  // Conflict overlay trigger
  const [showConflictOverlay, setShowConflictOverlay] = useState(false);
  const [pendingItemToAdd, setPendingItemToAdd] = useState<{ item: Product; seller: any } | null>(null);

  useEffect(() => {
    async function loadDetails() {
      if (!id) return;
      setLoading(true);
      try {
        const res = await axios.get(`/grocery-stores/${id}`);
        if (res.data.success) {
          setStore(res.data.data.store);
          setProducts(res.data.data.products);
          setReviews(res.data.data.reviews);
        }

        if (user) {
          const favsRes = await axios.get("/restaurants/favorites/all");
          if (favsRes.data.success) {
            const match = favsRes.data.data.some((f: any) => f.itemId === id && f.itemType === "store");
            setIsFavorite(match);
          }
        }
      } catch (error) {
        console.error("Error loading grocery details", error);
      } finally {
        setLoading(false);
      }
    }
    loadDetails();
  }, [id, user]);

  const handleToggleFavorite = async () => {
    if (!user) {
      alert("Please sign in to save stores!");
      return;
    }
    try {
      const res = await axios.post("/restaurants/favorite", {
        itemId: id,
        itemType: "store"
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
        if (store) {
          const updated = [res.data.data, ...reviews];
          const avg = updated.reduce((s, r) => s + r.rating, 0) / updated.length;
          setStore({ ...store, rating: parseFloat(avg.toFixed(1)) });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = (product: Product) => {
    if (!store) return;

    const sellerPayload = {
      id: store.id,
      name: store.name,
      type: "grocery" as const,
      deliveryFee: store.deliveryFee
    };

    const cartItem = {
      itemId: product.id,
      name: product.name,
      price: product.discountPrice || product.price,
      quantity: 1,
      image: product.image
    };

    const result = addItem(cartItem, sellerPayload);

    if (!result.success && result.conflict) {
      setPendingItemToAdd({ item: product, seller: sellerPayload });
      setShowConflictOverlay(true);
    }
  };

  const confirmClearAndAdd = () => {
    if (pendingItemToAdd) {
      clearCart();
      const product = pendingItemToAdd.item;
      const cartItem = {
        itemId: product.id,
        name: product.name,
        price: product.discountPrice || product.price,
        quantity: 1,
        image: product.image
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-500">Store coordinates offline or unavailable.</p>
        <Link to="/" className="mt-4 inline-block text-xs font-bold text-orange-500 underline">
          Return to Home
        </Link>
      </div>
    );
  }

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === "All" || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      
      {/* 1. Store Header Info Banner */}
      <div className="relative overflow-hidden rounded-[2.5rem] bg-zinc-900 text-white shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent z-10"></div>
        <img
          src={store.image}
          alt={store.name}
          referrerPolicy="no-referrer"
          className="h-60 w-full object-cover opacity-60 md:h-72 transition duration-500 hover:scale-105"
        />

        <button
          onClick={handleToggleFavorite}
          className="absolute right-6 top-6 z-20 rounded-full bg-white/25 p-3 backdrop-blur-md hover:bg-white/45 transition text-white shadow"
        >
          <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 z-20 p-6 md:p-10 space-y-3">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-600 px-3 py-1 text-[9px] font-extrabold uppercase tracking-widest text-white shadow-sm">
              Instant Groceries
            </span>
            <span className="rounded-full bg-orange-600 px-3 py-1 text-[9px] font-extrabold uppercase tracking-widest text-white shadow-sm">
              15 Min Delivery
            </span>
          </div>

          <h1 className="font-display text-3xl font-black leading-none tracking-tighter sm:text-4xl">
            {store.name}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-stone-200">
            <span className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {store.rating} Rating
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm text-emerald-400">
              <Clock className="h-4 w-4" /> 15 MIN DEL
            </span>
            <span>•</span>
            <span>{store.distance} km</span>
            <span>•</span>
            <span className="text-orange-500 font-black">{store.deliveryFee === 0 ? "FREE DELIVERY" : `₹${store.deliveryFee} FEE`}</span>
          </div>
        </div>
      </div>

      {/* 2. Store Metadata Details */}
      <div className="mt-6 grid grid-cols-1 gap-4 rounded-3xl border border-stone-200/80 bg-white p-5 text-xs text-stone-500 md:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-900 dark:text-stone-400 shadow-sm">
        <div className="flex items-center gap-2.5">
          <Clock className="h-4 w-4 text-orange-600 shrink-0" />
          <p className="font-medium">Active Hours: <span className="font-bold text-zinc-900 dark:text-stone-300">{store.openingTime || "07:00 AM"} - {store.closingTime || "10:00 PM"}</span></p>
        </div>
        <div className="flex items-center gap-2.5">
          <MapPin className="h-4 w-4 text-orange-600 shrink-0" />
          <p className="truncate font-medium">Store Location: <span className="font-bold text-zinc-900 dark:text-stone-300">{store.address || "Sector 10 Plaza"}</span></p>
        </div>
      </div>

      {/* 3. Products Grid Layout */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* Products List (Column Left 2/3) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Instant Shelf Inventory
            </h2>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search fruits, snacks, staples..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white py-1.5 pl-9 pr-4 text-xs outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-900 dark:focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Product Categories Horizontal tab scroll */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-100 dark:border-slate-800">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeCategory === cat
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full py-12 text-center text-xs text-slate-500">
                No products found matching your description.
              </div>
            ) : (
              filteredProducts.map((p) => {
                const cartMatch = items.find((i) => i.itemId === p.id);
                const isLowStock = p.stock > 0 && p.stock <= 5;
                const isOutOfStock = p.stock === 0;

                return (
                  <div key={p.id} className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 transition">
                    
                    {/* Image & Brand */}
                    <div>
                      <div className="relative h-28 w-full overflow-hidden rounded-xl bg-slate-50 border border-slate-50 dark:border-slate-800">
                        <img
                          src={p.image}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition group-hover:scale-105"
                        />
                        {/* Weight tag */}
                        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/50 px-1.5 py-0.5 text-[9px] font-semibold text-white backdrop-blur-xs">
                          {p.weight}
                        </span>
                      </div>

                      <div className="mt-2.5">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{p.brand}</p>
                        <h3 className="line-clamp-2 text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition">
                          {p.name}
                        </h3>
                      </div>
                    </div>

                    {/* Pricing, Stocks & Cart actions */}
                    <div className="mt-4 pt-2 border-t border-slate-50 dark:border-slate-800">
                      
                      {/* Stocks warning */}
                      {isOutOfStock ? (
                        <p className="text-[10px] font-bold text-red-500 mb-2 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3 shrink-0" /> OUT OF STOCK
                        </p>
                      ) : isLowStock ? (
                        <p className="text-[10px] font-bold text-orange-500 mb-2 flex items-center gap-1">
                          <Box className="h-3 w-3 shrink-0" /> ONLY {p.stock} LEFT
                        </p>
                      ) : null}

                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                            ₹{p.discountPrice || p.price}
                          </span>
                          {p.discountPrice && (
                            <span className="text-[10px] text-slate-400 line-through">₹{p.price}</span>
                          )}
                        </div>

                        {/* Cart buttons */}
                        {isOutOfStock ? (
                          <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-[10px] font-bold text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                            Sold Out
                          </span>
                        ) : cartMatch ? (
                          <div className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-1.5 py-1 text-white shadow-md">
                            <button
                              onClick={() => decreaseQuantity(p.id)}
                              className="rounded-lg p-0.5 hover:bg-emerald-600 transition"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-xs font-bold px-0.5">{cartMatch.quantity}</span>
                            <button
                              onClick={() => {
                                if (cartMatch.quantity >= p.stock) {
                                  alert(`Sorry, the store only has ${p.stock} units available.`);
                                  return;
                                }
                                increaseQuantity(p.id);
                              }}
                              className="rounded-lg p-0.5 hover:bg-emerald-600 transition"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAddToCart(p)}
                            className="flex items-center gap-1 rounded-xl bg-white px-2.5 py-1.5 text-[10px] font-bold text-emerald-600 border border-emerald-100 hover:bg-emerald-50 shadow-md transition"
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

        {/* Reviews panel */}
        <div className="space-y-6">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-emerald-500" /> Store Feedback
          </h2>

          {user ? (
            <form onSubmit={handlePostReview} className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-900/40">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Rate this Store:</p>
              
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
                placeholder="Rate store cleanliness, products, packaging..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800"
                required
              />

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-500 py-2 text-center text-xs font-bold text-white hover:bg-emerald-600 transition shadow-sm"
              >
                Post Store Review
              </button>
            </form>
          ) : (
            <div className="rounded-2xl bg-emerald-50/40 p-4 border border-emerald-100 text-center text-xs text-emerald-700 dark:bg-emerald-950/10 dark:border-emerald-900/30 dark:text-emerald-400">
              Please <Link to="/login" className="font-bold underline">Sign In</Link> to write reviews!
            </div>
          )}

          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No store ratings yet.</p>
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

      {/* Seller Conflict Modal */}
      {showConflictOverlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-emerald-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in zoom-in-95">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 mx-auto">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-center font-display text-base font-bold text-slate-900 dark:text-white">
              Sellers Conflict
            </h3>
            <p className="mt-2 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Your cart already contains items from another restaurant or grocery store. You cannot buy from multiple sellers in the same order. 
              <br />
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">Do you want to clear your cart and start fresh?</span>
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
                className="w-1/2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 shadow"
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
