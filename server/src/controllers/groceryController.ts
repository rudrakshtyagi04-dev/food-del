import { Response } from "express";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

export async function getGroceryStores(req: AuthenticatedRequest, res: Response) {
  try {
    const { search } = req.query;
    let list = await db.groceryStores.find();

    if (search) {
      const searchStr = (search as string).toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(searchStr));
    }

    return res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getStoreDetails(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const store = await db.groceryStores.findById(id);
    if (!store) {
      return res.status(404).json({ success: false, message: "Grocery store not found." });
    }

    const products = await db.products.find({ storeId: id });
    const reviews = await db.reviews.find({ sellerId: id });

    return res.status(200).json({
      success: true,
      data: {
        store,
        products,
        reviews
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Grocery Owner Product Management
export async function addProduct(req: AuthenticatedRequest, res: Response) {
  try {
    const { storeId, name, brand, weight, price, discountPrice, category, stock, image } = req.body;

    if (!storeId || !name || !brand || !weight || !price || !category) {
      return res.status(400).json({ success: false, message: "Please fill in all mandatory product details." });
    }

    const newProduct = await db.products.create({
      storeId,
      name,
      brand,
      weight,
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
      category,
      stock: stock ? parseInt(stock) : 100,
      image: image || "https://images.unsplash.com/photo-1543083503-4c924ebf1bec?q=80&w=300&auto=format&fit=crop"
    });

    return res.status(201).json({ success: true, message: "Product added successfully.", data: newProduct });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function editProduct(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const updated = await db.products.findByIdAndUpdate(id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }
    return res.status(200).json({ success: true, message: "Product updated successfully.", data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteProduct(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const deleted = await db.products.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found." });
    }
    return res.status(200).json({ success: true, message: "Product deleted successfully." });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
