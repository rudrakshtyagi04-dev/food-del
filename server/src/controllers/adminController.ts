import { Response } from "express";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

export async function getStats(req: AuthenticatedRequest, res: Response) {
  try {
    const users = await db.users.find();
    const restaurants = await db.restaurants.find();
    const groceryStores = await db.groceryStores.find();
    const orders = await db.orders.find();

    // Stats Calculations
    const customersCount = users.filter((u) => u.role === "customer").length;
    const restOwnersCount = users.filter((u) => u.role === "restaurant_owner").length;
    const grocOwnersCount = users.filter((u) => u.role === "grocery_owner").length;
    const ridersCount = users.filter((u) => u.role === "delivery_partner").length;

    const completedOrders = orders.filter((o) => o.orderStatus === "Delivered");
    const grossOrderValue = completedOrders.reduce((sum, o) => sum + o.pricing.total, 0);

    return res.status(200).json({
      success: true,
      data: {
        totalUsers: users.length,
        roles: {
          customers: customersCount,
          restaurantOwners: restOwnersCount,
          groceryOwners: grocOwnersCount,
          riders: ridersCount
        },
        totalRestaurants: restaurants.length,
        totalGroceryStores: groceryStores.length,
        totalOrders: orders.length,
        completedOrders: completedOrders.length,
        grossOrderValue,
        platformRevenue: parseFloat((grossOrderValue * 0.1).toFixed(2)) // 10% platform cut
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getUsers(req: AuthenticatedRequest, res: Response) {
  try {
    const users = await db.users.find();
    const sanitized = users.map(({ password, ...u }) => u);
    return res.status(200).json({ success: true, data: sanitized });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function suspendUser(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    if (id === req.user!.id) {
      return res.status(400).json({ success: false, message: "You cannot suspend your own admin account." });
    }

    const updated = await db.users.findByIdAndUpdate(id, { active: false });
    if (!updated) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    return res.status(200).json({ success: true, message: "User account has been suspended.", data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function reactivateUser(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const updated = await db.users.findByIdAndUpdate(id, { active: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    return res.status(200).json({ success: true, message: "User account has been reactivated.", data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function approveSeller(req: AuthenticatedRequest, res: Response) {
  try {
    const { sellerId, sellerType } = req.body; // sellerType: 'restaurant' | 'grocery'
    
    if (!sellerId || !sellerType) {
      return res.status(400).json({ success: false, message: "sellerId and sellerType are required." });
    }

    if (sellerType === "restaurant") {
      const rest = await db.restaurants.findById(sellerId);
      if (!rest) return res.status(404).json({ success: false, message: "Restaurant not found." });
      
      const updated = await db.restaurants.findByIdAndUpdate(sellerId, { isOpen: true });
      
      // Notify Owner
      await db.notifications.create({
        userId: rest.ownerId,
        title: "Onboarding Approved",
        message: `Congratulations! Your restaurant '${rest.name}' has been approved by AHAAR Admin and is now live.`
      });

      return res.status(200).json({ success: true, message: "Restaurant onboarding approved.", data: updated });
    } else {
      const store = await db.groceryStores.findById(sellerId);
      if (!store) return res.status(404).json({ success: false, message: "Grocery store not found." });

      const updated = await db.groceryStores.findByIdAndUpdate(sellerId, { isOpen: true });

      // Notify Owner
      await db.notifications.create({
        userId: store.ownerId,
        title: "Onboarding Approved",
        message: `Congratulations! Your grocery store '${store.name}' has been approved by AHAAR Admin and is now live.`
      });

      return res.status(200).json({ success: true, message: "Store onboarding approved.", data: updated });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function createCoupon(req: AuthenticatedRequest, res: Response) {
  try {
    const { code, discountPercent, maxDiscount, minOrder, description } = req.body;

    if (!code || !discountPercent || !maxDiscount || !minOrder || !description) {
      return res.status(400).json({ success: false, message: "Please provide all required fields." });
    }

    const exists = await db.coupons.findOne({ code: code.toUpperCase() });
    if (exists) {
      return res.status(400).json({ success: false, message: "A coupon with this code already exists." });
    }

    const coupon = await db.coupons.create({
      code: code.toUpperCase(),
      discountPercent: parseInt(discountPercent),
      maxDiscount: parseFloat(maxDiscount),
      minOrder: parseFloat(minOrder),
      description,
      isActive: true
    });

    return res.status(201).json({ success: true, message: "Coupon created successfully.", data: coupon });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
