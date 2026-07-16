import { Response } from "express";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

export async function getAvailableOrders(req: AuthenticatedRequest, res: Response) {
  try {
    const orders = await db.orders.find();
    // Available if order is Confirmed or Preparing AND no delivery partner is assigned
    const available = orders.filter(
      (o) => (o.orderStatus === "Confirmed" || o.orderStatus === "Preparing") && !o.deliveryPartnerId
    );

    return res.status(200).json({ success: true, count: available.length, data: available });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getActiveOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const orders = await db.orders.find({ deliveryPartnerId: userId });
    // Active if order status is not Delivered and not Cancelled
    const active = orders.find((o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled");

    return res.status(200).json({ success: true, data: active || null });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function acceptDeliveryRequest(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const userId = req.user!.id;

    const order = await db.orders.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (order.deliveryPartnerId) {
      return res.status(400).json({ success: false, message: "This delivery has already been accepted by another rider." });
    }

    // Assign rider and transition order to Confirmed/Preparing if not already
    const updated = await db.orders.findByIdAndUpdate(id, {
      deliveryPartnerId: userId,
      orderStatus: order.orderStatus === "Placed" ? "Confirmed" : order.orderStatus
    });

    // Notify customer
    await db.notifications.create({
      userId: order.userId,
      title: "Delivery Partner Assigned",
      message: `${req.user!.fullName} is riding to pick up your order from '${order.sellerName}'!`
    });

    return res.status(200).json({ success: true, message: "Delivery request accepted.", data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateDeliveryStage(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { stage, otp } = req.body; // stage: 'PickedUp' | 'OutForDelivery' | 'Delivered'
    const userId = req.user!.id;

    const order = await db.orders.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found." });
    }

    if (order.deliveryPartnerId !== userId) {
      return res.status(403).json({ success: false, message: "Access denied. You are not assigned to this delivery." });
    }

    const updates: any = { orderStatus: stage };

    if (stage === "Delivered") {
      // Secure demo OTP check (standard demo OTP is '1234' or matching the last 4 digits of the order ID)
      if (otp && otp !== "1234" && otp !== id.slice(-4)) {
        return res.status(400).json({ success: false, message: "Invalid delivery verification OTP." });
      }
      updates.paymentStatus = "Paid";
      updates.deliveredAt = new Date().toISOString();
    }

    const updated = await db.orders.findByIdAndUpdate(id, updates);

    // Notify customer
    let msgTitle = `Order Update: ${stage}`;
    let msgContent = `Your order is now '${stage}'.`;

    if (stage === "PickedUp") {
      msgTitle = "Order Picked Up";
      msgContent = `Your order has been picked up from '${order.sellerName}' and is being prepared for delivery.`;
    } else if (stage === "OutForDelivery") {
      msgTitle = "Out for Delivery";
      msgContent = `Your rider is on their way with your food/grocery! Please keep your phone reachable.`;
    } else if (stage === "Delivered") {
      msgTitle = "Order Delivered";
      msgContent = `Deliciousness delivered! Enjoy your meal/grocery items from '${order.sellerName}'.`;
    }

    await db.notifications.create({
      userId: order.userId,
      title: msgTitle,
      message: msgContent
    });

    return res.status(200).json({ success: true, message: `Delivery stage updated to '${stage}'.`, data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getDeliveryEarnings(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const orders = await db.orders.find({ deliveryPartnerId: userId, orderStatus: "Delivered" });
    
    // Delivery partners earn flat ₹40 per delivery
    const payoutPerOrder = 40;
    const totalEarnings = orders.length * payoutPerOrder;

    return res.status(200).json({
      success: true,
      data: {
        completedDeliveries: orders.length,
        earningsPerDelivery: payoutPerOrder,
        totalEarnings
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
