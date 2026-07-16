import { useState, useEffect } from "react";
import axios from "axios";
import { GroceryStore, Product, Order } from "../types";
import {
  ShoppingBag,
  Plus,
  Box,
  TrendingUp,
  Clock,
  CheckCircle,
  FileText,
  DollarSign,
  Trash2,
  Layers,
  AlertTriangle,
  MapPin
} from "lucide-react";

export default function GroceryOwner() {
  const [store, setStore] = useState<GroceryStore | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Onboarding States
  const [showOnboard, setShowOnboard] = useState(false);
  const [storeName, setStoreName] = useState("");
  const [address, setAddress] = useState("");
  const [storeImage, setStoreImage] = useState("");
  const [openingTime, setOpeningTime] = useState("07:00 AM");
  const [closingTime, setClosingTime] = useState("10:00 PM");

  // Product Add States
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [prodName, setProdName] = useState("");
  const [prodBrand, setProdBrand] = useState("");
  const [prodPrice, setProdPrice] = useState(100);
  const [prodDiscountPrice, setProdDiscountPrice] = useState<number | undefined>(undefined);
  const [prodWeight, setProdWeight] = useState("500g");
  const [prodStock, setProdStock] = useState(50);
  const [prodCategory, setProdCategory] = useState("Staples");
  const [prodImage, setProdImage] = useState("");

  useEffect(() => {
    async function loadMerchantPortal() {
      setLoading(true);
      try {
        const res = await axios.get("/grocery-stores/merchant/my-store");
        if (res.data.success && res.data.data) {
          setStore(res.data.data.store);
          setProducts(res.data.data.products);
          setOrders(res.data.data.orders as Order[]);
        } else {
          setShowOnboard(true);
        }
      } catch (err) {
        console.error("Error loading grocery owner portal", err);
        setShowOnboard(true);
      } finally {
        setLoading(false);
      }
    }
    loadMerchantPortal();
  }, []);

  const handleOnboard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeName || !address) return;

    try {
      const payload = {
        name: storeName,
        image: storeImage || "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=600",
        deliveryTime: "15 Mins",
        deliveryFee: 15,
        distance: 1.1,
        openingTime,
        closingTime,
        address
      };

      const res = await axios.post("/grocery-stores", payload);
      if (res.data.success) {
        setStore(res.data.data.store);
        setProducts([]);
        setOrders([]);
        setShowOnboard(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodBrand) return;

    try {
      const payload = {
        name: prodName,
        brand: prodBrand,
        price: Number(prodPrice),
        discountPrice: prodDiscountPrice ? Number(prodDiscountPrice) : undefined,
        weight: prodWeight,
        stock: Number(prodStock),
        image: prodImage || "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400",
        category: prodCategory
      };

      const res = await axios.post("/grocery-stores/products", payload);
      if (res.data.success) {
        setProducts([...products, res.data.data]);
        setShowAddProduct(false);
        // Reset
        setProdName("");
        setProdBrand("");
        setProdPrice(100);
        setProdDiscountPrice(undefined);
        setProdWeight("500g");
        setProdStock(50);
        setProdImage("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await axios.delete(`/grocery-stores/products/${prodId}`);
      if (res.data.success) {
        setProducts(products.filter((p) => p.id !== prodId));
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
        <div className="h-20 bg-slate-100 rounded-2xl dark:bg-slate-800"></div>
      </div>
    );
  }

  if (showOnboard) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <div className="text-center space-y-2">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <ShoppingBag className="h-6 w-6" />
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Register Your Quick Grocery Store
          </h1>
          <p className="text-xs text-slate-500">
            Onboard your local retail stock database to serve rapid 15-minute staples and fresh goods!
          </p>
        </div>

        <form onSubmit={handleOnboard} className="mt-8 rounded-3xl border border-slate-100 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs">
          <div className="space-y-1">
            <label className="font-semibold text-slate-700">Store Name:</label>
            <input
              type="text"
              placeholder="e.g. AHAAR Insta-Mart Sector 12"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-emerald-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Store Image URL:</label>
              <input
                type="text"
                placeholder="https://example.com/grocer.jpg"
                value={storeImage}
                onChange={(e) => setStoreImage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Detailed Address Coordinates:</label>
              <input
                type="text"
                placeholder="e.g. Ground Plaza, Sector 12"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Opening Hour:</label>
              <input
                type="text"
                value={openingTime}
                onChange={(e) => setOpeningTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-slate-700">Closing Hour:</label>
              <input
                type="text"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-500 py-3 text-xs font-bold text-white shadow hover:bg-emerald-600 transition"
          >
            Create Insta-Grocery Merchant Profile
          </button>
        </form>
      </div>
    );
  }

  const grossSales = orders.filter((o) => o.orderStatus === "Delivered").reduce((s, o) => s + o.pricing.subtotal, 0);
  const activeOrdersCount = orders.filter((o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      
      {/* 1. Header Banner */}
      {store && (
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1.5 z-10">
            <span className="rounded bg-emerald-500 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider">
              Insta-Grocery Merchant Hub
            </span>
            <h1 className="font-display text-2xl font-extrabold">{store.name}</h1>
            <p className="text-xs text-slate-300">15-Min Quick Fulfillment Partner • Address: {store.address}</p>
          </div>
          <button
            onClick={() => setShowAddProduct(true)}
            className="z-10 flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-slate-100 shadow transition shrink-0"
          >
            <Plus className="h-4 w-4" /> Add Shelf Product
          </button>
        </div>
      )}

      {/* 2. Quick stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
            <DollarSign className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Total Product Sales</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">₹{grossSales}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
            <Clock className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Pending Dispatches</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{activeOrdersCount} Store Dispatches</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
            <Layers className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Tracked Products</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{products.length} Items</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Orders queue */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <ShoppingBag className="h-4 w-4 text-emerald-500" /> Rapid Grocery Orders Dispatch List
          </h3>

          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-center py-12 border border-dashed border-slate-200 rounded-3xl text-xs text-slate-400">
                No customer dispatches logged yet.
              </p>
            ) : (
              orders.map((o) => (
                <div
                  key={o.id}
                  className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <p className="text-slate-850 dark:text-slate-200">Order ID: <span className="font-mono text-slate-400">#{o.id.substring(0, 8)}</span></p>
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-700 font-bold">
                      {o.orderStatus.toUpperCase()}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                    {o.orderItems.map((item) => (
                      <div key={item.itemId} className="flex justify-between">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="font-semibold text-slate-700">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-slate-100 pt-2 flex flex-wrap items-center justify-between gap-2 dark:border-slate-800 text-xs text-slate-500">
                    <p>Subtotal: <span className="font-bold text-emerald-500">₹{o.pricing.total}</span> ({o.paymentMethod})</p>
                    
                    {/* Dispatches workflow */}
                    <div className="flex gap-1.5">
                      {o.orderStatus === "Placed" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "Confirmed")}
                          className="rounded-lg bg-emerald-500 text-white px-2.5 py-1 font-bold hover:bg-emerald-600 transition"
                        >
                          Accept Order
                        </button>
                      )}
                      {o.orderStatus === "Confirmed" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "Preparing")}
                          className="rounded-lg bg-orange-500 text-white px-2.5 py-1 font-bold hover:bg-orange-600 transition"
                        >
                          Pack Order
                        </button>
                      )}
                      {o.orderStatus === "Preparing" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "PickedUp")}
                          className="rounded-lg bg-blue-500 text-white px-2.5 py-1 font-bold hover:bg-blue-600 transition"
                        >
                          Mark Picked Up
                        </button>
                      )}
                      {o.orderStatus === "PickedUp" && (
                        <button
                          onClick={() => handleUpdateOrderStatus(o.id, "OutForDelivery")}
                          className="rounded-lg bg-purple-500 text-white px-2.5 py-1 font-bold hover:bg-purple-600 transition"
                        >
                          Deliver Partner Out
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* Shelf products */}
        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <Box className="h-4 w-4 text-emerald-500" /> Active Stock Inventory
          </h3>

          <div className="space-y-3">
            {products.length === 0 ? (
              <p className="text-center py-8 border border-dashed border-slate-200 rounded-3xl text-xs text-slate-400">
                Shelf is empty. Add quick grocery products above!
              </p>
            ) : (
              products.map((p) => {
                const isLow = p.stock <= 5;
                return (
                  <div
                    key={p.id}
                    className="flex p-2 rounded-2xl border border-slate-100 bg-white items-center justify-between dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex gap-2.5 items-center min-w-0 text-xs">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-10 w-10 rounded-lg object-cover border border-slate-100 dark:border-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-850 dark:text-white truncate">{p.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-slate-400 font-semibold">₹{p.price} • {p.weight}</span>
                          {isLow ? (
                            <span className="text-[9px] font-bold text-red-500 bg-red-50 px-1 rounded flex items-center gap-0.5">
                              <AlertTriangle className="h-2.5 w-2.5" /> Low Stock ({p.stock})
                            </span>
                          ) : (
                            <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1 rounded">Stock: {p.stock}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="text-slate-400 hover:text-red-500 p-1.5 shrink-0 transition"
                      title="Delete Product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* MODAL: ADD PRODUCT */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={handleAddProductSubmit} className="w-full max-w-sm rounded-3xl border border-emerald-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in zoom-in-95">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Add Shelf Grocery Product
            </h3>

            <div className="mt-4 space-y-3 text-xs">
              
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Product Name:</label>
                  <input
                    type="text"
                    placeholder="e.g. Fresh Organic Tomatoes"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Brand Name:</label>
                  <input
                    type="text"
                    placeholder="e.g. Organic Farms"
                    value={prodBrand}
                    onChange={(e) => setProdBrand(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Price (₹):</label>
                  <input
                    type="number"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Promo Discount Price (₹):</label>
                  <input
                    type="number"
                    value={prodDiscountPrice || ""}
                    onChange={(e) => setProdDiscountPrice(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                    placeholder="None"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Weight Tag (e.g. 500g):</label>
                  <input
                    type="text"
                    placeholder="e.g. 500g, 1 Liter, 2 units"
                    value={prodWeight}
                    onChange={(e) => setProdWeight(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Stock Volume:</label>
                  <input
                    type="number"
                    value={prodStock}
                    onChange={(e) => setProdStock(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Inventory Category:</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none dark:bg-slate-800"
                  >
                    <option>Fruits & Vegetables</option>
                    <option>Dairy & Eggs</option>
                    <option>Bakery & Bread</option>
                    <option>Snacks & Munchies</option>
                    <option>Beverages</option>
                    <option>Staples</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Product Image URL:</label>
                  <input
                    type="text"
                    placeholder="Optional image url"
                    value={prodImage}
                    onChange={(e) => setProdImage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none"
                  />
                </div>
              </div>

            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddProduct(false)}
                className="w-1/2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600 shadow"
              >
                Stock Product
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
