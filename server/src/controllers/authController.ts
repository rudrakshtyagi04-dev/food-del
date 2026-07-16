import { Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import axios from "axios";
import { db } from "../services/db";
import { AuthenticatedRequest } from "../middleware/auth";

const JWT_SECRET = process.env.JWT_SECRET || "ahaar_secret_key_2026_super_secure";

// Helper to generate and set cookie token
const sendTokenResponse = (user: any, statusCode: number, res: Response, message: string) => {
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: "30d"
  });

  const isProduction = process.env.NODE_ENV === "production";
  const cookieOptions = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? ("none" as const) : ("lax" as const)
  };

  res.cookie("token", token, cookieOptions);

  // Return user without password
  const { password, ...userWithoutPassword } = user;

  return res.status(statusCode).json({
    success: true,
    message,
    token,
    data: userWithoutPassword
  });
};

export async function register(req: AuthenticatedRequest, res: Response) {
  try {
    const { fullName, email, mobile, password, role, onboardingData } = req.body;

    if (!fullName || !email || !mobile || !password) {
      return res.status(400).json({ success: false, message: "Please provide all required fields." });
    }

    // Check if user already exists
    const existingUser = await db.users.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "A user with this email already exists." });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const selectedRole = role || "customer";
    const user = await db.users.create({
      fullName,
      email,
      mobile,
      password: hashedPassword,
      role: selectedRole,
      preferences: { vegetarian: false, vegan: false, dietary: "" }
    });

    // Handle role-specific onboarding profiles
    if (selectedRole === "restaurant_owner" && onboardingData) {
      await db.restaurants.create({
        ownerId: user.id,
        name: onboardingData.restaurantName || `${fullName}'s Kitchen`,
        image: onboardingData.image || "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
        cuisine: onboardingData.cuisineTypes || "Indian, Fast Food",
        address: onboardingData.address || "Main Market, Sector 12",
        openingTime: onboardingData.openingTime || "09:00 AM",
        closingTime: onboardingData.closingTime || "11:00 PM",
        fssai: onboardingData.fssai || "12345678901234",
        isOpen: false // Starts closed until approved/onboarded fully
      });
    } else if (selectedRole === "grocery_owner" && onboardingData) {
      await db.groceryStores.create({
        ownerId: user.id,
        name: onboardingData.storeName || `${fullName}'s Fresh Store`,
        image: onboardingData.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop",
        address: onboardingData.address || "Sector 10 Plaza",
        openingTime: onboardingData.openingTime || "07:00 AM",
        closingTime: onboardingData.closingTime || "10:00 PM",
        isOpen: false
      });
    }

    return sendTokenResponse(user, 201, res, "Account registered successfully.");
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function login(req: AuthenticatedRequest, res: Response) {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Please provide email and password." });
    }

    const user = await db.users.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials. User does not exist." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials. Password incorrect." });
    }

    if (!user.active) {
      return res.status(403).json({ success: false, message: "This account has been suspended by an admin." });
    }

    const roleMap: Record<string, string> = {
      customer: "Customer",
      delivery_partner: "Delivery Partner",
      restaurant_owner: "Restaurant Owner",
      grocery_owner: "Grocery Owner",
      admin: "Admin"
    };

    let loginMessage = "Logged in successfully.";
    if (role && user.role !== role) {
      const requestedRoleName = roleMap[role] || role;
      const actualRoleName = roleMap[user.role] || user.role;
      loginMessage = `Logged in successfully as ${actualRoleName} (auto-redirecting from ${requestedRoleName}).`;
    }

    return sendTokenResponse(user, 200, res, loginMessage);
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function logout(req: AuthenticatedRequest, res: Response) {
  res.cookie("token", "none", {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
    secure: true,
    sameSite: "none" as const
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully."
  });
}

export async function getMe(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: "Unauthorized." });
    }

    const user = await db.users.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const { password, ...userWithoutPassword } = user;
    return res.status(200).json({
      success: true,
      data: userWithoutPassword
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response) {
  try {
    const { fullName, mobile, preferences } = req.body;
    const userId = req.user!.id;

    const user = await db.users.findByIdAndUpdate(userId, {
      fullName,
      mobile,
      preferences
    });

    const { password, ...userWithoutPassword } = user;
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: userWithoutPassword
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Addresses
export async function getAddresses(req: AuthenticatedRequest, res: Response) {
  try {
    const addresses = await db.addresses.find({ userId: req.user!.id });
    return res.status(200).json({ success: true, data: addresses });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function addAddress(req: AuthenticatedRequest, res: Response) {
  try {
    const { title, addressLine, landmark, city, lat, lng } = req.body;
    if (!title || !addressLine || !city) {
      return res.status(400).json({ success: false, message: "Please fill in title, address line and city." });
    }

    const address = await db.addresses.create({
      userId: req.user!.id,
      title,
      addressLine,
      landmark,
      city,
      lat: lat || 28.4595,
      lng: lng || 77.0266
    });

    return res.status(201).json({ success: true, message: "Address added successfully.", data: address });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteAddress(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    await db.addresses.findByIdAndDelete(id);
    return res.status(200).json({ success: true, message: "Address deleted successfully." });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Reset Password UI Mock flow
export async function forgotPassword(req: AuthenticatedRequest, res: Response) {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: "Please provide an email address." });
  }
  const user = await db.users.findOne({ email });
  if (!user) {
    return res.status(404).json({ success: false, message: "No account found with this email." });
  }
  return res.status(200).json({
    success: true,
    message: "Password reset instructions sent. Please check your email inbox (Demo flow)."
  });
}

export async function resetPassword(req: AuthenticatedRequest, res: Response) {
  const { password, token } = req.body;
  if (!password) {
    return res.status(400).json({ success: false, message: "Please provide a new password." });
  }
  return res.status(200).json({
    success: true,
    message: "Your password has been reset successfully. You can now log in."
  });
}

export async function getGoogleAuthUrl(req: AuthenticatedRequest, res: Response) {
  try {
    const { role } = req.query;
    const clientId = process.env.GOOGLE_CLIENT_ID;
    
    if (!clientId) {
      return res.json({ success: true, configured: false });
    }

    const appUrl = process.env.APP_URL || "http://localhost:3000";
    const redirectUri = `${appUrl}/api/auth/google/callback`;
    
    // Pass selected role in the standard OAuth state parameter
    const state = JSON.stringify({ role: role || "customer" });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      access_type: "offline",
      prompt: "consent"
    });

    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    return res.json({ success: true, configured: true, url: googleAuthUrl });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function googleCallback(req: AuthenticatedRequest, res: Response) {
  try {
    const { code, state } = req.query;
    if (!code) {
      return res.status(400).send("Authorization code missing.");
    }

    let selectedRole = "customer";
    if (state) {
      try {
        const parsedState = JSON.parse(state as string);
        if (parsedState.role) {
          selectedRole = parsedState.role;
        }
      } catch (e) {
        // Fallback if not stringified JSON
        selectedRole = (state as string).includes("role:") 
          ? (state as string).split("role:")[1] 
          : "customer";
      }
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const appUrl = process.env.APP_URL || "http://localhost:3000";
    const redirectUri = `${appUrl}/api/auth/google/callback`;

    // 1. Exchange authorization code for tokens
    const tokenResponse = await axios.post("https://oauth2.googleapis.com/token", {
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code"
    });

    const { access_token } = tokenResponse.data;

    // 2. Fetch user information from google
    const userResponse = await axios.get("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    const { email, name, picture } = userResponse.data;

    if (!email) {
      return res.status(400).send("Could not retrieve email from Google accounts.");
    }

    // 3. Find or create user
    let user = await db.users.findOne({ email });
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(Math.random().toString(36).substring(2, 15), salt);
      
      user = await db.users.create({
        fullName: name || "Google User",
        email,
        mobile: "+91 00000 00000",
        password: hashedPassword,
        role: selectedRole,
        preferences: { vegetarian: false, vegan: false, dietary: "" }
      });

      // Handle role-specific onboarding profiles
      if (selectedRole === "restaurant_owner") {
        await db.restaurants.create({
          ownerId: user.id,
          name: `${name || "Google User"}'s Kitchen`,
          image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
          cuisine: "Indian, Fast Food",
          address: "Main Market, Sector 12",
          openingTime: "09:00 AM",
          closingTime: "11:00 PM",
          fssai: "12345678901234",
          isOpen: true
        });
      } else if (selectedRole === "grocery_owner") {
        await db.groceryStores.create({
          ownerId: user.id,
          name: `${name || "Google User"}'s Fresh Store`,
          image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop",
          address: "Sector 10 Plaza",
          openingTime: "07:00 AM",
          closingTime: "10:00 PM",
          isOpen: true
        });
      }
    } else {
      // If user exists, optionally update active portal role if compatible, or keep registered role
    }

    // Set cookie response and close the popup window with success postMessage
    const JWT_SECRET_KEY = process.env.JWT_SECRET || "ahaar_secret_key_2026_super_secure";
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET_KEY, {
      expiresIn: "30d"
    });

    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = {
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? ("none" as const) : ("lax" as const)
    };

    res.cookie("token", token, cookieOptions);

    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', token: '${token}' }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Authentication successful! This window should close automatically.</p>
        </body>
      </html>
    `);

  } catch (error: any) {
    console.error("Error in Google Auth callback:", error);
    res.status(500).send(`Authentication failed: ${error.message}`);
  }
}

export async function simulateGoogleLogin(req: AuthenticatedRequest, res: Response) {
  try {
    const { email, name, role } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Please provide simulated email address." });
    }

    const selectedRole = role || "customer";

    let user = await db.users.findOne({ email });
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(Math.random().toString(36).substring(2, 15), salt);
      
      user = await db.users.create({
        fullName: name || "Google User",
        email,
        mobile: "+91 99999 99999",
        password: hashedPassword,
        role: selectedRole,
        preferences: { vegetarian: false, vegan: false, dietary: "" }
      });

      // Handle role-specific onboarding profiles
      if (selectedRole === "restaurant_owner") {
        await db.restaurants.create({
          ownerId: user.id,
          name: `${name || "Google User"}'s Kitchen`,
          image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop",
          cuisine: "Indian, Fast Food",
          address: "Main Market, Sector 12",
          openingTime: "09:00 AM",
          closingTime: "11:00 PM",
          fssai: "12345678901234",
          isOpen: true
        });
      } else if (selectedRole === "grocery_owner") {
        await db.groceryStores.create({
          ownerId: user.id,
          name: `${name || "Google User"}'s Fresh Store`,
          image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop",
          address: "Sector 10 Plaza",
          openingTime: "07:00 AM",
          closingTime: "10:00 PM",
          isOpen: true
        });
      }
    } else {
      // Auto-adapt to their actual registered role if they chose a different one
      if (selectedRole && user.role !== selectedRole) {
        const roleMap: Record<string, string> = {
          customer: "Customer",
          delivery_partner: "Delivery Partner",
          restaurant_owner: "Restaurant Owner",
          grocery_owner: "Grocery Owner",
          admin: "Admin"
        };
        const requestedRoleName = roleMap[selectedRole] || selectedRole;
        const actualRoleName = roleMap[user.role] || user.role;
        console.log(`Auto-switching simulation role from ${requestedRoleName} to registered ${actualRoleName} role.`);
      }
    }

    return sendTokenResponse(user, 200, res, "Successfully signed in via Google Identity Services.");
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
}
