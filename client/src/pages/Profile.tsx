import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { User as UserIcon, Phone, Mail, Settings, MapPin, Trash2, Heart, ShieldCheck, AlertCircle, Navigation } from "lucide-react";

export default function Profile() {
  const { user, addresses, addAddress, deleteAddress, updateProfile } = useAuthStore();

  // Profile forms
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [mobile, setMobile] = useState(user?.mobile || "");
  const [vegPref, setVegPref] = useState(user?.preferences?.vegetarian || false);
  const [veganPref, setVeganPref] = useState(user?.preferences?.vegan || false);
  const [dietary, setDietary] = useState(user?.preferences?.dietary || "");
  
  const [profileSuccess, setProfileSuccess] = useState("");

  // Address form
  const [title, setTitle] = useState<"Home" | "Work" | "Other">("Home");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [landmark, setLandmark] = useState("");
  const [addressSuccess, setAddressSuccess] = useState("");
  const [lat, setLat] = useState<number | "">("");
  const [lng, setLng] = useState<number | "">("");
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
        setLat(latitude);
        setLng(longitude);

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
            
            setAddressLine(display_name);
            setCity(detectedCity);
          } else {
            setAddressLine(`Coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
            setCity("Unknown City");
          }
        } catch (err) {
          console.error("OSM Geocoding failed:", err);
          setAddressLine(`Coordinates: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          setCity("Unknown City");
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

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess("");
    const success = await updateProfile({
      fullName,
      mobile,
      preferences: {
        vegetarian: vegPref,
        vegan: veganPref,
        dietary
      }
    });
    if (success) {
      setProfileSuccess("Personal profile updated successfully!");
      setTimeout(() => setProfileSuccess(""), 3000);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddressSuccess("");
    if (!addressLine || !city) return;

    const success = await addAddress({
      title,
      addressLine,
      city,
      landmark,
      lat: lat !== "" ? lat : undefined,
      lng: lng !== "" ? lng : undefined
    });

    if (success) {
      setAddressSuccess("New delivery coordinates saved!");
      setAddressLine("");
      setCity("");
      setLandmark("");
      setLat("");
      setLng("");
      setTimeout(() => setAddressSuccess(""), 3000);
    }
  };

  if (!user) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-500">Please sign in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      
      <div className="flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
        <Settings className="h-5 w-5 text-orange-500" />
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          My Account Settings
        </h1>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
        
        {/* Profile and preferences (Left 2/3) */}
        <div className="md:col-span-2 space-y-6">
          
          {/* User Details */}
          <form onSubmit={handleUpdateProfile} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Personal Credentials
            </h3>

            {profileSuccess && (
              <p className="rounded-xl bg-emerald-50 p-2.5 text-xs text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                {profileSuccess}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              
              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Email Address (Read Only)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={user.email}
                    disabled
                    className="w-full rounded-xl border border-slate-100 bg-slate-50 p-2.5 pl-9 outline-none text-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Account System Role</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={user.role.toUpperCase().replace("_", " ")}
                    disabled
                    className="w-full rounded-xl border border-slate-100 bg-slate-50 p-2.5 pl-9 outline-none text-slate-400 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 pl-9 outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Mobile Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 pl-9 outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900"
                    required
                  />
                </div>
              </div>

            </div>

            {/* Culinary Preferences (Customers only) */}
            {user.role === "customer" && (
              <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-3">
                <h4 className="font-display text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-orange-500" /> Dietary Culinary Preferences
                </h4>
                
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <label className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-3 bg-slate-50/50 dark:border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={vegPref}
                      onChange={(e) => setVegPref(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <p className="font-bold">Pure Vegetarian</p>
                      <p className="text-[10px] text-slate-400">Strict veg-only items</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 rounded-xl border border-slate-100 p-3 bg-slate-50/50 dark:border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={veganPref}
                      onChange={(e) => setVeganPref(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                    />
                    <div>
                      <p className="font-bold">Vegan Choices</p>
                      <p className="text-[10px] text-slate-400">Plant-based foods</p>
                    </div>
                  </label>
                </div>

                <div className="space-y-1 text-xs">
                  <label className="font-semibold text-slate-700">Specific Allergies / Restrictions (e.g. Gluten-Free):</label>
                  <input
                    type="text"
                    placeholder="None"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-orange-500 py-3 text-xs font-bold text-white shadow hover:bg-orange-600 transition"
            >
              Update Settings Profile
            </button>
          </form>

          {/* List Addresses */}
          <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              My Saved Locations
            </h3>

            <div className="space-y-3">
              {addresses.length === 0 ? (
                <p className="text-center py-6 text-xs text-slate-400">No saved addresses configured yet.</p>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex justify-between items-start rounded-2xl border border-slate-100 p-3 bg-slate-50/20 dark:border-slate-800"
                  >
                    <div className="flex gap-2.5 text-xs min-w-0">
                      <MapPin className="h-4.5 w-4.5 text-orange-500 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-bold">{addr.title}</p>
                        <p className="text-slate-500 line-clamp-1 mt-0.5">{addr.addressLine}</p>
                        <p className="text-[10px] text-slate-400">{addr.city}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteAddress(addr.id)}
                      className="text-slate-400 hover:text-red-500 p-1 shrink-0 transition"
                      title="Delete Address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Create Address (Right 1/3) */}
        <div className="space-y-6">
          <form onSubmit={handleAddAddress} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Save New Address
            </h3>

            {addressSuccess && (
              <p className="rounded-xl bg-emerald-50 p-2.5 text-xs text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                {addressSuccess}
              </p>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300">Category Tag:</label>
                <div className="grid grid-cols-3 gap-1.5 mt-1">
                  {(["Home", "Work", "Other"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTitle(t)}
                      className={`py-1.5 rounded-lg border text-center font-semibold transition ${
                        title === t ? "border-orange-500 bg-orange-500/10 text-orange-600" : "border-slate-200"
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
                          setAddressLine(preset.desc);
                          setCity(preset.city);
                          setLat(preset.lat);
                          setLng(preset.lng);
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
                <label className="font-semibold text-slate-700 dark:text-slate-300">Address Line:</label>
                <input
                  type="text"
                  placeholder="Apartment No, Sector Campus, Landmark"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">Nearby Landmark:</label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none dark:border-slate-800 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">City / Region:</label>
                <input
                  type="text"
                  placeholder="e.g. Gurugram"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Latitude (GPS):</label>
                  <input
                    type="text"
                    placeholder="e.g. 28.5457"
                    value={lat}
                    onChange={(e) => setLat(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Longitude (GPS):</label>
                  <input
                    type="text"
                    placeholder="e.g. 77.1928"
                    value={lng}
                    onChange={(e) => setLng(e.target.value === "" ? "" : Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 p-2.5 outline-none focus:border-orange-500 dark:border-slate-800 dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-orange-500 py-2.5 text-xs font-bold text-white shadow hover:bg-orange-600 transition"
            >
              Add Coordinates Address
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
