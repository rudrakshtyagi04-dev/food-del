import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { Order } from "../types";
import {
  MapPin,
  Clock,
  Navigation,
  CheckCircle2,
  Phone,
  MessageSquare,
  Utensils,
  ShoppingBag,
  Star,
  ChevronRight,
  ShieldCheck,
  AlertCircle
} from "lucide-react";

export default function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  // Map elements
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const riderMarkerRef = useRef<any>(null);

  // Demo status transition timer
  const [simulatedStatus, setSimulatedStatus] = useState<string>("Placed");
  const [riderProgress, setRiderProgress] = useState(0); // 0 to 100% path traveled

  // Coordinates
  const storeCoords = [28.4595, 77.0266]; // Sector 48
  const homeCoords = order?.deliveryAddress?.lat && order?.deliveryAddress?.lng 
    ? [Number(order.deliveryAddress.lat), Number(order.deliveryAddress.lng)] 
    : [28.4725, 77.0385];  // Sector 31

  useEffect(() => {
    async function loadOrder() {
      if (!id) return;
      try {
        const res = await axios.get(`/orders/${id}`);
        if (res.data.success) {
          setOrder(res.data.data.order);
          setSimulatedStatus(res.data.data.order.orderStatus);
        }
      } catch (err) {
        console.error("Error loading order tracking", err);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [id]);

  // Demo flow: Automatically transition states for immediate visualization and wow factor!
  useEffect(() => {
    if (loading || !order || simulatedStatus === "Delivered" || simulatedStatus === "Cancelled") return;

    const transitionSequence = ["Placed", "Confirmed", "Preparing", "PickedUp", "OutForDelivery", "Delivered"];
    const currentIdx = transitionSequence.indexOf(simulatedStatus);

    if (currentIdx === -1) return;

    // Fast simulation during tracking preview: move to next status every 10 seconds
    const interval = setInterval(async () => {
      const nextStatus = transitionSequence[currentIdx + 1];
      if (nextStatus) {
        setSimulatedStatus(nextStatus);
        // Post status update to server to keep database synchronized!
        try {
          await axios.put(`/orders/${id}/status`, { orderStatus: nextStatus });
        } catch (e) {
          console.error("Database status sync failed", e);
        }
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [loading, order, simulatedStatus, id]);

  // Interpolate rider marker along path when 'OutForDelivery'
  useEffect(() => {
    if (simulatedStatus !== "OutForDelivery") return;

    const animateRider = setInterval(() => {
      setRiderProgress((prev) => {
        if (prev >= 100) {
          clearInterval(animateRider);
          return 100;
        }
        return prev + 5; // increment progress
      });
    }, 1000);

    return () => clearInterval(animateRider);
  }, [simulatedStatus]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (loading || !mapContainerRef.current) return;

    const L = (window as any).L;
    if (!L) {
      console.error("Leaflet is not loaded on window namespace.");
      return;
    }

    // Clean old instance if re-rendered
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    // Center map mid-way between store and home
    const center = [
      (storeCoords[0] + homeCoords[0]) / 2,
      (storeCoords[1] + homeCoords[1]) / 2
    ];

    const map = L.map(mapContainerRef.current, {
      center: center,
      zoom: 13,
      zoomControl: false
    });

    // Add high contrast voyager tile layer
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: "© OpenStreetMap"
    }).addTo(map);

    // Custom Icon Markers
    const storeIcon = L.divIcon({
      html: `<div class="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500 text-white border-2 border-white shadow-lg"><span class="text-xs">🏪</span></div>`,
      className: "",
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const homeIcon = L.divIcon({
      html: `<div class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white border-2 border-white shadow-lg"><span class="text-xs">🏠</span></div>`,
      className: "",
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    const riderIcon = L.divIcon({
      html: `<div class="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white border-2 border-white shadow-lg animate-bounce"><span class="text-xs">🚴</span></div>`,
      className: "",
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });

    // Store marker
    L.marker(storeCoords, { icon: storeIcon }).addTo(map).bindPopup("<b>Seller Kitchen / Store</b>").openPopup();

    // Home marker
    L.marker(homeCoords, { icon: homeIcon }).addTo(map).bindPopup("<b>Your Address Coordinates</b>");

    // Polyline routing path
    const routeLine = L.polyline([storeCoords, homeCoords], {
      color: "#f97316",
      weight: 4,
      dashArray: "5, 10",
      opacity: 0.7
    }).addTo(map);

    // Zoom map bounds
    map.fitBounds(routeLine.getBounds(), { padding: [40, 40] });

    // Initial rider marker at Store location
    const initialRiderMarker = L.marker(storeCoords, { icon: riderIcon }).addTo(map);
    riderMarkerRef.current = initialRiderMarker;
    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [loading]);

  // Update Rider Location marker based on progress
  useEffect(() => {
    if (!riderMarkerRef.current || simulatedStatus === "Placed" || simulatedStatus === "Confirmed" || simulatedStatus === "Preparing") {
      // Keep rider parked at store
      riderMarkerRef.current?.setLatLng(storeCoords);
      return;
    }

    if (simulatedStatus === "PickedUp") {
      // Rider has loaded goods, at store coordinates
      riderMarkerRef.current?.setLatLng(storeCoords);
      return;
    }

    if (simulatedStatus === "Delivered") {
      // Rider reached home
      riderMarkerRef.current?.setLatLng(homeCoords);
      return;
    }

    if (simulatedStatus === "OutForDelivery") {
      // Interpolate rider coordinates between store and home based on progress
      const currentLat = storeCoords[0] + (homeCoords[0] - storeCoords[0]) * (riderProgress / 100);
      const currentLng = storeCoords[1] + (homeCoords[1] - storeCoords[1]) * (riderProgress / 100);
      const newPos = [currentLat, currentLng];

      riderMarkerRef.current?.setLatLng(newPos);
      
      // Pan camera smoothly with rider
      if (mapInstanceRef.current) {
        mapInstanceRef.current.panTo(newPos, { animate: true });
      }
    }
  }, [simulatedStatus, riderProgress]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 animate-pulse space-y-6">
        <div className="h-96 rounded-3xl bg-slate-100 dark:bg-slate-800"></div>
        <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-2xl"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-500">Order ID is invalid or coordinate link expired.</p>
        <Link to="/" className="mt-4 inline-block text-xs font-bold text-orange-500 underline">
          Return Home
        </Link>
      </div>
    );
  }

  // Visual order statuses
  const statusMilestones = [
    { name: "Placed", label: "Order Placed", time: "11:30 AM" },
    { name: "Confirmed", label: "Accepted", time: "11:32 AM" },
    { name: "Preparing", label: "Preparing", time: "11:38 AM" },
    { name: "PickedUp", label: "Picked Up", time: "11:45 AM" },
    { name: "OutForDelivery", label: "On The Way", time: "11:46 AM" },
    { name: "Delivered", label: "Delivered", time: "11:58 AM" }
  ];

  const currentStatusIdx = statusMilestones.findIndex((m) => m.name === simulatedStatus);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* LEFT COLUMN: Map & Tracking Milestones (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Real-time OpenStreetMap widget */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-orange-500 animate-spin" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Live Dispatch Coordinates Radar
                </span>
              </div>
              <span className="rounded bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                ACTIVE RADAR
              </span>
            </div>

            {/* Map Canvas */}
            <div ref={mapContainerRef} className="h-80 w-full" style={{ minHeight: "360px" }}></div>
          </div>

          {/* Stepper Status Milestones */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">Order Progress</h3>
            
            <div className="relative flex justify-between items-start">
              {statusMilestones.map((ms, index) => {
                const isCompleted = index <= currentStatusIdx;
                const isActive = index === currentStatusIdx;
                
                return (
                  <div key={ms.name} className="flex flex-col items-center flex-1 text-center relative">
                    
                    {/* Circle */}
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full border text-[10px] font-bold transition-all ${
                        isCompleted
                          ? "bg-orange-500 border-orange-500 text-white shadow"
                          : "bg-slate-50 border-slate-200 text-slate-400"
                      } ${isActive ? "ring-4 ring-orange-100 animate-pulse" : ""}`}
                    >
                      {isCompleted ? "✓" : index + 1}
                    </div>

                    <p className={`mt-2 text-[10px] font-bold ${isCompleted ? "text-slate-800 dark:text-slate-200" : "text-slate-400"}`}>
                      {ms.label}
                    </p>
                    <p className="text-[8px] text-slate-400">{ms.time}</p>

                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Order Receipt Summary & Rider Details (1/3) */}
        <div className="space-y-6">
          
          {/* Estimated time Card */}
          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 text-center space-y-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated Delivery</p>
            <h2 className="font-display text-3xl font-extrabold text-orange-500 animate-pulse">
              {simulatedStatus === "Delivered" ? "Delivered!" : order.sellerType === "grocery" ? "10 - 15 Mins" : "25 - 30 Mins"}
            </h2>
            <div className="flex justify-center gap-1.5 text-xs font-medium text-slate-500">
              <Clock className="h-4 w-4 text-slate-400" />
              <span>Status: <span className="font-bold text-slate-700 dark:text-slate-300">{simulatedStatus}</span></span>
            </div>
          </div>

          {/* Rider details */}
          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">Delivery Partner</h3>
            <div className="flex gap-3 items-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                <span className="text-xl">🚴</span>
              </div>
              <div className="flex-grow min-w-0 text-xs">
                <p className="font-bold text-slate-800 dark:text-slate-200">
                  {order.deliveryPartnerId ? "Ramesh Kumar" : "Assigning local rider..."}
                </p>
                <p className="text-slate-400 mt-0.5">AHAAR Hyperlocal Delivery Fleet</p>
              </div>
            </div>

            {order.deliveryPartnerId && (
              <div className="flex gap-2">
                <button
                  onClick={() => alert("Simulating cellular call to delivery rider...")}
                  className="w-1/2 rounded-xl bg-slate-50 border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-700 transition"
                >
                  Call Rider
                </button>
                <button
                  onClick={() => alert("Opening instant messages with delivery partner...")}
                  className="w-1/2 rounded-xl bg-orange-500 py-2 text-center text-xs font-bold text-white hover:bg-orange-600 shadow transition"
                >
                  Message
                </button>
              </div>
            )}
          </div>

          {/* Receipt details */}
          <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <h3 className="font-display text-xs font-bold text-slate-400 uppercase tracking-wider">Order Receipt</h3>
            
            <div className="divide-y divide-slate-50 text-xs dark:divide-slate-800">
              {order.orderItems.map((item) => (
                <div key={item.itemId} className="flex justify-between py-2 text-slate-600 dark:text-slate-400">
                  <span>{item.quantity}x {item.name}</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 pt-3 flex justify-between text-xs font-bold text-slate-800 dark:border-slate-800 dark:text-slate-200">
              <span>Paid via {order.paymentMethod}</span>
              <span className="text-orange-600 dark:text-orange-400">₹{order.pricing.total}</span>
            </div>

            {order.deliveryInstructions && (
              <div className="mt-2 rounded-xl bg-orange-50/20 p-2.5 border border-orange-100 text-[10px] text-orange-700 leading-normal dark:bg-orange-950/10 dark:border-orange-900/30 dark:text-orange-400">
                <p className="font-bold uppercase tracking-wider mb-0.5">Delivery Notes:</p>
                <p className="italic">"{order.deliveryInstructions}"</p>
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
