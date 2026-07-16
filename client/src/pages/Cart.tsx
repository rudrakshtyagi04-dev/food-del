import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useCartStore } from "../store/useCartStore";
import { useAuthStore } from "../store/useAuthStore";
import { Coupon } from "../types";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  MapPin,
  Tag,
  CreditCard,
  Truck,
  FileText,
  Percent,
  Check,
  ChevronRight,
  AlertCircle,
  HelpCircle,
  Navigation
} from "lucide-react";

export default function Cart() {
  const navigate = useNavigate();
  const { user, addresses, currentAddress, setCurrentAddress, addAddress } = useAuthStore();
  const {
    items,
    sellerId,
    sellerName,
    sellerType,
    clearCart,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    coupon,
    getPricingBreakdown
  } = useCartStore();

  // Component states
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [typedCoupon, setTypedCoupon] = useState("");
  const [couponError, setCouponError] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "Online">("COD");

  // Address adding modal
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addrTitle, setAddrTitle] = useState<"Home" | "Work" | "Other">("Home");
  const [addrLine, setAddrLine] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrLandmark, setAddrLandmark] = useState("");
  const [addrLat, setAddrLat] = useState<number | "">("");
  const [addrLng, setAddrLng] = useState<number | "">("");
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectError, setDetectError] = useState("");

  const handleDetectLocation = () => {
    setIsDetecting(true);
    setDetectError("");
    if (!navigator.geolocation) {
      setDetectError("Geolocation is not supported by your browser.");
      setIsDetecting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setAddrLat(latitude);
        setAddrLng(longitude);

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { Accept: "application/json" } }
          );
          if (response.ok) {
            const data = await response.json();
            const display_name = data.display_name || `Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            const addressObj = data.address || {};
            const detectedCity = addressObj.city || addressObj.town || addressObj.village || addressObj.state_district || addressObj.suburb || "Gurugram";
            
            setAddrLine(display_name);
            setAddrCity(detectedCity);
          } else {
            setAddrLine(`Coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            setAddrCity("Unknown City");
          }
        } catch (err) {
          console.error("OSM Geocoding failed:", err);
          setAddrLine(`Coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          setAddrCity("Unknown City");
        } finally {
          setIsDetecting(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        let errorMsg = "Unable to retrieve your location.";
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = "Location permission denied. Please allow GPS access or use a tech preset.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = "Location information is unavailable.";
        } else if (error.code === error.TIMEOUT) {
          errorMsg = "Request to get your location timed out.";
        }
        setDetectError(errorMsg);
        setIsDetecting(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  // Payment simulation modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [upiId, setUpiId] = useState("");
  const [paymentType, setPaymentType] = useState<"card" | "upi">("card");
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Pricing calculations
  const { subtotal, deliveryFee, platformFee, taxes, discount, total } = getPricingBreakdown();

  useEffect(() => {
    async function loadCoupons() {
      if (!user) return;
      try {
        const res = await axios.get("/coupons");
        if (res.data.success) {
          setCoupons(res.data.data);
        }
      } catch (err) {
        console.error("Error loading coupons", err);
      }
    }
    loadCoupons();
  }, [user]);

  const handleApplyCoupon = async (code: string) => {
    setCouponError("");
    try {
      const res = await axios.post("/coupons/apply", { code, subtotal });
      if (res.data.success) {
        const matchingCoupon = coupons.find((c) => c.code === code.toUpperCase()) || {
          code: code.toUpperCase(),
          description: "Hyperlocal discount",
          discountPercent: 10,
          maxDiscount: 100,
          minOrder: 100,
          isActive: true
        };
        applyCoupon(matchingCoupon, res.data.data.discount);
        setTypedCoupon("");
      }
    } catch (err: any) {
      setCouponError(err.response?.data?.message || "Invalid coupon code.");
    }
  };

  const handleCreateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLine || !addrCity) return;
    const success = await addAddress({
      title: addrTitle,
      addressLine: addrLine,
      city: addrCity,
      landmark: addrLandmark,
      lat: addrLat !== "" ? addrLat : undefined,
      lng: addrLng !== "" ? addrLng : undefined
    });
    if (success) {
      setShowAddressModal(false);
      setAddrLine("");
      setAddrCity("");
      setAddrLandmark("");
      setAddrLat("");
      setAddrLng("");
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!currentAddress) {
      setShowAddressModal(true);
      return;
    }

    if (paymentMethod === "Online") {
      setShowPaymentModal(true);
    } else {
      await placeOrder("COD");
    }
  };

  const handleOnlinePaymentAuthorize = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentProcessing(true);
    setTimeout(async () => {
      setPaymentProcessing(false);
      setShowPaymentModal(false);
      await placeOrder("Online");
    }, 2000);
  };

  const placeOrder = async (payMethod: "COD" | "Online") => {
    try {
      const orderPayload = {
        sellerId,
        sellerName,
        sellerType,
        orderItems: items,
        deliveryAddress: {
          title: currentAddress!.title,
          addressLine: currentAddress!.addressLine,
          lat: currentAddress!.lat,
          lng: currentAddress!.lng
        },
        pricing: {
          subtotal,
          deliveryFee,
          platformFee,
          discount,
          total
        },
        couponCode: coupon?.code,
        paymentMethod: payMethod,
        deliveryInstructions
      };

      const res = await axios.post("/orders", orderPayload);
      if (res.data.success) {
        clearCart();
        removeCoupon();
        navigate(`/order-tracking/${res.data.data.id}`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Checkout failed. Please retry.");
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-orange-500 dark:bg-orange-950/20">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">Your Cart is Empty</h2>
        <p className="mt-2 text-xs text-slate-500">
          Browse our high-quality restaurants or grocery stores to add delicious meals or essentials!
        </p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-600 transition"
        >
          Explore Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      
      <div className="flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
        <ShoppingBag className="h-5 w-5 text-orange-500" />
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Secure Hyperlocal Checkout
        </h1>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* LEFT COLUMN: Cart list, address, instructions (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Seller Banner */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/40">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Ordering From</p>
            <h2 className="font-display text-base font-bold text-slate-950 dark:text-white">
              {sellerName} ({sellerType === "restaurant" ? "Restaurant Dining" : "Instant Grocery Store"})
            </h2>
          </div>

          {/* Cart item cards */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Review Cart Items</h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item) => (
                <div key={item.itemId} className="flex gap-3 py-3 items-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-12 rounded-xl object-cover border border-slate-100 dark:border-slate-800 shrink-0"
                  />
                  
                  <div className="flex-grow min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.name}</p>
                    <p className="text-[10px] text-slate-400 font-semibold">₹{item.price} each</p>
                  </div>

                  {/* Quantity adjustments */}
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-1 dark:bg-slate-800 dark:border-slate-700">
                    <button
                      onClick={() => decreaseQuantity(item.itemId)}
                      className="rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-xs font-bold px-1.5">{item.quantity}</span>
                    <button
                      onClick={() => increaseQuantity(item.itemId)}
                      className="rounded p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.itemId)}
                    className="text-slate-400 hover:text-red-500 p-1 shrink-0"
                    title="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>

                </div>
              ))}
            </div>
          </div>

          {/* Address Delivery coordinates selector */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-orange-500" /> Delivery Address Coordinates
              </h3>
              <button
                onClick={() => setShowAddressModal(true)}
                className="text-xs font-bold text-orange-500 hover:underline"
              >
                + Add Address
              </button>
            </div>

            {/* List addresses or prompt */}
            {addresses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                Please configure a delivery coordinates address to complete checkout.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const isSelected = currentAddress?.id === addr.id;
                  return (
                    <button
                      key={addr.id}
                      onClick={() => setCurrentAddress(addr)}
                      className={`flex gap-3 text-left p-3.5 rounded-xl border text-xs transition ${
                        isSelected
                          ? "border-orange-500 bg-orange-500/5 text-slate-950 dark:text-white"
                          : "border-slate-100 bg-slate-50/50 hover:bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
                      }`}
                    >
                      <MapPin className={`h-4 w-4 shrink-0 mt-0.5 ${isSelected ? 'text-orange-500' : 'text-slate-400'}`} />
                      <div className="min-w-0">
                        <p className="font-bold">{addr.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{addr.addressLine}</p>
                        {addr.landmark && <p className="text-[10px] text-slate-400 mt-0.5">Landmark: {addr.landmark}</p>}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Delivery instructions */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-orange-500" /> Special Delivery Instructions
            </h3>
            <textarea
              rows={2}
              placeholder="e.g., Leave order at hostel gate security, Do not call unless lost, Don't ring door bell..."
              value={deliveryInstructions}
              onChange={(e) => setDeliveryInstructions(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 text-xs outline-none focus:border-orange-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:focus:border-orange-500"
            />
          </div>

        </div>

        {/* RIGHT COLUMN: Receipt billing, coupons, checkout actions (1/3) */}
        <div className="space-y-6">
          
          {/* Coupons Module */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-3.5">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Percent className="h-4 w-4 text-orange-500" /> Apply Promo Coupons
            </h3>

            {/* Input apply */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="ENTER PROMO CODE"
                value={typedCoupon}
                onChange={(e) => setTypedCoupon(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold outline-none uppercase placeholder:font-normal placeholder:normal-case dark:border-slate-800 dark:bg-slate-900"
              />
              <button
                onClick={() => handleApplyCoupon(typedCoupon)}
                className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 transition"
              >
                Apply
              </button>
            </div>

            {couponError && <p className="text-[10px] font-semibold text-red-500">{couponError}</p>}

            {/* Active Coupon notification */}
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                <div className="flex items-center gap-1.5 text-xs">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <p>
                    Promo <span className="font-bold">{coupon.code}</span> applied! Saved ₹{discount}
                  </p>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-[10px] font-bold text-slate-500 hover:text-red-500 underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              // Seeded list recommendation
              <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                {coupons.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => handleApplyCoupon(c.code)}
                    disabled={subtotal < c.minOrder}
                    className={`flex w-full items-start justify-between rounded-xl border p-2 text-left text-[11px] transition ${
                      subtotal >= c.minOrder
                        ? "border-orange-100 bg-orange-50/10 hover:bg-orange-50/30 dark:border-orange-950/20 dark:bg-orange-950/5"
                        : "opacity-40 cursor-not-allowed"
                    }`}
                  >
                    <div>
                      <p className="font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">{c.code}</p>
                      <p className="text-slate-500">{c.description}</p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400 self-center shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Billing Receipts panel */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Bill Details</h3>
            
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Partner Fee ({sellerType === "grocery" ? "Instant Ingress" : "Standard"})</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between">
                <span>AHAAR Platform Fee</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">₹{platformFee}</span>
              </div>
              <div className="flex justify-between">
                <span>GST taxes & hygiene fee (5%)</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">₹{taxes}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Coupon Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="border-t border-slate-100 pt-3 flex justify-between font-bold text-sm text-slate-900 dark:border-slate-800 dark:text-white">
                <span>TO PAY</span>
                <span className="text-orange-600 dark:text-orange-400">₹{total}</span>
              </div>
            </div>

            {/* Payment selection dropdown */}
            <div className="border-t border-slate-100 pt-4 space-y-3 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-900 dark:text-white">Payment Method:</p>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaymentMethod("COD")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border p-2 text-xs font-semibold transition ${
                    paymentMethod === "COD"
                      ? "border-orange-500 bg-orange-500/10 text-orange-600"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  Cash on Delivery
                </button>
                <button
                  onClick={() => setPaymentMethod("Online")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border p-2 text-xs font-semibold transition ${
                    paymentMethod === "Online"
                      ? "border-orange-500 bg-orange-500/10 text-orange-600"
                      : "border-slate-200 text-slate-500"
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  Online Gateway
                </button>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={handleCheckout}
              className="mt-2 w-full rounded-xl bg-orange-500 py-3 text-center text-xs font-bold text-white shadow hover:bg-orange-600 transition"
            >
              {paymentMethod === "Online" ? "Proceed to Mock Payment Portal" : "Place Order (Cash on Delivery)"}
            </button>
          </div>

        </div>

      </div>

      {/* MODAL 1: ADD ADDRESS */}
      {showAddressModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={handleCreateAddress} className="w-full max-w-sm rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in zoom-in-95">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Add Delivery Address Coordinates
            </h3>

            <div className="mt-4 space-y-3 text-xs col-span-1">
              
              <div>
                <label className="font-semibold text-slate-700">Address Category:</label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {(["Home", "Work", "Other"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setAddrTitle(t)}
                      className={`py-1.5 rounded-lg border text-center font-semibold transition ${
                        addrTitle === t ? "border-orange-500 bg-orange-500/10 text-orange-600" : "border-slate-200"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Geolocation Controls */}
              <div className="bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={isDetecting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-2 text-xs font-bold text-white hover:bg-orange-600 transition disabled:opacity-50"
                >
                  <Navigation className={`h-3.5 w-3.5 ${isDetecting ? "animate-spin" : ""}`} />
                  {isDetecting ? "Detecting Live Location..." : "Detect Live Location (GPS)"}
                </button>
                {detectError && (
                  <p className="text-[10px] text-red-500 font-medium text-center">{detectError}</p>
                )}

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Quick Tech Hub Presets:</span>
                  <div className="flex flex-wrap gap-1">
                    {[
                      { name: "IIT Delhi", city: "New Delhi", lat: 28.5457, lng: 77.1928, desc: "IIT Campus, Hauz Khas" },
                      { name: "Cyber City", city: "Gurugram", lat: 28.4960, lng: 77.0878, desc: "Building 10, DLF Cyber City" },
                      { name: "Connaught Pl", city: "New Delhi", lat: 28.6304, lng: 77.2177, desc: "Block E, Connaught Place" },
                      { name: "Whitefield", city: "Bengaluru", lat: 12.9698, lng: 77.7499, desc: "ITPL Main Road, Whitefield" },
                    ].map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => {
                          setAddrLine(preset.desc);
                          setAddrCity(preset.city);
                          setAddrLat(preset.lat);
                          setAddrLng(preset.lng);
                        }}
                        className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[9px] text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Detailed Address Line:</label>
                <input
                  type="text"
                  placeholder="e.g., Room 304, Hostel 4, IIT Campus"
                  value={addrLine}
                  onChange={(e) => setAddrLine(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2 outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Landmark (Optional):</label>
                <input
                  type="text"
                  placeholder="e.g., Near Nescafe kiosk"
                  value={addrLandmark}
                  onChange={(e) => setAddrLandmark(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">City:</label>
                <input
                  type="text"
                  placeholder="e.g., New Delhi"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2 outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Latitude (GPS):</label>
                  <input
                    type="text"
                    placeholder="e.g. 28.5457"
                    value={addrLat}
                    onChange={(e) => setAddrLat(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2 outline-none focus:border-orange-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Longitude (GPS):</label>
                  <input
                    type="text"
                    placeholder="e.g. 77.1928"
                    value={addrLng}
                    onChange={(e) => setAddrLng(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2 outline-none focus:border-orange-500"
                  />
                </div>
              </div>

            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setShowAddressModal(false)}
                className="w-1/2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600 shadow"
              >
                Save Address
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: ONLINE PAYMENT GATEWAY */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl border border-orange-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-in zoom-in-95">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white text-center flex items-center justify-center gap-2">
              <CreditCard className="h-5 w-5 text-orange-500" /> AHAAR Payment Portal
            </h3>
            <p className="text-[11px] text-center text-slate-400 mt-1">
              Secure mock billing transaction of <span className="font-bold text-slate-700">₹{total}</span>
            </p>

            {/* Toggle Card vs UPI */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <button
                onClick={() => setPaymentType("card")}
                className={`py-1.5 rounded-lg border text-center text-xs font-semibold transition ${
                  paymentType === "card" ? "border-orange-500 bg-orange-500/10 text-orange-600" : "border-slate-200"
                }`}
              >
                Credit / Debit Card
              </button>
              <button
                onClick={() => setPaymentType("upi")}
                className={`py-1.5 rounded-lg border text-center text-xs font-semibold transition ${
                  paymentType === "upi" ? "border-orange-500 bg-orange-500/10 text-orange-600" : "border-slate-200"
                }`}
              >
                UPI QR Code
              </button>
            </div>

            <form onSubmit={handleOnlinePaymentAuthorize} className="mt-4 space-y-3 text-xs">
              {paymentType === "card" ? (
                <>
                  <div className="space-y-1">
                    <label className="font-semibold text-slate-600">Card Number:</label>
                    <input
                      type="text"
                      placeholder="4111 2222 3333 4444"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2 outline-none dark:bg-slate-800 dark:border-slate-700"
                      maxLength={19}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-600">Expiry (MM/YY):</label>
                      <input
                        type="text"
                        placeholder="12/28"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 p-2 outline-none dark:bg-slate-800 dark:border-slate-700"
                        maxLength={5}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-semibold text-slate-600">CVV Security:</label>
                      <input
                        type="password"
                        placeholder="•••"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 p-2 outline-none dark:bg-slate-800 dark:border-slate-700"
                        maxLength={3}
                        required
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-2 text-center">
                  <p className="text-[11px] text-slate-500">Scan this Mock UPI QR Code to authorize payment:</p>
                  <div className="mx-auto h-32 w-32 border border-slate-200 bg-white p-2 dark:border-slate-800 flex items-center justify-center">
                    {/* Simulated vector QR layout */}
                    <div className="grid grid-cols-4 gap-1.5 h-full w-full">
                      {[...Array(16)].map((_, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xs ${
                            idx % 3 === 0 || idx === 0 || idx === 15 ? "bg-slate-900" : "bg-slate-100"
                          }`}
                        ></div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1 text-left">
                    <label className="font-semibold text-slate-600">Enter UPI ID manually:</label>
                    <input
                      type="text"
                      placeholder="username@okaxis"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 p-2 outline-none dark:bg-slate-800 dark:border-slate-700"
                    />
                  </div>
                </div>
              )}

              <div className="mt-6 flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="w-1/2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  disabled={paymentProcessing}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white hover:bg-orange-600 shadow flex items-center justify-center gap-1"
                  disabled={paymentProcessing}
                >
                  {paymentProcessing ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                  ) : (
                    "Authorize Pay"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
