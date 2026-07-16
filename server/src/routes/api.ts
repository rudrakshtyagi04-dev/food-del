import { Router, Request, Response } from "express";
import { authMiddleware, roleMiddleware } from "../middleware/auth";
import { db } from "../services/db";

// Import Controllers
import * as authCtrl from "../controllers/authController";
import * as restCtrl from "../controllers/restaurantController";
import * as grocCtrl from "../controllers/groceryController";
import * as ordCtrl from "../controllers/orderController";
import * as cpCtrl from "../controllers/couponController";
import * as dlvCtrl from "../controllers/deliveryController";
import * as admCtrl from "../controllers/adminController";
import * as smartCtrl from "../controllers/smartFeaturesController";

const router = Router();

// --- 1. HEALTH CHECK ---
router.get("/health", (req: Request, res: Response) => {
  res.json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString(),
    database: "AHAAR Unified persistence layer active."
  });
});

// --- 2. AUTHENTICATION & PROFILE ---
router.post("/auth/register", authCtrl.register);
router.post("/auth/login", authCtrl.login);
router.post("/auth/logout", authCtrl.logout);
router.get("/auth/me", authMiddleware, authCtrl.getMe);
router.put("/auth/profile", authMiddleware, authCtrl.updateProfile);
router.get("/auth/addresses", authMiddleware, authCtrl.getAddresses);
router.post("/auth/address", authMiddleware, authCtrl.addAddress);
router.delete("/auth/address/:id", authMiddleware, authCtrl.deleteAddress);
router.post("/auth/forgot-password", authCtrl.forgotPassword);
router.post("/auth/reset-password", authCtrl.resetPassword);
router.get("/auth/google/url", authCtrl.getGoogleAuthUrl);
router.get("/auth/google/callback", authCtrl.googleCallback);
router.post("/auth/google/simulate", authCtrl.simulateGoogleLogin);

// --- 3. RESTAURANTS & REVIEWS ---
router.get("/restaurants", restCtrl.getRestaurants);
router.get("/restaurants/:id", restCtrl.getRestaurantDetails);
router.post("/restaurants/review", authMiddleware, restCtrl.addReview);
router.post("/restaurants/favorite", authMiddleware, restCtrl.toggleFavorite);
router.get("/restaurants/favorites/all", authMiddleware, restCtrl.getFavorites);

// --- 4. MENU ITEMS (OWNER ONLY) ---
router.post("/menu", authMiddleware, roleMiddleware(["restaurant_owner"]), restCtrl.addMenuItem);
router.put("/menu/:id", authMiddleware, roleMiddleware(["restaurant_owner"]), restCtrl.editMenuItem);
router.delete("/menu/:id", authMiddleware, roleMiddleware(["restaurant_owner"]), restCtrl.deleteMenuItem);

// --- 5. GROCERY STORES & PRODUCTS ---
router.get("/grocery-stores", grocCtrl.getGroceryStores);
router.get("/grocery-stores/:id", grocCtrl.getStoreDetails);

// --- 6. GROCERY PRODUCTS (OWNER ONLY) ---
router.post("/products", authMiddleware, roleMiddleware(["grocery_owner"]), grocCtrl.addProduct);
router.put("/products/:id", authMiddleware, roleMiddleware(["grocery_owner"]), grocCtrl.editProduct);
router.delete("/products/:id", authMiddleware, roleMiddleware(["grocery_owner"]), grocCtrl.deleteProduct);

// --- 7. ORDERS ---
router.post("/orders", authMiddleware, ordCtrl.createOrder);
router.get("/orders", authMiddleware, ordCtrl.getOrders);
router.get("/orders/:id", authMiddleware, ordCtrl.getOrderById);
router.post("/orders/:id/cancel", authMiddleware, ordCtrl.cancelOrder);
router.put("/orders/:id/status", authMiddleware, ordCtrl.updateOrderStatus);

// --- 8. COUPONS ---
router.get("/coupons", authMiddleware, cpCtrl.getCoupons);
router.post("/coupons/apply", authMiddleware, cpCtrl.applyCoupon);

// --- 9. DELIVERY ---
router.get("/delivery/available", authMiddleware, roleMiddleware(["delivery_partner"]), dlvCtrl.getAvailableOrders);
router.get("/delivery/active", authMiddleware, roleMiddleware(["delivery_partner"]), dlvCtrl.getActiveOrder);
router.post("/delivery/:id/accept", authMiddleware, roleMiddleware(["delivery_partner"]), dlvCtrl.acceptDeliveryRequest);
router.put("/delivery/:id/stage", authMiddleware, roleMiddleware(["delivery_partner"]), dlvCtrl.updateDeliveryStage);
router.get("/delivery/earnings", authMiddleware, roleMiddleware(["delivery_partner"]), dlvCtrl.getDeliveryEarnings);

// --- 10. ADMIN ---
router.get("/admin/stats", authMiddleware, roleMiddleware(["admin"]), admCtrl.getStats);
router.get("/admin/users", authMiddleware, roleMiddleware(["admin"]), admCtrl.getUsers);
router.post("/admin/users/:id/suspend", authMiddleware, roleMiddleware(["admin"]), admCtrl.suspendUser);
router.post("/admin/users/:id/reactivate", authMiddleware, roleMiddleware(["admin"]), admCtrl.reactivateUser);
router.post("/admin/approve-seller", authMiddleware, roleMiddleware(["admin"]), admCtrl.approveSeller);
router.post("/admin/coupon", authMiddleware, roleMiddleware(["admin"]), admCtrl.createCoupon);

// --- 11. SMART FEATURES ---
router.post("/smart/smart-basket", authMiddleware, smartCtrl.smartBasketClassify);
router.get("/smart/budget-meal", authMiddleware, smartCtrl.budgetMealFinder);

// --- 12. NOTIFICATIONS ---
router.get("/notifications", authMiddleware, async (req: any, res: Response) => {
  try {
    const list = await db.notifications.find({ userId: req.user!.id });
    return res.status(200).json({ success: true, data: list });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/notifications/:id/read", authMiddleware, async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    await db.notifications.findByIdAndUpdate(id, { read: true });
    return res.status(200).json({ success: true, message: "Notification marked as read." });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
