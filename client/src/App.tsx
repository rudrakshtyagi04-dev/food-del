import { useEffect } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuthStore } from "./store/useAuthStore";
import Navbar from "./components/Navbar";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import RestaurantDetail from "./pages/RestaurantDetail";
import GroceryDetail from "./pages/GroceryDetail";
import Cart from "./pages/Cart";
import OrderTracking from "./pages/OrderTracking";
import SmartBasket from "./pages/SmartBasket";
import BudgetFinder from "./pages/BudgetFinder";
import RestaurantOwner from "./pages/RestaurantOwner";
import GroceryOwner from "./pages/GroceryOwner";
import DeliveryPartner from "./pages/DeliveryPartner";
import Admin from "./pages/Admin";

export default function App() {
  const { theme, initAuth } = useAuthStore();

  // Initialize JWT session validation or cookies check
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // Handle live dark mode updates
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return (
    <Router>
      <div className="min-h-screen bg-stone-50 text-zinc-900 dark:bg-zinc-950 dark:text-stone-100 transition-colors duration-300">
        
        {/* Navigation bar across all pages */}
        <Navbar />

        {/* Dynamic Route Viewport */}
        <main className="pb-16">
          <Routes>
            {/* Customer Ecosystem */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/restaurants/:id" element={<RestaurantDetail />} />
            <Route path="/grocery-stores/:id" element={<GroceryDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/order-tracking/:id" element={<OrderTracking />} />

            {/* Smart systems */}
            <Route path="/smart-basket" element={<SmartBasket />} />
            <Route path="/budget-finder" element={<BudgetFinder />} />

            {/* Merchant Ecosystem */}
            <Route path="/restaurant-owner" element={<RestaurantOwner />} />
            <Route path="/grocery-owner" element={<GroceryOwner />} />

            {/* Delivery Ecosystem */}
            <Route path="/delivery-partner" element={<DeliveryPartner />} />

            {/* Operations Administrator */}
            <Route path="/admin" element={<Admin />} />

            {/* Fallback redirect to catalog */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

      </div>
    </Router>
  );
}
