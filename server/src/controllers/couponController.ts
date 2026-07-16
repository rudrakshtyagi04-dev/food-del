import { Response } from "express";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

export async function getCoupons(req: AuthenticatedRequest, res: Response) {
  try {
    const coupons = await db.coupons.find({ isActive: true });
    return res.status(200).json({ success: true, data: coupons });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function applyCoupon(req: AuthenticatedRequest, res: Response) {
  try {
    const { code, subtotal } = req.body;

    if (!code || !subtotal) {
      return res.status(400).json({ success: false, message: "Coupon code and subtotal are required." });
    }

    const coupon = await db.coupons.findOne({ code: code.toUpperCase(), isActive: true });

    if (!coupon) {
      return res.status(404).json({ success: false, message: "Invalid or expired coupon code." });
    }

    const parsedSubtotal = parseFloat(subtotal);

    if (parsedSubtotal < coupon.minOrder) {
      return res.status(400).json({
        success: false,
        message: `This coupon is applicable only on orders worth ₹${coupon.minOrder} or more.`
      });
    }

    let discount = (parsedSubtotal * coupon.discountPercent) / 100;
    if (discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }

    discount = parseFloat(discount.toFixed(2));

    return res.status(200).json({
      success: true,
      message: `'${coupon.code}' applied successfully! You saved ₹${discount}.`,
      data: {
        code: coupon.code,
        discount,
        finalPrice: parseFloat((parsedSubtotal - discount).toFixed(2))
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
