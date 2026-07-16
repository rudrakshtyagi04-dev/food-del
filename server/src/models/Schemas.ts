import mongoose, { Schema, Document } from "mongoose";

// --- USER SCHEMA ---
export interface IUser extends Document {
  fullName: string;
  email: string;
  mobile: string;
  password?: string;
  role: "customer" | "restaurant_owner" | "grocery_owner" | "delivery_partner" | "admin";
  active: boolean;
  preferences?: {
    vegetarian?: boolean;
    vegan?: boolean;
    dietary?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export const UserSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "restaurant_owner", "grocery_owner", "delivery_partner", "admin"],
      default: "customer"
    },
    active: { type: Boolean, default: true },
    preferences: {
      vegetarian: { type: Boolean, default: false },
      vegan: { type: Boolean, default: false },
      dietary: { type: String, default: "" }
    }
  },
  { timestamps: true }
);

export const UserModel = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);


// --- ADDRESS SCHEMA ---
export interface IAddress extends Document {
  userId: mongoose.Types.ObjectId;
  title: "Home" | "Work" | "Other";
  addressLine: string;
  landmark?: string;
  city: string;
  lat: number;
  lng: number;
}

export const AddressSchema = new Schema<IAddress>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, enum: ["Home", "Work", "Other"], required: true },
  addressLine: { type: String, required: true },
  landmark: { type: String },
  city: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
});

export const AddressModel = mongoose.models.Address || mongoose.model<IAddress>("Address", AddressSchema);


// --- RESTAURANT SCHEMA ---
export interface IRestaurant extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  image: string;
  rating: number;
  cuisine: string;
  deliveryTime: string;
  deliveryFee: number;
  distance: number;
  offer?: string;
  isVeg: boolean;
  featured: boolean;
  isOpen: boolean;
  address?: string;
  openingTime?: string;
  closingTime?: string;
  fssai?: string;
  bankInfo?: {
    accountNo?: string;
    bankName?: string;
  };
}

export const RestaurantSchema = new Schema<IRestaurant>({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  cuisine: { type: String, required: true },
  deliveryTime: { type: String, default: "30 mins" },
  deliveryFee: { type: Number, default: 0 },
  distance: { type: Number, required: true },
  offer: { type: String },
  isVeg: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  isOpen: { type: Boolean, default: true },
  address: { type: String },
  openingTime: { type: String },
  closingTime: { type: String },
  fssai: { type: String },
  bankInfo: {
    accountNo: { type: String },
    bankName: { type: String }
  }
});

export const RestaurantModel = mongoose.models.Restaurant || mongoose.model<IRestaurant>("Restaurant", RestaurantSchema);


// --- MENU ITEM SCHEMA ---
export interface IMenuItem extends Document {
  restaurantId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  image: string;
  isVeg: boolean;
  rating: number;
  isBestseller: boolean;
  category: string;
}

export const MenuItemSchema = new Schema<IMenuItem>({
  restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  image: { type: String, required: true },
  isVeg: { type: Boolean, default: false },
  rating: { type: Number, default: 5.0 },
  isBestseller: { type: Boolean, default: false },
  category: { type: String, required: true }
});

export const MenuItemModel = mongoose.models.MenuItem || mongoose.model<IMenuItem>("MenuItem", MenuItemSchema);


// --- GROCERY STORE SCHEMA ---
export interface IGroceryStore extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  image: string;
  rating: number;
  deliveryTime: string;
  deliveryFee: number;
  distance: number;
  offer?: string;
  featured: boolean;
  isOpen: boolean;
  address?: string;
  openingTime?: string;
  closingTime?: string;
  bankInfo?: {
    accountNo?: string;
    bankName?: string;
  };
}

export const GroceryStoreSchema = new Schema<IGroceryStore>({
  ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  image: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  deliveryTime: { type: String, default: "15 mins" },
  deliveryFee: { type: Number, default: 0 },
  distance: { type: Number, required: true },
  offer: { type: String },
  featured: { type: Boolean, default: false },
  isOpen: { type: Boolean, default: true },
  address: { type: String },
  openingTime: { type: String },
  closingTime: { type: String },
  bankInfo: {
    accountNo: { type: String },
    bankName: { type: String }
  }
});

export const GroceryStoreModel = mongoose.models.GroceryStore || mongoose.model<IGroceryStore>("GroceryStore", GroceryStoreSchema);


// --- PRODUCT SCHEMA ---
export interface IProduct extends Document {
  storeId: mongoose.Types.ObjectId;
  name: string;
  brand: string;
  weight: string;
  price: number;
  discountPrice?: number;
  category: string;
  stock: number;
  image: string;
}

export const ProductSchema = new Schema<IProduct>({
  storeId: { type: Schema.Types.ObjectId, ref: "GroceryStore", required: true },
  name: { type: String, required: true },
  brand: { type: String, required: true },
  weight: { type: String, required: true },
  price: { type: Number, required: true },
  discountPrice: { type: Number },
  category: { type: String, required: true },
  stock: { type: Number, default: 100 },
  image: { type: String, required: true }
});

export const ProductModel = mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);


// --- ORDER SCHEMA ---
export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  sellerId: string;
  sellerName: string;
  sellerType: "restaurant" | "grocery";
  orderItems: Array<{
    name: string;
    price: number;
    quantity: number;
    itemId: string;
    image: string;
  }>;
  deliveryAddress: {
    title: string;
    addressLine: string;
    lat: number;
    lng: number;
  };
  pricing: {
    subtotal: number;
    deliveryFee: number;
    platformFee: number;
    discount: number;
    total: number;
  };
  couponCode?: string;
  paymentMethod: "COD" | "Online";
  paymentStatus: "Pending" | "Paid";
  orderStatus: "Placed" | "Confirmed" | "Preparing" | "PickedUp" | "OutForDelivery" | "Delivered" | "Cancelled";
  deliveryPartnerId?: string;
  deliveryInstructions?: string;
  estimatedDeliveryTime?: string;
  ratings?: {
    food?: number;
    delivery?: number;
    comment?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sellerId: { type: String, required: true },
    sellerName: { type: String, required: true },
    sellerType: { type: String, enum: ["restaurant", "grocery"], required: true },
    orderItems: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        itemId: { type: String, required: true },
        image: { type: String, required: true }
      }
    ],
    deliveryAddress: {
      title: { type: String, required: true },
      addressLine: { type: String, required: true },
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    pricing: {
      subtotal: { type: Number, required: true },
      deliveryFee: { type: Number, required: true },
      platformFee: { type: Number, required: true },
      discount: { type: Number, required: true },
      total: { type: Number, required: true }
    },
    couponCode: { type: String },
    paymentMethod: { type: String, enum: ["COD", "Online"], required: true },
    paymentStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
    orderStatus: {
      type: String,
      enum: ["Placed", "Confirmed", "Preparing", "PickedUp", "OutForDelivery", "Delivered", "Cancelled"],
      default: "Placed"
    },
    deliveryPartnerId: { type: String },
    deliveryInstructions: { type: String },
    estimatedDeliveryTime: { type: String },
    ratings: {
      food: { type: Number },
      delivery: { type: Number },
      comment: { type: String }
    }
  },
  { timestamps: true }
);

export const OrderModel = mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);


// --- COUPON SCHEMA ---
export interface ICoupon extends Document {
  code: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  description: string;
  isActive: boolean;
}

export const CouponSchema = new Schema<ICoupon>({
  code: { type: String, required: true, unique: true, uppercase: true },
  discountPercent: { type: Number, required: true },
  maxDiscount: { type: Number, required: true },
  minOrder: { type: Number, required: true },
  description: { type: String, required: true },
  isActive: { type: Boolean, default: true }
});

export const CouponModel = mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);


// --- REVIEW SCHEMA ---
export interface IReview extends Document {
  userId: mongoose.Types.ObjectId;
  userName: string;
  sellerId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export const ReviewSchema = new Schema<IReview>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    sellerId: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const ReviewModel = mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);


// --- FAVORITE SCHEMA ---
export interface IFavorite extends Document {
  userId: mongoose.Types.ObjectId;
  itemId: string;
  itemType: "restaurant" | "store" | "dish";
}

export const FavoriteSchema = new Schema<IFavorite>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  itemId: { type: String, required: true },
  itemType: { type: String, enum: ["restaurant", "store", "dish"], required: true }
});

export const FavoriteModel = mongoose.models.Favorite || mongoose.model<IFavorite>("Favorite", FavoriteSchema);


// --- NOTIFICATION SCHEMA ---
export interface INotification extends Document {
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

export const NotificationSchema = new Schema<INotification>(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const NotificationModel = mongoose.models.Notification || mongoose.model<INotification>("Notification", NotificationSchema);
