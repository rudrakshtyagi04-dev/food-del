import { Response } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

// Lazy-initialize GoogleGenAI to prevent startup crashes if GEMINI_API_KEY is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });
    }
  }
  return aiClient;
}

// Deterministic rule-based fallback if Gemini API is unavailable
function fallbackClassifier(text: string) {
  const items = text.split(/,|\n/).map((i) => i.trim()).filter((i) => i.length > 0);
  const result: any[] = [];

  const foodKeywords = ["biryani", "roast", "momo", "pizza", "burger", "roti", "curry", "paneer", "dosa", "idli", "thali", "chole", "bhature", "roll", "sandwich", "chai", "coffee", "sweet", "sandesh", "rasgulla"];
  const groceryKeywords = ["tomato", "onion", "potato", "banana", "spinach", "milk", "butter", "cheese", "paneer", "bread", "atta", "dal", "salt", "oil", "sugar", "egg"];
  const essentialKeywords = ["wash", "soap", "paste", "brush", "wipe", "diaper", "clean", "shampoo", "detergent", "gel", "handwash"];

  for (const item of items) {
    const lower = item.toLowerCase();
    let category = "Daily Essentials"; // Default

    const isFood = foodKeywords.some((k) => lower.includes(k));
    const isGrocery = groceryKeywords.some((k) => lower.includes(k));
    const isEssential = essentialKeywords.some((k) => lower.includes(k));

    if (isFood && !isGrocery) {
      category = "Food";
    } else if (isGrocery) {
      category = "Grocery";
    } else if (isEssential) {
      category = "Daily Essentials";
    } else if (lower.match(/(apple|orange|fruit|grape|mango|veg)/)) {
      category = "Grocery";
    } else if (lower.match(/(tea|drink|juice|soda|coke|beverage)/)) {
      category = "Grocery";
    } else if (lower.match(/(rice|flour|pulses|spice)/)) {
      category = "Grocery";
    }

    result.push({
      name: item,
      category
    });
  }

  return result;
}

export async function smartBasketClassify(req: AuthenticatedRequest, res: Response) {
  try {
    const { textList } = req.body;
    if (!textList || textList.trim().length === 0) {
      return res.status(400).json({ success: false, message: "Please provide a shopping checklist." });
    }

    let classifiedItems: any[] = [];
    const ai = getAiClient();

    if (ai) {
      try {
        console.log("Analyzing Smart Basket via Gemini API...");
        const prompt = `You are the AHAAR AI Shopping Assistant. Given this user shopping checklist: "${textList}", analyze and classify each line item into one of exactly three categories: "Food" (cooked dishes, restaurant menu items), "Grocery" (fresh produce, staples, dairy, bread, raw materials), or "Daily Essentials" (personal care, hygiene, household items, diapers, cleaning supplies).
        Respond ONLY with a valid JSON array of objects, where each object has exactly two fields: "name" (the item name) and "category" (either "Food", "Grocery", or "Daily Essentials"). Do not include markdown code block formatting or backticks.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "The original shopping item name." },
                  category: { type: Type.STRING, description: "Exactly either 'Food', 'Grocery', or 'Daily Essentials'." }
                },
                required: ["name", "category"]
              }
            }
          }
        });

        if (response.text) {
          classifiedItems = JSON.parse(response.text.trim());
        } else {
          classifiedItems = fallbackClassifier(textList);
        }
      } catch (aiError) {
        console.error("Gemini API error, falling back to local heuristic classifier:", aiError);
        classifiedItems = fallbackClassifier(textList);
      }
    } else {
      console.log("No Gemini API key present, utilizing local heuristic classifier.");
      classifiedItems = fallbackClassifier(textList);
    }

    // Now, enrich classified items with smart recommendations from our database
    const allRestaurants = await db.restaurants.find();
    const allGroceryProducts = await db.products.find();
    const allMenuItems = await db.menuItems.find();

    const enrichedItems = classifiedItems.map((item) => {
      const query = item.name.toLowerCase();
      let recommendation = null;

      if (item.category === "Food") {
        // Recommend matching dish or a highly rated restaurant
        const matchingDish = allMenuItems.find(
          (m) => m.name.toLowerCase().includes(query) || m.description.toLowerCase().includes(query)
        );
        if (matchingDish) {
          const rest = allRestaurants.find((r) => r.id === matchingDish.restaurantId);
          recommendation = {
            type: "dish",
            name: matchingDish.name,
            price: matchingDish.price,
            sellerId: matchingDish.restaurantId,
            sellerName: rest ? rest.name : "AHAAR Restaurant",
            image: matchingDish.image
          };
        } else {
          // Find a restaurant with matching cuisine or name
          const matchingRest = allRestaurants.find(
            (r) => r.name.toLowerCase().includes(query) || r.cuisine.toLowerCase().includes(query)
          );
          if (matchingRest) {
            recommendation = {
              type: "restaurant",
              name: matchingRest.name,
              sellerId: matchingRest.id,
              sellerName: matchingRest.name,
              image: matchingRest.image,
              rating: matchingRest.rating
            };
          }
        }
      } else {
        // Grocery or Daily Essentials: Recommend matching grocery product
        const matchingProduct = allGroceryProducts.find(
          (p) => p.name.toLowerCase().includes(query) || p.brand.toLowerCase().includes(query)
        );
        if (matchingProduct) {
          recommendation = {
            type: "product",
            name: matchingProduct.name,
            price: matchingProduct.discountPrice || matchingProduct.price,
            sellerId: matchingProduct.storeId,
            image: matchingProduct.image,
            brand: matchingProduct.brand
          };
        }
      }

      return {
        ...item,
        recommendation
      };
    });

    return res.status(200).json({
      success: true,
      message: "Checklist classified successfully.",
      data: enrichedItems
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function budgetMealFinder(req: AuthenticatedRequest, res: Response) {
  try {
    const budget = parseFloat(req.query.budget as string) || 200;
    const allItems = await db.menuItems.find();
    const allRests = await db.restaurants.find();

    // Find items under budget
    const affordableItems = allItems.filter((item) => {
      const price = item.discountPrice || item.price;
      return price <= budget;
    });

    // Group items by restaurant
    const grouped: Record<string, any> = {};
    for (const item of affordableItems) {
      const rest = allRests.find((r) => r.id === item.restaurantId);
      if (!rest) continue;

      if (!grouped[rest.id]) {
        grouped[rest.id] = {
          restaurant: rest,
          items: []
        };
      }
      grouped[rest.id].items.push(item);
    }

    return res.status(200).json({
      success: true,
      budget,
      count: affordableItems.length,
      data: Object.values(grouped)
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
