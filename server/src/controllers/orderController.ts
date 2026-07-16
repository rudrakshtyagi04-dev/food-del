import { Response } from "express";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

// Order transitions check
const VALID_TRANSITIONS: Record<string, string[]> = {
  Placed: ["Confirmed", "Cancelled"],
  Confirmed: ["Preparing", "Cancelled"],
  Preparing: ["PickedUp"],
  PickedUp: ["OutForDelivery"],
  OutForDelivery: ["Delivered"],
  Delivered: [],
  Cancelled: []
};

export async function createOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const {
      sellerId,
      sellerName,
      sellerType,
      orderItems,
      deliveryAddress,
      pricing,
      couponCode,
      paymentMethod,
      deliveryInstructions
    } = req.body;

    const userId = req.user!.id;

    if (!sellerId || !orderItems || orderItems.length === 0 || !deliveryAddress || !pricing) {
      return res.status(400).json({ success: false, message: "Missing required order information." });
    }

    // Process stock validation and decrement for grocery items
    if (sellerType === "grocery") {
      for (const item of orderItems) {
        const prod = await db.products.findById(item.itemId);
        if (prod) {
          if (prod.stock < item.quantity) {
            return res.status(400).json({
              success: false,
              message: `Sorry, only ${prod.stock} units of '${item.name}' are available.`
            });
          }
          // Decrement stock
          await db.products.findByIdAndUpdate(item.itemId, { stock: prod.stock - item.quantity });
        }
      }
    }

    // Set estimated delivery time
    const estTime = sellerType === "restaurant" ? "35 mins" : "15 mins";

    // Create the order
    const order = await db.orders.create({
      userId,
      sellerId,
      sellerName,
      sellerType,
      orderItems,
      deliveryAddress,
      pricing,
      couponCode,
      paymentMethod,
      paymentStatus: paymentMethod === "COD" ? "Pending" : "Paid",
      orderStatus: "Placed",
      deliveryInstructions,
      estimatedDeliveryTime: estTime
    });

    // Create notification for customer
    await db.notifications.create({
      userId,
      title: "Order Placed Successfully",
      message: `Your order from '${sellerName}' has been placed! Total: ₹${pricing.total}.`
    });

    // Notify the restaurant/grocery owner
    let sellerOwnerId = "";
    if (sellerType === "restaurant") {
      const rest = await db.restaurants.findById(sellerId);
      if (rest) sellerOwnerId = rest.ownerId;
    } else {
      const store = await db.groceryStores.findById(sellerId);
      if (store) sellerOwnerId = store.ownerId;
    }

    if (sellerOwnerId) {
      await db.notifications.create({
        userId: sellerOwnerId,
        title: "New Incoming Order",
        message: `You have received a new order (ID: ${order.id}) worth ₹${pricing.total}.`
      });
    }

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      data: order
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getOrders(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const role = req.user!.role;

    let orders = [];

    if (role === "customer") {
      orders = await db.orders.find({ userId });
    } else if (role === "restaurant_owner") {
      // Find restaurants owned by this owner
      const rests = await db.restaurants.find({ ownerId: userId });
      const restIds = rests.map((r) => r.id);
      orders = await db.orders.find({ sellerType: "restaurant" });
      orders = orders.filter((o) => restIds.includes(o.sellerId));
    } else if (role === "grocery_owner") {
      // Find grocery stores owned by this owner
      const stores = await db.groceryStores.find({ ownerId: userId });
      const storeIds = stores.map((s) => s.id);
      orders = await db.orders.find({ sellerType: "grocery" });
      orders = orders.filter((o) => storeIds.includes(o.sellerId));
    } else if (role === "delivery_partner") {
      orders = await db.orders.find({ deliveryPartnerId: userId });
    } else if (role === "admin") {
      orders = await db.orders.find();
    }

    return res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getOrderById(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const order = await db.orders.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    // Retrieve delivery partner profile details if assigned
    let deliveryPartnerDetails = null;
    if (order.deliveryPartnerId) {
      const partner = await db.users.findById(order.deliveryPartnerId);
      if (partner) {
        deliveryPartnerDetails = {
          fullName: partner.fullName,
          mobile: partner.mobile
        };
      }
    }

    return res.status(200).json({ success: true, data: { order, deliveryPartnerDetails } });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function cancelOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const order = await db.orders.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    // Only allow cancellation if order is in Placed status
    if (order.orderStatus !== "Placed") {
      return res.status(400).json({
        success: false,
        message: "This order cannot be cancelled as it is already being processed or prepared."
      });
    }

    const updated = await db.orders.findByIdAndUpdate(id, {
      orderStatus: "Cancelled",
      cancelReason: reason || "Cancelled by user"
    });

    // Notify customer
    await db.notifications.create({
      userId: order.userId,
      title: "Order Cancelled",
      message: `Your order from '${order.sellerName}' was cancelled.`
    });

    return res.status(200).json({ success: true, message: "Order cancelled successfully.", data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateOrderStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;
    const order = await db.orders.findById(id);

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    const currentStatus = order.orderStatus;
    const validNextStates = VALID_TRANSITIONS[currentStatus] || [];

    if (!validNextStates.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid state transition from '${currentStatus}' to '${orderStatus}'. Valid options: [${validNextStates.join(
          ", "
        )}]`
      });
    }

    const updateObj: any = { orderStatus };
    if (orderStatus === "Delivered") {
      updateObj.paymentStatus = "Paid";
    }

    const updated = await db.orders.findByIdAndUpdate(id, updateObj);

    // Notify Customer
    await db.notifications.create({
      userId: order.userId,
      title: `Order Update: ${orderStatus}`,
      message: `Your order from '${order.sellerName}' is now '${orderStatus}'.`
    });

    return res.status(200).json({ success: true, message: `Order status updated to '${orderStatus}'.`, data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
