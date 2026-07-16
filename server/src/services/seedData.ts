export const initialRestaurants = [
  {
    id: "rest_1",
    name: "The Royal Biryani & Kabab",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop",
    rating: 4.8,
    cuisine: "North Indian, Mughlai, Biryani",
    deliveryTime: "30-35 mins",
    deliveryFee: 39,
    distance: 2.4,
    offer: "60% OFF up to ₹120",
    isVeg: false,
    featured: true
  },
  {
    id: "rest_2",
    name: "Dakshin Delights",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600&auto=format&fit=crop",
    rating: 4.6,
    cuisine: "South Indian, Pure Veg, Healthy",
    deliveryTime: "20-25 mins",
    deliveryFee: 19,
    distance: 1.2,
    offer: "Free Delivery",
    isVeg: true,
    featured: true
  },
  {
    id: "rest_3",
    name: "Chowringhee Junction",
    image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?q=80&w=600&auto=format&fit=crop",
    rating: 4.3,
    cuisine: "Bengali, Rolls, Fast Food",
    deliveryTime: "25-30 mins",
    deliveryFee: 29,
    distance: 3.1,
    offer: "₹50 OFF on orders above ₹249",
    isVeg: false,
    featured: false
  },
  {
    id: "rest_4",
    name: "Punjab Express",
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=600&auto=format&fit=crop",
    rating: 4.5,
    cuisine: "North Indian, Punjabi, Thali",
    deliveryTime: "35-40 mins",
    deliveryFee: 49,
    distance: 4.2,
    offer: "Buy 1 Get 1 Free on Thalis",
    isVeg: false,
    featured: true
  },
  {
    id: "rest_5",
    name: "Momo Land & Dimsum",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=600&auto=format&fit=crop",
    rating: 4.4,
    cuisine: "Tibetan, Pan-Asian, Fast Food",
    deliveryTime: "20-25 mins",
    deliveryFee: 29,
    distance: 1.8,
    offer: "₹100 OFF above ₹399",
    isVeg: false,
    featured: false
  },
  {
    id: "rest_6",
    name: "The Pizza Craft",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop",
    rating: 4.7,
    cuisine: "Italian, Artisanal Pizza, Desserts",
    deliveryTime: "30-40 mins",
    deliveryFee: 39,
    distance: 2.9,
    offer: "30% OFF on gourmet pizzas",
    isVeg: false,
    featured: true
  },
  {
    id: "rest_7",
    name: "Burger Factory",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
    rating: 4.2,
    cuisine: "Gourmet Burgers, Fast Food, Shakes",
    deliveryTime: "25-30 mins",
    deliveryFee: 29,
    distance: 2.1,
    offer: "Flat 20% OFF",
    isVeg: false,
    featured: false
  },
  {
    id: "rest_8",
    name: "Chai Tapri & Snacks",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop",
    rating: 4.5,
    cuisine: "Beverages, Street Food, Snacks",
    deliveryTime: "15-20 mins",
    deliveryFee: 15,
    distance: 0.8,
    offer: "Complimentary Cookie on ₹99+",
    isVeg: true,
    featured: false
  },
  {
    id: "rest_9",
    name: "Organic Greens & Salads",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
    rating: 4.6,
    cuisine: "Healthy, Salads, Low Calorie, High Protein",
    deliveryTime: "25-35 mins",
    deliveryFee: 39,
    distance: 3.5,
    offer: "15% OFF on Fitness Bowls",
    isVeg: true,
    featured: true
  },
  {
    id: "rest_10",
    name: "Sweet Bengal",
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600&auto=format&fit=crop",
    rating: 4.9,
    cuisine: "Bengali Sweets, Indian Desserts, Pure Veg",
    deliveryTime: "15-25 mins",
    deliveryFee: 19,
    distance: 1.5,
    offer: "Buy 10pcs Get 2pcs Free",
    isVeg: true,
    featured: true
  }
];

export const initialMenuItems = [
  // rest_1: The Royal Biryani & Kabab
  {
    id: "menu_1",
    restaurantId: "rest_1",
    name: "Special Lucknowi Chicken Dum Biryani",
    description: "Slow-cooked fragrant basmati rice with succulent chicken pieces and royal spices.",
    price: 349,
    discountPrice: 289,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.9,
    isBestseller: true,
    category: "Biryani"
  },
  {
    id: "menu_2",
    restaurantId: "rest_1",
    name: "Paneer Nawabi Tikka Biryani",
    description: "Juicy paneer cubes cooked in Nawabi masala layered with aromatic basmati rice.",
    price: 319,
    discountPrice: 269,
    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.7,
    isBestseller: false,
    category: "Biryani"
  },
  {
    id: "menu_3",
    restaurantId: "rest_1",
    name: "Murgh Malai Kabab (6 Pcs)",
    description: "Chicken breast pieces marinated in cream, cheese, and cardamom, grilled to perfection.",
    price: 289,
    discountPrice: 249,
    image: "https://images.unsplash.com/photo-1628243342717-9c7f309895e6?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.8,
    isBestseller: true,
    category: "Kababs"
  },
  {
    id: "menu_4",
    restaurantId: "rest_1",
    name: "Garlic Garlic Naan",
    description: "Soft Indian flatbread topped with minced garlic and butter.",
    price: 79,
    discountPrice: 69,
    image: "https://images.unsplash.com/photo-1608039829572-78524f79c4c7?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.6,
    isBestseller: false,
    category: "Breads"
  },
  {
    id: "menu_5",
    restaurantId: "rest_1",
    name: "Butter Chicken Masala",
    description: "Tandoori chicken pulled pieces in rich creamy tomato and butter gravy.",
    price: 329,
    discountPrice: 289,
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.9,
    isBestseller: true,
    category: "Main Course"
  },

  // rest_2: Dakshin Delights
  {
    id: "menu_6",
    restaurantId: "rest_2",
    name: "Ghee Roast Masala Dosa",
    description: "Crispy rice crepe cooked in pure desi ghee with potato masala filling. Served with sambar and chutneys.",
    price: 149,
    discountPrice: 129,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.8,
    isBestseller: true,
    category: "Dosa"
  },
  {
    id: "menu_7",
    restaurantId: "rest_2",
    name: "Steamed Button Idli (12 Pcs)",
    description: "Mini fluffy idlis dipped in spicy sambar and topped with pure ghee.",
    price: 119,
    discountPrice: 99,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.7,
    isBestseller: true,
    category: "Idli"
  },
  {
    id: "menu_8",
    restaurantId: "rest_2",
    name: "Onion Rava Masala Dosa",
    description: "Crispy, lacy semolina crepe with chopped onions and potato filling.",
    price: 169,
    discountPrice: 149,
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.5,
    isBestseller: false,
    category: "Dosa"
  },
  {
    id: "menu_9",
    restaurantId: "rest_2",
    name: "Filter Coffee",
    description: "Traditional South Indian frothy chicory-blended milk coffee.",
    price: 69,
    discountPrice: 59,
    image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.9,
    isBestseller: true,
    category: "Beverages"
  },
  {
    id: "menu_10",
    restaurantId: "rest_2",
    name: "Crispy Medu Vada (2 Pcs)",
    description: "Deep-fried lentil savory donuts served with hot sambar and fresh coconut chutney.",
    price: 99,
    discountPrice: 89,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.6,
    isBestseller: false,
    category: "Snacks"
  },

  // rest_3: Chowringhee Junction
  {
    id: "menu_11",
    restaurantId: "rest_3",
    name: "Double Chicken Double Egg Roll",
    description: "Flaky paratha layered with double egg, stuffed with lemon-spiced chicken tikkas and onions.",
    price: 169,
    discountPrice: 139,
    image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.5,
    isBestseller: true,
    category: "Rolls"
  },
  {
    id: "menu_12",
    restaurantId: "rest_3",
    name: "Paneer Tikka Roll",
    description: "Soft paratha roll stuffed with spiced cottage cheese cubes, bell peppers and mint chutney.",
    price: 139,
    discountPrice: 119,
    image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.4,
    isBestseller: false,
    category: "Rolls"
  },
  {
    id: "menu_13",
    restaurantId: "rest_3",
    name: "Kolkata Style Chicken Biryani",
    description: "Fragrant biryani characterized by the iconic boiled egg and spiced soft potato.",
    price: 299,
    discountPrice: 249,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.6,
    isBestseller: true,
    category: "Biryani"
  },

  // rest_4: Punjab Express
  {
    id: "menu_14",
    restaurantId: "rest_4",
    name: "Amritsari Chole Bhature",
    description: "Fluffy bhaturas served with spiced chickpea curry, pickle, and onions. True Punjabi style.",
    price: 189,
    discountPrice: 159,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.7,
    isBestseller: true,
    category: "Chole Bhature"
  },
  {
    id: "menu_15",
    restaurantId: "rest_4",
    name: "Premium North Indian Veg Thali",
    description: "Dal Makhani, Shahi Paneer, Mix Veg, Raita, Jeera Rice, 2 Butter Roti, Salad and Sweet.",
    price: 299,
    discountPrice: 249,
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.8,
    isBestseller: true,
    category: "Thali"
  },
  {
    id: "menu_16",
    restaurantId: "rest_4",
    name: "Dal Makhani & Butter Naan Combo",
    description: "Creamy slow-cooked black lentils served with a fresh butter naan.",
    price: 199,
    discountPrice: 169,
    image: "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.6,
    isBestseller: false,
    category: "Combos"
  },

  // rest_5: Momo Land & Dimsum
  {
    id: "menu_17",
    restaurantId: "rest_5",
    name: "Steamed Chicken Momo (8 Pcs)",
    description: "Juicy minced chicken dumplings served with garlic-red chili dipping chutney.",
    price: 149,
    discountPrice: 119,
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.6,
    isBestseller: true,
    category: "Momos"
  },
  {
    id: "menu_18",
    restaurantId: "rest_5",
    name: "Kurkure Paneer Momo (6 Pcs)",
    description: "Crunchy fried dumplings stuffed with spiced cottage cheese, dipped in cornflakes batter.",
    price: 169,
    discountPrice: 139,
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.5,
    isBestseller: true,
    category: "Momos"
  },

  // rest_6: The Pizza Craft
  {
    id: "menu_19",
    restaurantId: "rest_6",
    name: "Tandoori Paneer Craft Pizza (Medium)",
    description: "Spicy paneer, onions, capsicum, and green chilies loaded with mozzarella cheese.",
    price: 399,
    discountPrice: 329,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.8,
    isBestseller: true,
    category: "Pizzas"
  },
  {
    id: "menu_20",
    restaurantId: "rest_6",
    name: "Fiery Chicken Tikka Pizza (Medium)",
    description: "Succulent chicken tikka, red paprika, jalapeno, and double cheese toppings.",
    price: 449,
    discountPrice: 379,
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.9,
    isBestseller: true,
    category: "Pizzas"
  },

  // rest_7: Burger Factory
  {
    id: "menu_21",
    restaurantId: "rest_7",
    name: "Crispy Double Veg Patty Burger",
    description: "Double crispy mixed-veg patties, melting cheese slice, pickles, and dynamic sauce.",
    price: 149,
    discountPrice: 129,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.3,
    isBestseller: true,
    category: "Burgers"
  },
  {
    id: "menu_22",
    restaurantId: "rest_7",
    name: "Ultimate Grilled Chicken Burger",
    description: "Juicy flame-grilled chicken breast, cheese, tomatoes, lettuce, and smokehouse BBQ sauce.",
    price: 199,
    discountPrice: 169,
    image: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.5,
    isBestseller: true,
    category: "Burgers"
  },

  // rest_8: Chai Tapri & Snacks
  {
    id: "menu_23",
    restaurantId: "rest_8",
    name: "Kulhad Masala Chai (2 Servings)",
    description: "Freshly brewed milk tea with ginger, cardamom, and secret spices served in traditional earthen cups.",
    price: 89,
    discountPrice: 69,
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.9,
    isBestseller: true,
    category: "Chai"
  },
  {
    id: "menu_24",
    restaurantId: "rest_8",
    name: "Spicy Vada Pav (2 Pcs)",
    description: "The classic Mumbai street burger. Spiced potato fritter inside fresh pav with garlic dry chutney.",
    price: 79,
    discountPrice: 59,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.8,
    isBestseller: true,
    category: "Snacks"
  },

  // rest_9: Organic Greens & Salads
  {
    id: "menu_25",
    restaurantId: "rest_9",
    name: "High Protein Paneer Quinoa Salad",
    description: "Fresh organic lettuce, paneer cubes, boiled quinoa, bell peppers, honey-lime vinaigrette.",
    price: 249,
    discountPrice: 199,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.7,
    isBestseller: true,
    category: "Salads"
  },
  {
    id: "menu_26",
    restaurantId: "rest_9",
    name: "Keto Friendly Grilled Chicken Bowl",
    description: "Herb-marinated chicken breast, avocado mash, roasted broccoli, eggs, and light olive drizzle.",
    price: 299,
    discountPrice: 259,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    isVeg: false,
    rating: 4.8,
    isBestseller: true,
    category: "Salads"
  },

  // rest_10: Sweet Bengal
  {
    id: "menu_27",
    restaurantId: "rest_10",
    name: "Saffron Kesar Rasgulla (4 Pcs)",
    description: "Spongy cottage cheese balls sweetened and steeped in fragrant saffron syrup.",
    price: 159,
    discountPrice: 129,
    image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.9,
    isBestseller: true,
    category: "Sweets"
  },
  {
    id: "menu_28",
    restaurantId: "rest_10",
    name: "Traditional Baked Nolen Gur Sandesh",
    description: "Baked condensed milk sweet flavored with fresh date palm jaggery.",
    price: 199,
    discountPrice: 169,
    image: "https://images.unsplash.com/photo-1601356616077-695728ecf769?q=80&w=600&auto=format&fit=crop",
    isVeg: true,
    rating: 4.8,
    isBestseller: false,
    category: "Sweets"
  }
];

export const initialGroceryStores = [
  {
    id: "store_1",
    name: "AHAAR Fresh Mart",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop",
    rating: 4.7,
    deliveryTime: "10-15 mins",
    deliveryFee: 15,
    distance: 0.9,
    offer: "Flat 20% OFF on vegetables",
    featured: true
  },
  {
    id: "store_2",
    name: "Daily Needs Grocery",
    image: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=600&auto=format&fit=crop",
    rating: 4.5,
    deliveryTime: "15-20 mins",
    deliveryFee: 19,
    distance: 1.4,
    offer: "Extra ₹40 Cashback",
    featured: false
  },
  {
    id: "store_3",
    name: "The Dairy & Bakery Co.",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
    rating: 4.8,
    deliveryTime: "10-12 mins",
    deliveryFee: 9,
    distance: 0.6,
    offer: "Freshly Baked Every Morning",
    featured: true
  },
  {
    id: "store_4",
    name: "Organic Earth Organics",
    image: "https://images.unsplash.com/photo-1543083503-4c924ebf1bec?q=80&w=600&auto=format&fit=crop",
    rating: 4.6,
    deliveryTime: "25-30 mins",
    deliveryFee: 29,
    distance: 2.5,
    offer: "10% OFF on organic pulses",
    featured: false
  },
  {
    id: "store_5",
    name: "Wellness Pharmacy & Personal Care",
    image: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?q=80&w=600&auto=format&fit=crop",
    rating: 4.4,
    deliveryTime: "20-25 mins",
    deliveryFee: 19,
    distance: 1.9,
    offer: "Upto 30% OFF on Baby Essentials",
    featured: true
  }
];

export const initialGroceryProducts = [
  // Fruits and Vegetables (store_1)
  {
    id: "gprod_1",
    storeId: "store_1",
    name: "Fresh Hybrid Tomato",
    brand: "Local Farms",
    weight: "1 kg",
    price: 49,
    discountPrice: 32,
    category: "Fruits & Vegetables",
    stock: 120,
    image: "https://images.unsplash.com/photo-1595855759920-86582396756a?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_2",
    storeId: "store_1",
    name: "Fresh Organic Onion",
    brand: "Local Farms",
    weight: "1 kg",
    price: 39,
    discountPrice: 28,
    category: "Fruits & Vegetables",
    stock: 150,
    image: "https://images.unsplash.com/photo-1508747703725-719777637510?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_3",
    storeId: "store_1",
    name: "Fresh Potato (Jyoti)",
    brand: "Local Farms",
    weight: "1 kg",
    price: 29,
    discountPrice: 19,
    category: "Fruits & Vegetables",
    stock: 200,
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_4",
    storeId: "store_1",
    name: "Fresh Cavendish Banana",
    brand: "AHAAR Farms",
    weight: "6 pcs",
    price: 49,
    discountPrice: 39,
    category: "Fruits & Vegetables",
    stock: 80,
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_5",
    storeId: "store_1",
    name: "Fresh Spinach (Palak)",
    brand: "Organic Greens",
    weight: "250 g",
    price: 25,
    discountPrice: 18,
    category: "Fruits & Vegetables",
    stock: 40,
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?q=80&w=300&auto=format&fit=crop"
  },

  // Dairy & Bread (store_3)
  {
    id: "gprod_6",
    storeId: "store_3",
    name: "Amul Pasteurised Butter",
    brand: "Amul",
    weight: "500 g",
    price: 275,
    discountPrice: 265,
    category: "Dairy",
    stock: 90,
    image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_7",
    storeId: "store_3",
    name: "Amul Taaza Toned Milk",
    brand: "Amul",
    weight: "1 L",
    price: 56,
    discountPrice: 56,
    category: "Dairy",
    stock: 300,
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_8",
    storeId: "store_3",
    name: "Mother Dairy Fresh Paneer",
    brand: "Mother Dairy",
    weight: "200 g",
    price: 90,
    discountPrice: 85,
    category: "Dairy",
    stock: 60,
    image: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_9",
    storeId: "store_3",
    name: "English Oven Brown Bread",
    brand: "English Oven",
    weight: "400 g",
    price: 50,
    discountPrice: 45,
    category: "Bread",
    stock: 45,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_10",
    storeId: "store_3",
    name: "Harvest Gold Atta Bread",
    brand: "Harvest Gold",
    weight: "450 g",
    price: 55,
    discountPrice: 49,
    category: "Bread",
    stock: 50,
    image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=300&auto=format&fit=crop"
  },

  // Snacks & Packaged (store_2)
  {
    id: "gprod_11",
    storeId: "store_2",
    name: "Maggi 2-Minute Masala Noodles",
    brand: "Nestle",
    weight: "280 g",
    price: 56,
    discountPrice: 52,
    category: "Instant Food",
    stock: 150,
    image: "https://images.unsplash.com/photo-1612966608997-30d411b4837d?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_12",
    storeId: "store_2",
    name: "Lay's India's Magic Masala Chips",
    brand: "Lay's",
    weight: "50 g",
    price: 20,
    discountPrice: 19,
    category: "Snacks",
    stock: 120,
    image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_13",
    storeId: "store_2",
    name: "Kurkure Masala Munch Crisp",
    brand: "Kurkure",
    weight: "82 g",
    price: 30,
    discountPrice: 28,
    category: "Snacks",
    stock: 110,
    image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_14",
    storeId: "store_2",
    name: "Coca-Cola Soft Drink",
    brand: "Coca-Cola",
    weight: "750 ml",
    price: 45,
    discountPrice: 40,
    category: "Beverages",
    stock: 140,
    image: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_15",
    storeId: "store_2",
    name: "Nescafe Classic Coffee",
    brand: "Nescafe",
    weight: "100 g",
    price: 320,
    discountPrice: 299,
    category: "Beverages",
    stock: 75,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=300&auto=format&fit=crop"
  },

  // Organic Earth (store_4)
  {
    id: "gprod_16",
    storeId: "store_4",
    name: "Organic Arhar Dal / Toor Dal",
    brand: "Organic Tattva",
    weight: "1 kg",
    price: 210,
    discountPrice: 189,
    category: "Instant Food",
    stock: 65,
    image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_17",
    storeId: "store_4",
    name: "Tata Salt Lite",
    brand: "Tata",
    weight: "1 kg",
    price: 45,
    discountPrice: 42,
    category: "Instant Food",
    stock: 130,
    image: "https://images.unsplash.com/photo-1610970881699-44a5587caa90?q=80&w=300&auto=format&fit=crop"
  },

  // Wellness & Care (store_5)
  {
    id: "gprod_18",
    storeId: "store_5",
    name: "Dettol Liquid Handwash Refill",
    brand: "Dettol",
    weight: "750 ml",
    price: 130,
    discountPrice: 115,
    category: "Personal Care",
    stock: 120,
    image: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_19",
    storeId: "store_5",
    name: "Colgate MaxFresh Toothpaste (Twin Pack)",
    brand: "Colgate",
    weight: "300 g",
    price: 220,
    discountPrice: 185,
    category: "Personal Care",
    stock: 100,
    image: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_20",
    storeId: "store_5",
    name: "Himalaya Gentle Baby Wipes",
    brand: "Himalaya",
    weight: "72 pcs",
    price: 195,
    discountPrice: 165,
    category: "Baby Care",
    stock: 80,
    image: "https://images.unsplash.com/photo-1515488042361-404e9250afef?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_21",
    storeId: "store_5",
    name: "Pampers Baby Dry Diapers (Medium)",
    brand: "Pampers",
    weight: "54 pcs",
    price: 799,
    discountPrice: 649,
    category: "Baby Care",
    stock: 50,
    image: "https://images.unsplash.com/photo-1515488042361-404e9250afef?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_22",
    storeId: "store_2",
    name: "Vim Dishwash Gel Lemon",
    brand: "Vim",
    weight: "500 ml",
    price: 125,
    discountPrice: 110,
    category: "Cleaning supplies",
    stock: 140,
    image: "https://images.unsplash.com/photo-1585676861184-a54a959fceb1?q=80&w=300&auto=format&fit=crop"
  },
  {
    id: "gprod_23",
    storeId: "store_2",
    name: "Surf Excel Easy Wash Detergent",
    brand: "Surf Excel",
    weight: "1 kg",
    price: 160,
    discountPrice: 145,
    category: "Cleaning supplies",
    stock: 90,
    image: "https://images.unsplash.com/photo-1585676861184-a54a959fceb1?q=80&w=300&auto=format&fit=crop"
  }
];

export const initialCoupons = [
  { code: "AHAAR60", discountPercent: 60, maxDiscount: 120, minOrder: 150, description: "60% off up to ₹120" },
  { code: "FREEFOOD", discountPercent: 100, maxDiscount: 150, minOrder: 300, description: "Flat ₹150 off on orders above ₹300" },
  { code: "GROCERY20", discountPercent: 20, maxDiscount: 200, minOrder: 500, description: "20% off up to ₹200 on Groceries" },
  { code: "STUDENTDEAL", discountPercent: 25, maxDiscount: 75, minOrder: 100, description: "Special 25% off for Students (No Min Cap)" }
];
