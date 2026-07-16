import { Response } from "express";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

export async function getRestaurants(req: AuthenticatedRequest, res: Response) {
  try {
    const { search, cuisine, isVeg } = req.query;
    let list = await db.restaurants.find();

    // Filtering
    if (search) {
      const searchStr = (search as string).toLowerCase();
      list = list.filter(
        (r) => r.name.toLowerCase().includes(searchStr) || r.cuisine.toLowerCase().includes(searchStr)
      );
    }

    if (cuisine) {
      const cuisineStr = (cuisine as string).toLowerCase();
      list = list.filter((r) => r.cuisine.toLowerCase().includes(cuisineStr));
    }

    if (isVeg === "true") {
      list = list.filter((r) => r.isVeg === true);
    }

    return res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getRestaurantDetails(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const restaurant = await db.restaurants.findById(id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: "Restaurant not found." });
    }

    const menuItems = await db.menuItems.find({ restaurantId: id });
    const reviews = await db.reviews.find({ sellerId: id });

    return res.status(200).json({
      success: true,
      data: {
        restaurant,
        menuItems,
        reviews
      }
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Favorite Management
export async function toggleFavorite(req: AuthenticatedRequest, res: Response) {
  try {
    const { itemId, itemType } = req.body;
    const userId = req.user!.id;

    if (!itemId || !itemType) {
      return res.status(400).json({ success: false, message: "itemId and itemType are required." });
    }

    const existing = await db.favorites.find({ userId, itemId, itemType });
    if (existing.length > 0) {
      await db.favorites.findOneAndDelete({ userId, itemId, itemType });
      return res.status(200).json({ success: true, message: "Removed from favorites.", isFavorite: false });
    } else {
      await db.favorites.create({ userId, itemId, itemType });
      return res.status(201).json({ success: true, message: "Added to favorites.", isFavorite: true });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function getFavorites(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const favs = await db.favorites.find({ userId });
    return res.status(200).json({ success: true, data: favs });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Add Review
export async function addReview(req: AuthenticatedRequest, res: Response) {
  try {
    const { sellerId, rating, comment } = req.body;
    const userId = req.user!.id;
    const userName = req.user!.fullName;

    if (!sellerId || !rating || !comment) {
      return res.status(400).json({ success: false, message: "Please provide sellerId, rating, and comment." });
    }

    const review = await db.reviews.create({
      userId,
      userName,
      sellerId,
      rating: parseInt(rating),
      comment
    });

    // Optionally update restaurant or store rating (average)
    const allReviews = await db.reviews.find({ sellerId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    const roundedRating = parseFloat(avgRating.toFixed(1));

    const rest = await db.restaurants.findById(sellerId);
    if (rest) {
      await db.restaurants.findByIdAndUpdate(sellerId, { rating: roundedRating });
    } else {
      const store = await db.groceryStores.findById(sellerId);
      if (store) {
        await db.groceryStores.findByIdAndUpdate(sellerId, { rating: roundedRating });
      }
    }

    return res.status(201).json({ success: true, message: "Review posted successfully.", data: review });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Restaurant Owner Menu Item Management
export async function addMenuItem(req: AuthenticatedRequest, res: Response) {
  try {
    const { restaurantId, name, description, price, discountPrice, image, isVeg, category, isBestseller } = req.body;

    if (!restaurantId || !name || !description || !price || !category) {
      return res.status(400).json({ success: false, message: "Please fill in all mandatory menu item details." });
    }

    const newItem = await db.menuItems.create({
      restaurantId,
      name,
      description,
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
      image: image || "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=600&auto=format&fit=crop",
      isVeg: isVeg === "true" || isVeg === true,
      category,
      isBestseller: isBestseller === "true" || isBestseller === true
    });

    return res.status(201).json({ success: true, message: "Menu item added successfully.", data: newItem });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function editMenuItem(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const updated = await db.menuItems.findByIdAndUpdate(id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: "Menu item not found." });
    }
    return res.status(200).json({ success: true, message: "Menu item updated successfully.", data: updated });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteMenuItem(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const deleted = await db.menuItems.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Menu item not found." });
    }
    return res.status(200).json({ success: true, message: "Menu item deleted successfully." });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
