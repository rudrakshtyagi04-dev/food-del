import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import {
  initialRestaurants,
  initialMenuItems,
  initialGroceryStores,
  initialGroceryProducts,
  initialCoupons
} from "./seedData";

// Define DB directory and path
const DB_DIR = path.join(process.cwd(), "server", "data");
const DB_PATH = path.join(DB_DIR, "db.json");

// Ensure DB directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// In-Memory Database Structure
interface IDatabaseState {
  users: any[];
  addresses: any[];
  restaurants: any[];
  menuItems: any[];
  groceryStores: any[];
  products: any[];
  orders: any[];
  coupons: any[];
  reviews: any[];
  favorites: any[];
  notifications: any[];
}

let dbState: IDatabaseState = {
  users: [],
  addresses: [],
  restaurants: [],
  menuItems: [],
  groceryStores: [],
  products: [],
  orders: [],
  coupons: [],
  reviews: [],
  favorites: [],
  notifications: []
};

// Load existing DB or seed it
export function initDb() {
  if (fs.existsSync(DB_PATH)) {
    try {
      const data = fs.readFileSync(DB_PATH, "utf-8");
      dbState = JSON.parse(data);
      // Backwards compatibility or schema updates
      if (!dbState.users) dbState.users = [];
      if (!dbState.addresses) dbState.addresses = [];
      if (!dbState.restaurants || dbState.restaurants.length === 0) dbState.restaurants = initialRestaurants;
      if (!dbState.menuItems || dbState.menuItems.length === 0) dbState.menuItems = initialMenuItems;
      if (!dbState.groceryStores || dbState.groceryStores.length === 0) dbState.groceryStores = initialGroceryStores;
      if (!dbState.products || dbState.products.length === 0) dbState.products = initialGroceryProducts;
      if (!dbState.orders) dbState.orders = [];
      if (!dbState.coupons || dbState.coupons.length === 0) dbState.coupons = initialCoupons;
      if (!dbState.reviews) dbState.reviews = [];
      if (!dbState.favorites) dbState.favorites = [];
      if (!dbState.notifications) dbState.notifications = [];
      saveDb();
    } catch (e) {
      console.error("Error reading JSON database, reseeding...", e);
      seedFresh();
    }
  } else {
    seedFresh();
  }

  // Connect to MongoDB if MONGODB_URI is provided (async, non-blocking)
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri) {
    console.log("Connecting to MongoDB...");
    mongoose
      .connect(mongoUri)
      .then(() => {
        console.log("MongoDB Connected Successfully");
      })
      .catch((err) => {
        console.error("MongoDB Connection Failed, using local file DB fallback:", err.message);
      });
  } else {
    console.log("No MONGODB_URI found, utilizing premium JSON-file database engine.");
  }
}

function seedFresh() {
  dbState = {
    users: [
      // Fictional default demo accounts
      {
        id: "usr_admin",
        fullName: "AHAAR Super Admin",
        email: "admin@ahaar.com",
        mobile: "9999999999",
        password: "$2a$10$U6B/oZp/GInS.gNOf7Wz2.T.O830vGZ76g2hTz7.tWz6gImsSgXg2", // "admin123"
        role: "admin",
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: "usr_rest",
        fullName: "Sanjeev Kapoor",
        email: "chef@royalbiryani.com",
        mobile: "9876543210",
        password: "$2a$10$U6B/oZp/GInS.gNOf7Wz2.T.O830vGZ76g2hTz7.tWz6gImsSgXg2", // "admin123"
        role: "restaurant_owner",
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: "usr_grocery",
        fullName: "Kishore Biyani",
        email: "kishore@freshmart.com",
        mobile: "9123456789",
        password: "$2a$10$U6B/oZp/GInS.gNOf7Wz2.T.O830vGZ76g2hTz7.tWz6gImsSgXg2", // "admin123"
        role: "grocery_owner",
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: "usr_delivery",
        fullName: "Raju Delivery Rider",
        email: "raju@ahaardelivery.com",
        mobile: "9000000001",
        password: "$2a$10$U6B/oZp/GInS.gNOf7Wz2.T.O830vGZ76g2hTz7.tWz6gImsSgXg2", // "admin123"
        role: "delivery_partner",
        active: true,
        createdAt: new Date().toISOString()
      },
      {
        id: "usr_customer",
        fullName: "Rahul Kumar",
        email: "customer@ahaar.com",
        mobile: "9888888888",
        password: "$2a$10$U6B/oZp/GInS.gNOf7Wz2.T.O830vGZ76g2hTz7.tWz6gImsSgXg2", // "admin123"
        role: "customer",
        active: true,
        createdAt: new Date().toISOString()
      }
    ],
    addresses: [
      {
        id: "addr_1",
        userId: "usr_customer",
        title: "Home",
        addressLine: "Apt 402, Signature Towers, Sector 15",
        landmark: "Near HUDA Metro Station",
        city: "Gurugram",
        lat: 28.4595,
        lng: 77.0266
      }
    ],
    restaurants: initialRestaurants.map((r, idx) => {
      // Map Sanjeev Kapoor as the owner of restaurant 1
      if (idx === 0) {
        return { ...r, ownerId: "usr_rest", isOpen: true };
      }
      return { ...r, isOpen: true };
    }),
    menuItems: initialMenuItems,
    groceryStores: initialGroceryStores.map((s, idx) => {
      // Map Kishore Biyani as owner of grocery store 1
      if (idx === 0) {
        return { ...s, ownerId: "usr_grocery", isOpen: true };
      }
      return { ...s, isOpen: true };
    }),
    products: initialGroceryProducts,
    orders: [],
    coupons: initialCoupons,
    reviews: [
      { id: "rev_1", userId: "usr_customer", userName: "Rahul Kumar", sellerId: "rest_1", rating: 5, comment: "Hands down the best biryani in town! Highly recommend the chicken dum biryani.", createdAt: new Date().toISOString() }
    ],
    favorites: [],
    notifications: []
  };
  saveDb();
}

function saveDb() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(dbState, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing JSON database:", e);
  }
}

// Helper methods for collections (acting as a Mock ORM)
export const db = {
  users: {
    find: async (query: any = {}) => {
      return dbState.users.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findOne: async (query: any) => {
      return dbState.users.find((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findById: async (id: string) => {
      return dbState.users.find((item) => item.id === id);
    },
    create: async (data: any) => {
      const newUser = { id: `usr_${Date.now()}`, active: true, createdAt: new Date().toISOString(), ...data };
      dbState.users.push(newUser);
      saveDb();
      return newUser;
    },
    findByIdAndUpdate: async (id: string, update: any) => {
      const index = dbState.users.findIndex((item) => item.id === id);
      if (index !== -1) {
        dbState.users[index] = { ...dbState.users[index], ...update, updatedAt: new Date().toISOString() };
        saveDb();
        return dbState.users[index];
      }
      return null;
    }
  },

  addresses: {
    find: async (query: any) => {
      return dbState.addresses.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    create: async (data: any) => {
      const newAddress = { id: `addr_${Date.now()}`, ...data };
      dbState.addresses.push(newAddress);
      saveDb();
      return newAddress;
    },
    findByIdAndDelete: async (id: string) => {
      const index = dbState.addresses.findIndex((item) => item.id === id);
      if (index !== -1) {
        const deleted = dbState.addresses[index];
        dbState.addresses.splice(index, 1);
        saveDb();
        return deleted;
      }
      return null;
    }
  },

  restaurants: {
    find: async (query: any = {}) => {
      return dbState.restaurants.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findOne: async (query: any) => {
      return dbState.restaurants.find((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findById: async (id: string) => {
      return dbState.restaurants.find((item) => item.id === id);
    },
    create: async (data: any) => {
      const newRest = {
        id: `rest_${Date.now()}`,
        rating: 4.5,
        isOpen: true,
        featured: false,
        deliveryTime: "30-40 mins",
        deliveryFee: 29,
        distance: parseFloat((Math.random() * 5 + 1).toFixed(1)),
        ...data
      };
      dbState.restaurants.push(newRest);
      saveDb();
      return newRest;
    },
    findByIdAndUpdate: async (id: string, update: any) => {
      const index = dbState.restaurants.findIndex((item) => item.id === id);
      if (index !== -1) {
        dbState.restaurants[index] = { ...dbState.restaurants[index], ...update };
        saveDb();
        return dbState.restaurants[index];
      }
      return null;
    }
  },

  menuItems: {
    find: async (query: any = {}) => {
      return dbState.menuItems.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findById: async (id: string) => {
      return dbState.menuItems.find((item) => item.id === id);
    },
    create: async (data: any) => {
      const newItem = { id: `menu_${Date.now()}`, rating: 5.0, ...data };
      dbState.menuItems.push(newItem);
      saveDb();
      return newItem;
    },
    findByIdAndUpdate: async (id: string, update: any) => {
      const index = dbState.menuItems.findIndex((item) => item.id === id);
      if (index !== -1) {
        dbState.menuItems[index] = { ...dbState.menuItems[index], ...update };
        saveDb();
        return dbState.menuItems[index];
      }
      return null;
    },
    findByIdAndDelete: async (id: string) => {
      const index = dbState.menuItems.findIndex((item) => item.id === id);
      if (index !== -1) {
        const deleted = dbState.menuItems[index];
        dbState.menuItems.splice(index, 1);
        saveDb();
        return deleted;
      }
      return null;
    }
  },

  groceryStores: {
    find: async (query: any = {}) => {
      return dbState.groceryStores.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findOne: async (query: any) => {
      return dbState.groceryStores.find((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findById: async (id: string) => {
      return dbState.groceryStores.find((item) => item.id === id);
    },
    create: async (data: any) => {
      const newStore = {
        id: `store_${Date.now()}`,
        rating: 4.5,
        isOpen: true,
        featured: false,
        deliveryTime: "15-25 mins",
        deliveryFee: 19,
        distance: parseFloat((Math.random() * 5 + 1).toFixed(1)),
        ...data
      };
      dbState.groceryStores.push(newStore);
      saveDb();
      return newStore;
    },
    findByIdAndUpdate: async (id: string, update: any) => {
      const index = dbState.groceryStores.findIndex((item) => item.id === id);
      if (index !== -1) {
        dbState.groceryStores[index] = { ...dbState.groceryStores[index], ...update };
        saveDb();
        return dbState.groceryStores[index];
      }
      return null;
    }
  },

  products: {
    find: async (query: any = {}) => {
      return dbState.products.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findById: async (id: string) => {
      return dbState.products.find((item) => item.id === id);
    },
    create: async (data: any) => {
      const newProd = { id: `gprod_${Date.now()}`, stock: 100, ...data };
      dbState.products.push(newProd);
      saveDb();
      return newProd;
    },
    findByIdAndUpdate: async (id: string, update: any) => {
      const index = dbState.products.findIndex((item) => item.id === id);
      if (index !== -1) {
        dbState.products[index] = { ...dbState.products[index], ...update };
        saveDb();
        return dbState.products[index];
      }
      return null;
    },
    findByIdAndDelete: async (id: string) => {
      const index = dbState.products.findIndex((item) => item.id === id);
      if (index !== -1) {
        const deleted = dbState.products[index];
        dbState.products.splice(index, 1);
        saveDb();
        return deleted;
      }
      return null;
    }
  },

  orders: {
    find: async (query: any = {}) => {
      return dbState.orders.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    findOne: async (query: any) => {
      return dbState.orders.find((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findById: async (id: string) => {
      return dbState.orders.find((item) => item.id === id);
    },
    create: async (data: any) => {
      const newOrder = {
        id: `ord_${Date.now()}`,
        orderStatus: "Placed",
        paymentStatus: data.paymentMethod === "COD" ? "Pending" : "Paid",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data
      };
      dbState.orders.push(newOrder);
      saveDb();
      return newOrder;
    },
    findByIdAndUpdate: async (id: string, update: any) => {
      const index = dbState.orders.findIndex((item) => item.id === id);
      if (index !== -1) {
        dbState.orders[index] = { ...dbState.orders[index], ...update, updatedAt: new Date().toISOString() };
        saveDb();
        return dbState.orders[index];
      }
      return null;
    }
  },

  coupons: {
    find: async (query: any = {}) => {
      return dbState.coupons.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    findOne: async (query: any) => {
      return dbState.coupons.find((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    create: async (data: any) => {
      const newCoupon = { id: `cp_${Date.now()}`, isActive: true, ...data };
      dbState.coupons.push(newCoupon);
      saveDb();
      return newCoupon;
    }
  },

  reviews: {
    find: async (query: any = {}) => {
      return dbState.reviews.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    create: async (data: any) => {
      const newReview = { id: `rev_${Date.now()}`, createdAt: new Date().toISOString(), ...data };
      dbState.reviews.push(newReview);
      saveDb();
      return newReview;
    }
  },

  favorites: {
    find: async (query: any = {}) => {
      return dbState.favorites.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
    },
    create: async (data: any) => {
      const newFav = { id: `fav_${Date.now()}`, ...data };
      dbState.favorites.push(newFav);
      saveDb();
      return newFav;
    },
    findOneAndDelete: async (query: any) => {
      const index = dbState.favorites.findIndex((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      });
      if (index !== -1) {
        const deleted = dbState.favorites[index];
        dbState.favorites.splice(index, 1);
        saveDb();
        return deleted;
      }
      return null;
    }
  },

  notifications: {
    find: async (query: any = {}) => {
      return dbState.notifications.filter((item) => {
        for (const key in query) {
          if (item[key] !== query[key]) return false;
        }
        return true;
      }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    create: async (data: any) => {
      const newNotif = { id: `ntf_${Date.now()}`, read: false, createdAt: new Date().toISOString(), ...data };
      dbState.notifications.push(newNotif);
      saveDb();
      return newNotif;
    },
    findByIdAndUpdate: async (id: string, update: any) => {
      const index = dbState.notifications.findIndex((item) => item.id === id);
      if (index !== -1) {
        dbState.notifications[index] = { ...dbState.notifications[index], ...update };
        saveDb();
        return dbState.notifications[index];
      }
      return null;
    }
  }
};
