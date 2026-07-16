import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useCartStore } from "../store/useCartStore";
import {
  ShoppingBag,
  User as UserIcon,
  LogOut,
  MapPin,
  Sparkles,
  DollarSign,
  Sun,
  Moon,
  Menu,
  X,
  PlusCircle,
  TrendingUp,
  Truck,
  ShieldCheck,
  ClipboardList
} from "lucide-react";

export default function Navbar() {
  const { user, logout, theme, toggleTheme, currentAddress, addresses, setCurrentAddress, detectAndSetPresentLocation } = useAuthStore();
  const { items } = useCartStore();
  const navigate = useNavigate();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addressDropdownOpen, setAddressDropdownOpen] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur-md shadow-sm dark:border-stone-800 dark:bg-zinc-900/95 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo & Slogan */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center group cursor-pointer">
              <div className="w-9 h-9 bg-orange-600 rounded-lg flex items-center justify-center text-white font-black text-lg mr-2.5 rotate-3 group-hover:rotate-0 transition-transform">
                A
              </div>
              <div className="text-xl font-black tracking-tighter flex flex-col leading-none">
                <span className="text-orange-600 dark:text-orange-500">AHAAR</span>
                <span className="text-[8px] uppercase tracking-[0.2em] font-bold text-stone-400 dark:text-stone-500">Hyperlocal. Daily.</span>
              </div>
            </Link>

            {/* Hyperlocal Address Selector for Customers & Guests */}
            {(!user || user.role === "customer") && (
              <div className="relative hidden md:block">
                <button
                  onClick={() => setAddressDropdownOpen(!addressDropdownOpen)}
                  className="flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-zinc-800 dark:text-stone-300 dark:hover:bg-zinc-700 transition"
                >
                  <MapPin className="h-3.5 w-3.5 text-orange-600 animate-pulse" />
                  <span className="max-w-[160px] truncate">
                    {currentAddress ? `${currentAddress.title}: ${currentAddress.addressLine}` : "Select Delivery Address"}
                  </span>
                </button>

                {addressDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-72 rounded-xl border border-stone-100 bg-white p-3 shadow-xl dark:border-stone-800 dark:bg-zinc-900 animate-in fade-in slide-in-from-top-1">
                    <button
                      onClick={async () => {
                        setLocationLoading(true);
                        const res = await detectAndSetPresentLocation();
                        setLocationLoading(false);
                        alert(res.message);
                        setAddressDropdownOpen(false);
                      }}
                      disabled={locationLoading}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 dark:border-orange-900/60 dark:bg-orange-950/25 py-2 text-center text-xs font-bold text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-950/40 transition mb-3 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {locationLoading ? "Detecting location..." : "Use Present Location"}
                    </button>

                    <p className="px-1 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                      Deliver To:
                    </p>
                    <div className="mt-1 space-y-1 max-h-48 overflow-y-auto">
                      {addresses.length === 0 ? (
                        <div className="p-3 text-center text-xs text-stone-500 dark:text-stone-400">
                          No saved addresses found.
                        </div>
                      ) : (
                        addresses.map((addr) => (
                          <button
                            key={addr.id}
                            onClick={() => {
                              setCurrentAddress(addr);
                              setAddressDropdownOpen(false);
                            }}
                            className={`flex w-full items-start gap-2 rounded-lg p-2 text-left text-xs transition ${
                              currentAddress?.id === addr.id
                                ? "bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400 font-bold"
                                : "hover:bg-stone-50 dark:hover:bg-zinc-800 text-stone-700 dark:text-stone-300"
                            }`}
                          >
                            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-400" />
                            <div>
                              <p className="font-semibold">{addr.title}</p>
                              <p className="line-clamp-1 text-[11px] text-stone-500">{addr.addressLine}</p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                    {user && (
                      <div className="border-t border-stone-100 mt-2.5 pt-2.5 dark:border-stone-800">
                        <Link
                          to="/profile"
                          onClick={() => setAddressDropdownOpen(false)}
                          className="flex items-center justify-center gap-1.5 rounded-lg bg-orange-500 py-2 text-center text-xs font-bold text-white hover:bg-orange-600 transition"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          Manage Addresses
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Nav Links (Desktop) */}
          <div className="hidden md:flex items-center gap-6">
            
            {/* Common Customer Features */}
            {(!user || user.role === "customer") && (
              <>
                <Link
                  to="/smart-basket"
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-primary-400 transition"
                >
                  <Sparkles className="h-4 w-4 text-primary-500" />
                  <span>Smart Basket</span>
                </Link>
                <Link
                  to="/budget-finder"
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary-500 dark:text-slate-300 dark:hover:text-primary-400 transition"
                >
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                  <span>Budget Finder</span>
                </Link>
              </>
            )}

            {/* Seller Links */}
            {user && user.role === "restaurant_owner" && (
              <Link
                to="/restaurant-owner"
                className="flex items-center gap-1.5 text-sm font-semibold text-orange-600 dark:text-orange-400"
              >
                <TrendingUp className="h-4 w-4" />
                <span>Restaurant Control Panel</span>
              </Link>
            )}

            {user && user.role === "grocery_owner" && (
              <Link
                to="/grocery-owner"
                className="flex items-center gap-1.5 text-sm font-semibold text-orange-600 dark:text-orange-400"
              >
                <ClipboardList className="h-4 w-4" />
                <span>Grocery Control Panel</span>
              </Link>
            )}

            {/* Delivery Rider Links */}
            {user && user.role === "delivery_partner" && (
              <Link
                to="/delivery-partner"
                className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400"
              >
                <Truck className="h-4 w-4" />
                <span>Rider Terminal</span>
              </Link>
            )}

            {/* Admin Links */}
            {user && user.role === "admin" && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 text-sm font-semibold text-purple-600 dark:text-purple-400"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Operations</span>
              </Link>
            )}

            {/* Global Actions */}
            <button
              onClick={toggleTheme}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition"
              title="Toggle Dark Mode"
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {/* Shopping Cart (Customer only) */}
            {(!user || user.role === "customer") && (
              <Link
                to="/cart"
                className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white transition"
              >
                <ShoppingBag className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-[10px] font-bold text-white shadow animate-bounce">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {/* User Session */}
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-primary-500 dark:text-slate-300 dark:hover:text-primary-400 transition"
                >
                  <UserIcon className="h-4 w-4 text-slate-400" />
                  <span className="max-w-[100px] truncate">{user.fullName.split(" ")[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded-lg bg-slate-100 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition"
                  title="Sign Out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="rounded-xl bg-zinc-900 text-white px-5 py-2.5 font-bold text-sm hover:bg-zinc-800 transition-all shadow-md shadow-zinc-200 dark:bg-orange-600 dark:hover:bg-orange-500 dark:shadow-none"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Actions Header */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="rounded-lg p-2 text-slate-500 dark:text-slate-400"
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {(!user || user.role === "customer") && (
              <Link to="/cart" className="relative p-2">
                <ShoppingBag className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 dark:border-slate-800 dark:bg-slate-900 shadow-inner animate-in slide-in-from-top-2">
          
          {user && user.role === "customer" && currentAddress && (
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <MapPin className="h-4 w-4 text-primary-500" />
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                {currentAddress.title}: {currentAddress.addressLine}
              </p>
            </div>
          )}

          <div className="space-y-1">
            {(!user || user.role === "customer") && (
              <>
                <Link
                  to="/smart-basket"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg p-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Sparkles className="h-4 w-4 text-primary-500" />
                  <span>Smart Basket</span>
                </Link>
                <Link
                  to="/budget-finder"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg p-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                  <span>Budget Finder</span>
                </Link>
              </>
            )}

            {user && user.role === "restaurant_owner" && (
              <Link
                to="/restaurant-owner"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg p-2 text-sm text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-950/30"
              >
                <TrendingUp className="h-4 w-4" />
                <span>Restaurant Dashboard</span>
              </Link>
            )}

            {user && user.role === "grocery_owner" && (
              <Link
                to="/grocery-owner"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg p-2 text-sm text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-950/30"
              >
                <ClipboardList className="h-4 w-4" />
                <span>Grocery Dashboard</span>
              </Link>
            )}

            {user && user.role === "delivery_partner" && (
              <Link
                to="/delivery-partner"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg p-2 text-sm text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
              >
                <Truck className="h-4 w-4" />
                <span>Rider Dashboard</span>
              </Link>
            )}

            {user && user.role === "admin" && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg p-2 text-sm text-purple-600 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-950/30"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Console</span>
              </Link>
            )}
          </div>

          <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
            {user ? (
              <div className="space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg p-2 text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <UserIcon className="h-4 w-4 text-slate-400" />
                  <span>My Profile ({user.fullName})</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-lg p-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl bg-orange-500 py-2 text-center text-sm font-bold text-white hover:bg-orange-600"
              >
                Sign In
              </Link>
            )}
          </div>

        </div>
      )}
    </nav>
  );
}
