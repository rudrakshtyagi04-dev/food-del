import { create } from "zustand";
import axios from "axios";
import { User, Address } from "../types";

// Configure axios base url and credentials
axios.defaults.baseURL = (import.meta as any).env?.VITE_API_URL || "/api";
axios.defaults.withCredentials = true;

const initialToken = localStorage.getItem("token");
if (initialToken) {
  axios.defaults.headers.common["Authorization"] = `Bearer ${initialToken}`;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  addresses: Address[];
  currentAddress: Address | null;
  theme: "light" | "dark";
  
  initAuth: () => Promise<void>;
  login: (credentials: any) => Promise<{ success: boolean; message: string }>;
  register: (userData: any) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  updateProfile: (profileData: any) => Promise<boolean>;
  loadAddresses: () => Promise<void>;
  addAddress: (addressData: any) => Promise<boolean>;
  deleteAddress: (id: string) => Promise<boolean>;
  setCurrentAddress: (address: Address) => void;
  detectAndSetPresentLocation: () => Promise<{ success: boolean; message: string; address?: Address }>;
  toggleTheme: () => void;
  getGoogleUrl: (role: string) => Promise<{ success: boolean; configured: boolean; url?: string; message?: string }>;
  simulateGoogleLogin: (simulatedData: { email: string; name: string; role: string }) => Promise<{ success: boolean; message: string }>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  loading: true,
  addresses: [],
  currentAddress: null,
  theme: (localStorage.getItem("theme") as "light" | "dark") || "light",

  initAuth: async () => {
    set({ loading: true });
    try {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        axios.defaults.headers.common["Authorization"] = `Bearer ${storedToken}`;
      }
      const response = await axios.get("/auth/me");
      if (response.data.success) {
        set({ user: response.data.data, isAuthenticated: true });
        // Load addresses as well
        await get().loadAddresses();
      } else {
        localStorage.removeItem("token");
        delete axios.defaults.headers.common["Authorization"];
        set({ user: null, isAuthenticated: false });
      }
    } catch (e) {
      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ loading: false });
    }
  },

  login: async (credentials) => {
    try {
      const res = await axios.post("/auth/login", credentials);
      if (res.data.success) {
        const token = res.data.token;
        if (token) {
          localStorage.setItem("token", token);
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }
        set({ user: res.data.data, isAuthenticated: true });
        await get().loadAddresses();
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message || "Failed to log in." };
    } catch (e: any) {
      return {
        success: false,
        message: e.response?.data?.message || "An error occurred during login."
      };
    }
  },

  register: async (userData) => {
    try {
      const res = await axios.post("/auth/register", userData);
      if (res.data.success) {
        const token = res.data.token;
        if (token) {
          localStorage.setItem("token", token);
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }
        set({ user: res.data.data, isAuthenticated: true });
        await get().loadAddresses();
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message || "Registration failed." };
    } catch (e: any) {
      return {
        success: false,
        message: e.response?.data?.message || "An error occurred during registration."
      };
    }
  },

  logout: async () => {
    try {
      await axios.post("/auth/logout");
    } catch (e) {
      console.error("Logout request failed", e);
    } finally {
      localStorage.removeItem("token");
      delete axios.defaults.headers.common["Authorization"];
      set({ user: null, isAuthenticated: false, addresses: [], currentAddress: null });
    }
  },

  updateProfile: async (profileData) => {
    try {
      const res = await axios.put("/auth/profile", profileData);
      if (res.data.success) {
        set({ user: res.data.data });
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  loadAddresses: async () => {
    try {
      const res = await axios.get("/auth/addresses");
      if (res.data.success) {
        set({ addresses: res.data.data });
        // Set default current address if exists
        if (res.data.data.length > 0 && !get().currentAddress) {
          set({ currentAddress: res.data.data[0] });
        }
      }
    } catch (e) {
      console.error("Error loading addresses", e);
    }
  },

  addAddress: async (addressData) => {
    try {
      const res = await axios.post("/auth/address", addressData);
      if (res.data.success) {
        await get().loadAddresses();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  deleteAddress: async (id) => {
    try {
      const res = await axios.delete(`/auth/address/${id}`);
      if (res.data.success) {
        await get().loadAddresses();
        // Clear if current
        if (get().currentAddress?.id === id) {
          set({ currentAddress: null });
        }
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  },

  setCurrentAddress: (address) => {
    set({ currentAddress: address });
  },

  detectAndSetPresentLocation: async () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ success: false, message: "Geolocation is not supported by your browser." });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            // Reverse geocode via OpenStreetMap Nominatim
            const res = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            if (res.data && res.data.display_name) {
              const displayName = res.data.display_name;
              const addressParts = res.data.address || {};
              const city = addressParts.city || addressParts.town || addressParts.village || addressParts.state_district || "Gurugram";
              
              const newAddressData = {
                title: "Present Location",
                addressLine: displayName,
                landmark: addressParts.suburb || addressParts.neighbourhood || "GPS Location",
                city: city,
                lat: latitude,
                lng: longitude
              };

              if (get().isAuthenticated) {
                const saveSuccess = await get().addAddress(newAddressData);
                if (saveSuccess) {
                  const updatedAddresses = get().addresses;
                  const addedAddr = updatedAddresses.find(a => a.title === "Present Location");
                  if (addedAddr) {
                    set({ currentAddress: addedAddr });
                    resolve({ success: true, message: "Present location detected and saved to your profile!", address: addedAddr });
                    return;
                  }
                }
              }

              const localAddr: Address = {
                id: `gps_${Date.now()}`,
                userId: get().user?.id || "guest",
                title: "Present Location",
                addressLine: displayName,
                landmark: addressParts.suburb || "GPS Location",
                city: city,
                lat: latitude,
                lng: longitude
              };

              set({ currentAddress: localAddr });
              resolve({ success: true, message: "Present location detected!", address: localAddr });
            } else {
              throw new Error("Unable to resolve location to address.");
            }
          } catch (err) {
            // Fallback human readable address
            const fallbackAddr: Address = {
              id: `gps_${Date.now()}`,
              userId: get().user?.id || "guest",
              title: "Present Location",
              addressLine: `GPS (Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)})`,
              landmark: "Detected Location",
              city: "Gurugram",
              lat: latitude,
              lng: longitude
            };
            set({ currentAddress: fallbackAddr });
            resolve({ success: true, message: "Location coordinates fetched successfully!", address: fallbackAddr });
          }
        },
        (error) => {
          let msg = "Failed to fetch GPS coordinates.";
          if (error.code === error.PERMISSION_DENIED) {
            msg = "Location permission was denied. Please allow location access in your browser settings.";
          }
          resolve({ success: false, message: msg });
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  },

  toggleTheme: () => {
    const nextTheme = get().theme === "light" ? "dark" : "light";
    set({ theme: nextTheme });
    localStorage.setItem("theme", nextTheme);
    const rootClass = document.documentElement.classList;
    if (nextTheme === "dark") {
      rootClass.add("dark");
    } else {
      rootClass.remove("dark");
    }
  },

  getGoogleUrl: async (role) => {
    try {
      const res = await axios.get(`/auth/google/url?role=${role}`);
      return res.data;
    } catch (e: any) {
      return { success: false, configured: false, message: e.message || "Failed to fetch Google auth URL." };
    }
  },

  simulateGoogleLogin: async (simulatedData) => {
    try {
      const res = await axios.post("/auth/google/simulate", simulatedData);
      if (res.data.success) {
        const token = res.data.token;
        if (token) {
          localStorage.setItem("token", token);
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }
        set({ user: res.data.data, isAuthenticated: true });
        await get().loadAddresses();
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message || "Simulation login failed." };
    } catch (e: any) {
      return {
        success: false,
        message: e.response?.data?.message || "An error occurred during simulation login."
      };
    }
  }
}));
