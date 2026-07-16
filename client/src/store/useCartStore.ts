import { create } from "zustand";
import { OrderItem, Coupon } from "../types";

interface CartState {
  items: OrderItem[];
  sellerId: string | null;
  sellerName: string | null;
  sellerType: "restaurant" | "grocery" | null;
  deliveryFee: number;
  platformFee: number;
  coupon: Coupon | null;
  couponDiscount: number;

  addItem: (item: OrderItem, seller: { id: string; name: string; type: "restaurant" | "grocery"; deliveryFee: number }) => { success: boolean; conflict?: boolean };
  removeItem: (itemId: string) => void;
  increaseQuantity: (itemId: string) => void;
  decreaseQuantity: (itemId: string) => void;
  clearCart: () => void;
  applyCoupon: (coupon: Coupon, discountAmount: number) => void;
  removeCoupon: () => void;
  getPricingBreakdown: () => {
    subtotal: number;
    deliveryFee: number;
    platformFee: number;
    taxes: number;
    discount: number;
    total: number;
  };
}

export const useCartStore = create<CartState>((set, get) => {
  // Load initial state from localStorage
  const savedCart = localStorage.getItem("cart");
  let initialState = {
    items: [],
    sellerId: null,
    sellerName: null,
    sellerType: null,
    deliveryFee: 0,
    platformFee: 5,
    coupon: null,
    couponDiscount: 0
  };

  if (savedCart) {
    try {
      const parsed = JSON.parse(savedCart);
      initialState = { ...initialState, ...parsed };
    } catch (e) {
      console.error("Stale localStorage cart payload ignored.", e);
    }
  }

  const saveToLocal = (state: any) => {
    localStorage.setItem(
      "cart",
      JSON.stringify({
        items: state.items,
        sellerId: state.sellerId,
        sellerName: state.sellerName,
        sellerType: state.sellerType,
        deliveryFee: state.deliveryFee,
        platformFee: state.platformFee,
        coupon: state.coupon,
        couponDiscount: state.couponDiscount
      })
    );
  };

  return {
    ...initialState,

    addItem: (item, seller) => {
      const { items, sellerId } = get();

      // Check for seller conflict
      if (sellerId && sellerId !== seller.id) {
        return { success: false, conflict: true };
      }

      let nextItems = [...items];
      const existingIdx = items.findIndex((i) => i.itemId === item.itemId);

      if (existingIdx !== -1) {
        nextItems[existingIdx].quantity += item.quantity;
      } else {
        nextItems.push(item);
      }

      const nextState = {
        items: nextItems,
        sellerId: seller.id,
        sellerName: seller.name,
        sellerType: seller.type,
        deliveryFee: seller.deliveryFee
      };

      set(nextState);
      saveToLocal({ ...get(), ...nextState });
      return { success: true };
    },

    removeItem: (itemId) => {
      const { items } = get();
      const filtered = items.filter((i) => i.itemId !== itemId);

      const nextState: any = { items: filtered };
      if (filtered.length === 0) {
        nextState.sellerId = null;
        nextState.sellerName = null;
        nextState.sellerType = null;
        nextState.deliveryFee = 0;
        nextState.coupon = null;
        nextState.couponDiscount = 0;
      }

      set(nextState);
      saveToLocal({ ...get(), ...nextState });
    },

    increaseQuantity: (itemId) => {
      const { items } = get();
      const updated = items.map((item) =>
        item.itemId === itemId ? { ...item, quantity: item.quantity + 1 } : item
      );

      set({ items: updated });
      saveToLocal({ ...get(), items: updated });
    },

    decreaseQuantity: (itemId) => {
      const { items } = get();
      const target = items.find((i) => i.itemId === itemId);

      if (target && target.quantity === 1) {
        get().removeItem(itemId);
      } else {
        const updated = items.map((item) =>
          item.itemId === itemId ? { ...item, quantity: item.quantity - 1 } : item
        );
        set({ items: updated });
        saveToLocal({ ...get(), items: updated });
      }
    },

    clearCart: () => {
      const cleared = {
        items: [],
        sellerId: null,
        sellerName: null,
        sellerType: null,
        deliveryFee: 0,
        coupon: null,
        couponDiscount: 0
      };
      set(cleared);
      saveToLocal({ ...get(), ...cleared });
    },

    applyCoupon: (coupon, discountAmount) => {
      set({ coupon, couponDiscount: discountAmount });
      saveToLocal({ ...get(), coupon, couponDiscount: discountAmount });
    },

    removeCoupon: () => {
      set({ coupon: null, couponDiscount: 0 });
      saveToLocal({ ...get(), coupon: null, couponDiscount: 0 });
    },

    getPricingBreakdown: () => {
      const { items, deliveryFee, platformFee, couponDiscount } = get();
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const taxes = parseFloat((subtotal * 0.05).toFixed(2)); // 5% GST
      const discount = couponDiscount;
      const total = parseFloat((subtotal + deliveryFee + platformFee + taxes - discount).toFixed(2));

      return {
        subtotal,
        deliveryFee,
        platformFee,
        taxes,
        discount,
        total: total > 0 ? total : 0
      };
    }
  };
});
