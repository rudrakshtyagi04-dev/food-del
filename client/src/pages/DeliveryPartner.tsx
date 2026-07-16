import { useState, useEffect } from "react";
import axios from "axios";
import { Order } from "../types";
import {
  Navigation,
  CheckCircle,
  Truck,
  DollarSign,
  Briefcase,
  MapPin,
  Clock,
  Phone,
  MessageSquare,
  Sparkles,
  AlertCircle
} from "lucide-react";

export default function DeliveryPartner() {
  const [activeJobs, setActiveJobs] = useState<Order[]>([]);
  const [myDeliveries, setMyDeliveries] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDeliverySystem() {
      setLoading(true);
      try {
        const [activeRes, myRes] = await Promise.all([
          axios.get("/delivery/jobs/available"),
          axios.get("/delivery/jobs/assigned")
        ]);

        if (activeRes.data.success) {
          setActiveJobs(activeRes.data.data as Order[]);
        }
        if (myRes.data.success) {
          setMyDeliveries(myRes.data.data as Order[]);
        }
      } catch (err) {
        console.error("Error loading delivery portal", err);
      } finally {
        setLoading(false);
      }
    }
    loadDeliverySystem();
  }, []);

  const handleAcceptJob = async (orderId: string) => {
    try {
      const res = await axios.post(`/delivery/jobs/${orderId}/accept`);
      if (res.data.success) {
        // Refresh states
        setActiveJobs(activeJobs.filter((j) => j.id !== orderId));
        setMyDeliveries([res.data.data as Order, ...myDeliveries]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (orderId: string, nextStatus: any) => {
    try {
      const res = await axios.put(`/orders/${orderId}/status`, { orderStatus: nextStatus });
      if (res.data.success) {
        setMyDeliveries(
          myDeliveries.map((d) => (d.id === orderId ? { ...d, orderStatus: nextStatus } : d))
        );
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

  // Calculate earnings metrics
  const totalDeliveriesCount = myDeliveries.filter((d) => d.orderStatus === "Delivered").length;
  const totalEarnings = totalDeliveriesCount * 40; // Flat fee of ₹40 per delivery for the rider

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      
      {/* Header banner */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-1.5 z-10">
          <span className="rounded bg-orange-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
            Rider Delivery Fleet Hub
          </span>
          <h1 className="font-display text-2xl font-extrabold">Delivery Partner Portal</h1>
          <p className="text-xs text-slate-300">Active Location Status: <span className="font-bold text-emerald-400">Campus Sector 12 Hub</span></p>
        </div>
        <div className="z-10 bg-white/10 px-4 py-2 rounded-xl border border-white/20 text-xs font-semibold backdrop-blur-md">
          🟢 Fleet Active & Connected
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
            <DollarSign className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Today's Payout Earnings</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">₹{totalEarnings}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Completed Runs</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">{totalDeliveriesCount} Deliveries</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-4.5 dark:border-slate-800 dark:bg-slate-900 flex items-center gap-4">
          <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
            <Briefcase className="h-5 w-5" />
          </div>
          <div className="text-xs">
            <p className="text-slate-400 font-semibold">Flat Rate Per Run</p>
            <p className="text-lg font-black text-slate-950 dark:text-white mt-0.5">₹40.00 Payout</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        
        {/* 1. Accepted/assigned Runs checklist */}
        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <Truck className="h-4 w-4 text-orange-500" /> My Active Delivery Checklist
          </h3>

          <div className="space-y-4">
            {myDeliveries.length === 0 ? (
              <p className="text-center py-12 border border-dashed border-slate-200 rounded-3xl text-xs text-slate-400">
                You currently have no assigned delivery jobs. Accept one from the available pool on the right!
              </p>
            ) : (
              myDeliveries.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl border border-slate-100 bg-white p-4.5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <p>Job ID: <span className="font-mono text-slate-400">#{d.id.substring(0, 8)}</span></p>
                    <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] text-orange-700 font-bold uppercase">
                      {d.orderStatus}
                    </span>
                  </div>

                  <div className="space-y-2 border-l-2 border-orange-200 pl-3.5 ml-1">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pickup From:</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{d.sellerName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Deliver Coordinates To:</p>
                      <p className="font-semibold text-slate-700 dark:text-slate-300">{d.deliveryAddress.addressLine}</p>
                    </div>
                  </div>

                  {d.deliveryInstructions && (
                    <div className="rounded-xl bg-orange-50/20 p-2 border border-orange-100 text-[10px] leading-relaxed dark:bg-orange-950/10 dark:border-orange-900/30 text-orange-700">
                      <span className="font-bold">Instructions:</span> "{d.deliveryInstructions}"
                    </div>
                  )}

                  {/* Quick-action state transition triggers */}
                  <div className="border-t border-slate-100 pt-3 flex items-center justify-between dark:border-slate-800">
                    <p className="font-semibold">Fee: <span className="text-emerald-600 font-bold">₹40.00</span></p>

                    <div className="flex gap-1.5">
                      {d.orderStatus === "Confirmed" && (
                        <button
                          onClick={() => handleUpdateStatus(d.id, "Preparing")}
                          className="rounded-lg bg-orange-500 text-white px-2.5 py-1 font-bold hover:bg-orange-600 transition"
                        >
                          Arrived at Store
                        </button>
                      )}
                      {d.orderStatus === "Preparing" && (
                        <button
                          onClick={() => handleUpdateStatus(d.id, "PickedUp")}
                          className="rounded-lg bg-indigo-500 text-white px-2.5 py-1 font-bold hover:bg-indigo-600 transition"
                        >
                          Order Picked Up
                        </button>
                      )}
                      {d.orderStatus === "PickedUp" && (
                        <button
                          onClick={() => handleUpdateStatus(d.id, "OutForDelivery")}
                          className="rounded-lg bg-purple-500 text-white px-2.5 py-1 font-bold hover:bg-purple-600 transition"
                        >
                          Out for Delivery
                        </button>
                      )}
                      {d.orderStatus === "OutForDelivery" && (
                        <button
                          onClick={() => handleUpdateStatus(d.id, "Delivered")}
                          className="rounded-lg bg-emerald-500 text-white px-2.5 py-1 font-bold hover:bg-emerald-600 transition"
                        >
                          Confirm Handover
                        </button>
                      )}
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* 2. Available pool around campus */}
        <div className="space-y-4">
          <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white flex items-center gap-1.5">
            <Navigation className="h-4 w-4 text-orange-500" /> Open Dispatch Jobs Pool
          </h3>

          <div className="space-y-4">
            {activeJobs.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-200 p-12 text-center text-xs text-slate-400">
                <p>No open delivery jobs are available around campus coordinates right now.</p>
                <p className="text-[10px] text-slate-400 mt-1">Ready orders from active seller kitchens will populate instantly here.</p>
              </div>
            ) : (
              activeJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <p>Order #{job.id.substring(0, 8)}</p>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] text-emerald-700 font-bold uppercase">
                      READY TO SHIP
                    </span>
                  </div>

                  <div className="space-y-1 text-slate-500 dark:text-slate-400">
                    <p><span className="font-bold text-slate-700">Pickup:</span> {job.sellerName}</p>
                    <p><span className="font-bold text-slate-700">Destination:</span> {job.deliveryAddress.addressLine}</p>
                  </div>

                  <div className="border-t border-slate-100 pt-2 flex items-center justify-between dark:border-slate-800">
                    <p>Payout: <span className="text-emerald-600 font-bold">₹40.00</span></p>
                    <button
                      onClick={() => handleAcceptJob(job.id)}
                      className="rounded-lg bg-orange-500 text-white px-3 py-1 font-bold hover:bg-orange-600 shadow transition"
                    >
                      Accept Job
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
