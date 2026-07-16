export interface User {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: "customer" | "restaurant_owner" | "grocery_owner" | "delivery_partner" | "admin";
  active: boolean;
  preferences?: {
    vegetarian?: boolean;
    vegan?: boolean;
    dietary?: string;
  };
  createdAt?: string;
}

export interface Address {
  id: string;
  userId: string;
  title: string;
  addressLine: string;
  landmark?: string;
  city: string;
  lat: number;
  lng: number;
}

export interface Restaurant {
  id: string;
  ownerId?: string;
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

export interface MenuItem {
  id: string;
  restaurantId: string;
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

export interface GroceryStore {
  id: string;
  ownerId?: string;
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
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  brand: string;
  weight: string;
  price: number;
  discountPrice?: number;
  category: string;
  stock: number;
  image: string;
}

export interface OrderItem {
  itemId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  sellerId: string;
  sellerName: string;
  sellerType: "restaurant" | "grocery";
  orderItems: OrderItem[];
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
  cancelReason?: string;
  ratings?: {
    food?: number;
    delivery?: number;
    comment?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id?: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  minOrder: number;
  description: string;
  isActive: boolean;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  sellerId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Favorite {
  id: string;
  userId: string;
  itemId: string;
  itemType: "restaurant" | "store" | "dish";
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
