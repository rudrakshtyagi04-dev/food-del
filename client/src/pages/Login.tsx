import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { Sparkles, Utensils, ShoppingCart, Truck, Shield, Mail, Lock, Phone, User as UserIcon } from "lucide-react";

export default function Login() {
  const { login, register, loading, getGoogleUrl, simulateGoogleLogin, initAuth } = useAuthStore();
  const navigate = useNavigate();

  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Common fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "restaurant_owner" | "grocery_owner" | "delivery_partner" | "admin">("customer");

  // Simulated Google Auth Modal
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simulatedEmail, setSimulatedEmail] = useState("");
  const [simulatedName, setSimulatedName] = useState("");

  // Safety switch to prevent admin role in Register mode
  useEffect(() => {
    if (isSignUp && role === "admin") {
      setRole("customer");
    }
  }, [isSignUp, role]);

  // Google OAuth message listener
  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return;
      }
      
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const token = event.data?.token;
        if (token) {
          localStorage.setItem("token", token);
        }
        setSuccess("Successfully connected with Google Identity Services!");
        await initAuth();
        setTimeout(() => {
          const freshUser = useAuthStore.getState().user;
          if (freshUser) {
            redirectUser(freshUser.role);
          } else {
            navigate("/");
          }
        }, 1500);
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, []);

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    try {
      const res = await getGoogleUrl(role);
      if (res.success && res.configured && res.url) {
        // Centered Google login popup window
        const width = 600;
        const height = 700;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;
        const authWindow = window.open(
          res.url,
          'google_oauth_popup',
          `width=${width},height=${height},top=${top},left=${left},scrollbars=yes,resizable=yes`
        );
        if (!authWindow) {
          setError("Google Sign-In popup was blocked by your browser. Please allow popups to continue.");
        }
      } else {
        // Fallback to high-fidelity simulated popup
        setIsSimulateModalOpen(true);
      }
    } catch (err: any) {
      setError(err.message || "Failed to initiate Google sign-in.");
    }
  };

  const handleSimulatedSubmit = async (e?: React.FormEvent, emailValue?: string, nameValue?: string) => {
    if (e) e.preventDefault();
    setError("");
    setSuccess("");

    const finalEmail = emailValue || simulatedEmail || "tyagirudraksh65@gmail.com";
    const finalName = nameValue || simulatedName || "Rudraksh Tyagi";

    if (!finalEmail) {
      setError("Please select or enter an email address.");
      return;
    }

    try {
      const res = await simulateGoogleLogin({
        email: finalEmail,
        name: finalName,
        role: role
      });

      if (res.success) {
        setSuccess(`Welcome to AHAAR! Logged in as ${finalName}.`);
        setIsSimulateModalOpen(false);
        setTimeout(() => {
          const freshUser = useAuthStore.getState().user;
          if (freshUser) {
            redirectUser(freshUser.role);
          } else {
            navigate("/");
          }
        }, 1500);
      } else {
        setError(res.message);
        setIsSimulateModalOpen(false);
      }
    } catch (err: any) {
      setError(err.message || "Simulated Google Login failed.");
      setIsSimulateModalOpen(false);
    }
  };

  // Onboarding fields for Restaurant Owner
  const [restaurantName, setRestaurantName] = useState("");
  const [cuisineTypes, setCuisineTypes] = useState("");
  const [restaurantAddress, setRestaurantAddress] = useState("");
  const [fssai, setFssai] = useState("");

  // Onboarding fields for Grocery Store Owner
  const [storeName, setStoreName] = useState("");
  const [storeAddress, setStoreAddress] = useState("");

  // Onboarding fields for Delivery Partner
  const [vehicleType, setVehicleType] = useState("Bike");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Please fill in all mandatory fields.");
      return;
    }

    if (isSignUp) {
      if (!fullName || !mobile) {
        setError("Name and mobile number are required for registration.");
        return;
      }

      // Gather role-specific onboarding payload
      let onboardingData: any = {};
      if (role === "restaurant_owner") {
        if (!restaurantName || !fssai) {
          setError("Restaurant name and FSSAI license number are required.");
          return;
        }
        onboardingData = {
          restaurantName,
          cuisineTypes,
          address: restaurantAddress,
          fssai
        };
      } else if (role === "grocery_owner") {
        if (!storeName) {
          setError("Grocery store name is required.");
          return;
        }
        onboardingData = {
          storeName,
          address: storeAddress
        };
      } else if (role === "delivery_partner") {
        onboardingData = {
          vehicleType
        };
      }

      const res = await register({
        fullName,
        email,
        mobile,
        password,
        role,
        onboardingData
      });

      if (res.success) {
        setSuccess("Account registered! Opening dashboard...");
        setTimeout(() => {
          redirectUser(role);
        }, 1500);
      } else {
        setError(res.message);
      }
    } else {
      const res = await login({ email, password, role });
      if (res.success) {
        setSuccess("Welcome back to AHAAR!");
        // Retrieve logged-in user role
        setTimeout(() => {
          const freshUser = useAuthStore.getState().user;
          if (freshUser) {
            redirectUser(freshUser.role);
          } else {
            navigate("/");
          }
        }, 1000);
      } else {
        setError(res.message);
      }
    }
  };

  const redirectUser = (userRole: string) => {
    if (userRole === "restaurant_owner") {
      navigate("/restaurant-owner");
    } else if (userRole === "grocery_owner") {
      navigate("/grocery-owner");
    } else if (userRole === "delivery_partner") {
      navigate("/delivery-partner");
    } else if (userRole === "admin") {
      navigate("/admin");
    } else {
      navigate("/");
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-stretch">
      
      {/* Visual Banner Pane */}
      <div className="relative hidden w-1/2 flex-col justify-between bg-zinc-900 p-12 text-white lg:flex">
        <div className="absolute inset-0 bg-[radial-gradient(#ea580c_1px,transparent_1px)] [background-size:24px_24px] opacity-10"></div>
        
        <div className="relative z-10 flex items-center group cursor-pointer">
          <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center text-white font-black text-xl mr-2.5 rotate-3 group-hover:rotate-0 transition-transform">
            A
          </div>
          <div className="text-2xl font-black tracking-tighter flex flex-col leading-none">
            <span className="text-orange-600 dark:text-orange-500">AHAAR</span>
            <span className="text-[9px] uppercase tracking-[0.2em] font-medium text-stone-400">Hyperlocal. Daily.</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <h1 className="font-display text-4xl font-black leading-tight tracking-tight text-white">
            Craving traditional flavors? <br />Or running low on staples?
          </h1>
          <p className="max-w-md text-stone-300 text-sm font-medium">
            Experience our dynamic hyperlocal split ecosystem. Hot multi-cuisine delivery paired with lightning-fast groceries, right to your hostel door or apartment.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4 text-xs">
            <div className="flex items-center gap-2 rounded-2xl bg-zinc-800/80 border border-stone-800 p-4">
              <Utensils className="h-4 w-4 text-orange-500" />
              <div>
                <p className="font-bold">30 Min Delivery</p>
                <p className="text-[10px] text-stone-400">Gourmet hot meals</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-zinc-800/80 border border-stone-800 p-4">
              <ShoppingCart className="h-4 w-4 text-emerald-500" />
              <div>
                <p className="font-bold">15 Min Delivery</p>
                <p className="text-[10px] text-stone-400">Fresh staples & daily items</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-orange-200">
          © 2026 AHAAR Inc. Secure and optimized for Indian locales.
        </div>
      </div>

      {/* Form Action Pane */}
      <div className="flex w-full items-center justify-center p-8 lg:w-1/2 dark:bg-slate-950">
        <div className="w-full max-w-md space-y-6">
          
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isSignUp ? "Join the Ecosystem" : "Welcome Back"}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {isSignUp ? "Create your unified account to get started" : "Access your customized dashboard panel"}
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-600 dark:bg-red-950/20 dark:text-red-400 border border-red-100 dark:border-red-900/30">
              {error}
            </div>
          )}

          {success && (
            <div className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Unified Role Selector / Finder */}
            <div className="space-y-2 pb-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold tracking-wider text-slate-700 dark:text-slate-300 uppercase">
                  {isSignUp ? "Registering As:" : "Identify Your Role / Portal:"}
                </label>
                <span className="text-[10px] bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Required
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {[
                  { id: "customer", label: "Customer", icon: UserIcon, desc: "Order meals & groceries" },
                  { id: "delivery_partner", label: "Delivery Rider", icon: Truck, desc: "Deliver orders & earn" },
                  { id: "restaurant_owner", label: "Restaurant", icon: Utensils, desc: "Manage food business" },
                  { id: "grocery_owner", label: "Grocery Store", icon: ShoppingCart, desc: "Manage fresh grocery" },
                  { id: "admin", label: "Super Admin", icon: Shield, desc: "Ecosystem operations" },
                ]
                  .filter((r) => !isSignUp || r.id !== "admin")
                  .map((r) => {
                    const Icon = r.icon;
                    const isSelected = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id as any)}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition-all duration-300 group cursor-pointer ${
                          isSelected
                            ? "border-orange-500 bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                            : "border-slate-200 bg-white text-slate-700 hover:border-orange-200 hover:bg-orange-50/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-orange-900/40 dark:hover:bg-orange-950/10"
                        }`}
                      >
                        <div className={`p-1.5 rounded-xl mb-1.5 transition ${
                          isSelected 
                            ? "bg-white/20 text-white" 
                            : "bg-slate-50 text-slate-500 group-hover:bg-orange-50 group-hover:text-orange-500 dark:bg-slate-800 dark:text-slate-400 dark:group-hover:bg-orange-950/50 dark:group-hover:text-orange-400"
                        }`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-bold leading-none tracking-tight">{r.label}</span>
                        <span className={`text-[9px] mt-1 leading-tight transition ${
                          isSelected ? "text-orange-100" : "text-slate-400 dark:text-slate-500"
                        }`}>
                          {r.desc}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {isSignUp && (
              <>
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:focus:border-orange-500 transition"
                      required
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Mobile Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      placeholder="Enter 10-digit mobile"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:focus:border-orange-500 transition"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email Address */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:focus:border-orange-500 transition"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password</label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => alert("Forgot password instructions sent to your email (simulation).")}
                    className="text-[11px] font-semibold text-orange-500 hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-orange-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:focus:border-orange-500 transition"
                  required
                />
              </div>
            </div>

            {/* Onboarding Extensions when signing up as a store or driver */}
            {isSignUp && (role === "restaurant_owner" || role === "grocery_owner" || role === "delivery_partner") && (
              <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
                {role === "restaurant_owner" && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-orange-500">Restaurant Details</p>
                    <input
                      type="text"
                      placeholder="Restaurant Name (e.g., Punjabi Rasoi)"
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Cuisine specialities (e.g., North Indian, Biryani)"
                      value={cuisineTypes}
                      onChange={(e) => setCuisineTypes(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800"
                    />
                    <input
                      type="text"
                      placeholder="14-Digit FSSAI Registration Number"
                      value={fssai}
                      onChange={(e) => setFssai(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800"
                      maxLength={14}
                      required
                    />
                    <input
                      type="text"
                      placeholder="Store Address Location"
                      value={restaurantAddress}
                      onChange={(e) => setRestaurantAddress(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                )}

                {role === "grocery_owner" && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-orange-500">Grocery Store Details</p>
                    <input
                      type="text"
                      placeholder="Store Name (e.g., Balaji Mart)"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Store Location Address"
                      value={storeAddress}
                      onChange={(e) => setStoreAddress(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                )}

                {role === "delivery_partner" && (
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-orange-500">Vehicle Type</p>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    >
                      <option value="Bike">Motorcycle / Scooter</option>
                      <option value="Bicycle">Bicycle (Eco Friendly)</option>
                      <option value="EV Scooter">Electric Vehicle Scooter</option>
                    </select>
                  </div>
                )}
              </div>
            )}

             <button
              type="submit"
              className="mt-2 w-full rounded-xl bg-zinc-900 text-white py-3 text-sm font-bold hover:bg-zinc-800 transition-all shadow-md shadow-zinc-200 dark:bg-orange-600 dark:hover:bg-orange-500 dark:shadow-none"
            >
              {isSignUp ? "Create Secure Account" : "Access Account"}
            </button>

          </form>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-stone-200 dark:border-stone-850"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-stone-400">OR</span>
            <div className="flex-grow border-t border-stone-200 dark:border-stone-850"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-850/50 cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
              <g transform="matrix(1, 0, 0, 1, 0, 0)">
                <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48c0,-0.32 -0.03,-0.64 -0.09,-0.9z" fill="#4285F4" />
                <path d="M12,20.7c2.43,0 4.47,-0.8 5.96,-2.2l-3.3,-2.58c-0.91,0.61 -2.08,0.98 -3.3,0.98c-2.34,0 -4.33,-1.58 -5.04,-3.7H3.4v2.66c1.49,2.96 4.54,4.84 8.6,4.84z" fill="#34A853" />
                <path d="M6.96,13.2a5.44,5.44 0 0 1 0,-3.4V7.14H3.4a8.98,8.98 0 0 0 0,7.72l3.56,-2.66z" fill="#FBBC05" />
                <path d="M12,6.9c1.32,0 2.51,0.45 3.44,1.35l2.58,-2.58C16.46,4.25 14.42,3.3 12,3.3C7.94,3.3 4.89,5.18 3.4,8.14l3.56,2.66c0.71,-2.12 2.7,-3.7 5.04,-3.7z" fill="#EA4335" />
              </g>
            </svg>
            Sign in with Google
          </button>

          <div className="text-center">
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
              }}
              className="text-xs font-bold text-orange-600 hover:text-orange-500 transition-colors"
            >
              {isSignUp ? "Already registered? Sign In instead" : "New to AHAAR? Register a new account"}
            </button>
          </div>

        </div>
      </div>

      {isSimulateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 animate-scale-up">
            
            {/* Header */}
            <div className="bg-orange-500 p-6 text-white text-center relative">
              <button 
                onClick={() => setIsSimulateModalOpen(false)}
                className="absolute right-4 top-4 rounded-full p-1 hover:bg-white/10 transition cursor-pointer"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              <div className="flex justify-center mb-2">
                <div className="bg-white p-2 rounded-2xl shadow-inner">
                  <svg className="h-6 w-6" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
                    <g transform="matrix(1, 0, 0, 1, 0, 0)">
                      <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.48c0,-0.32 -0.03,-0.64 -0.09,-0.9z" fill="#4285F4" />
                      <path d="M12,20.7c2.43,0 4.47,-0.8 5.96,-2.2l-3.3,-2.58c-0.91,0.61 -2.08,0.98 -3.3,0.98c-2.34,0 -4.33,-1.58 -5.04,-3.7H3.4v2.66c1.49,2.96 4.54,4.84 8.6,4.84z" fill="#34A853" />
                      <path d="M6.96,13.2a5.44,5.44 0 0 1 0,-3.4V7.14H3.4a8.98,8.98 0 0 0 0,7.72l3.56,-2.66z" fill="#FBBC05" />
                      <path d="M12,6.9c1.32,0 2.51,0.45 3.44,1.35l2.58,-2.58C16.46,4.25 14.42,3.3 12,3.3C7.94,3.3 4.89,5.18 3.4,8.14l3.56,2.66c0.71,-2.12 2.7,-3.7 5.04,-3.7z" fill="#EA4335" />
                    </g>
                  </svg>
                </div>
              </div>
              <h3 className="text-lg font-bold">Google Identity Services</h3>
              <p className="text-xs text-orange-100 mt-1">High-fidelity Google Sandbox Preview</p>
            </div>

            {/* Guide Info */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/20">
              <div className="flex gap-2">
                <Shield className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                  Google Client keys are not yet configured in your <span className="font-semibold text-slate-700 dark:text-slate-300">Environment Settings</span>. To ensure your testing is fully interactive, you can choose any Google identity below to instantly sign up or sign in as a <span className="font-bold text-orange-600 dark:text-orange-400 capitalize">{role.replace("_", " ")}</span>!
                </p>
              </div>
            </div>

            {/* List of Simulated Google Accounts */}
            <div className="p-6 space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Choose a recommended account:</p>
              
              <div className="space-y-2">
                {/* 1. Rudraksh Tyagi (Primary user) */}
                <button
                  type="button"
                  onClick={() => handleSimulatedSubmit(undefined, "tyagirudraksh65@gmail.com", "Rudraksh Tyagi")}
                  className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-100 hover:border-orange-500 bg-slate-50/50 hover:bg-orange-50/10 dark:border-slate-800 dark:bg-slate-950/20 dark:hover:border-orange-500 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-orange-100 text-orange-600 font-bold flex items-center justify-center text-sm dark:bg-orange-950 dark:text-orange-400">
                      RT
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Rudraksh Tyagi (You)</p>
                      <p className="text-[10px] text-slate-400">tyagirudraksh65@gmail.com</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full group-hover:bg-orange-500 group-hover:text-white transition">
                    Use
                  </span>
                </button>

                {/* 2. Generic Portal Demo */}
                <button
                  type="button"
                  onClick={() => handleSimulatedSubmit(undefined, `demo.${role}@gmail.com`, `AHAAR ${role.replace("_", " ").toUpperCase()}`)}
                  className="w-full flex items-center justify-between p-3 rounded-2xl border border-slate-100 hover:border-orange-500 bg-slate-50/50 hover:bg-orange-50/10 dark:border-slate-800 dark:bg-slate-950/20 dark:hover:border-orange-500 transition-all text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-600 font-bold flex items-center justify-center text-sm dark:bg-blue-950 dark:text-blue-400">
                      {role.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Demo {role.replace("_", " ")}</p>
                      <p className="text-[10px] text-slate-400">demo.{role}@gmail.com</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full group-hover:bg-orange-500 group-hover:text-white transition">
                    Use
                  </span>
                </button>
              </div>

              {/* Or enter any custom email */}
              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
                <span className="flex-shrink mx-3 text-[9px] font-bold text-slate-400 uppercase">Or Custom Testing Identity</span>
                <div className="flex-grow border-t border-slate-100 dark:border-slate-800"></div>
              </div>

              <form onSubmit={(e) => handleSimulatedSubmit(e)} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Simulated Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Jane Doe"
                      value={simulatedName}
                      onChange={(e) => setSimulatedName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Simulated Email</label>
                    <input
                      type="email"
                      placeholder="e.g. test@gmail.com"
                      value={simulatedEmail}
                      onChange={(e) => setSimulatedEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!simulatedEmail}
                  className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white py-2.5 text-xs font-bold transition dark:bg-orange-600 dark:hover:bg-orange-500 cursor-pointer"
                >
                  Connect Custom Identity
                </button>
              </form>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
