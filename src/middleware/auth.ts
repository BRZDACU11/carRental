import { Request, Response, NextFunction } from "express";
import { adminAuth, adminDb } from "../lib/firebase-admin.ts";
import { UserProfile } from "../types.ts";

export interface AuthRequest extends Request {
  user?: any; // Decoded ID Token content
  userProfile?: UserProfile;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Brak tokenu uwierzytelniającego" });
  }

  const token = authHeader.split("Bearer ")[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;

    // Retrieve or create the user profile document in Firestore database
    const db = adminDb;
    const userDocRef = db.collection("users").doc(decodedToken.uid);
    const docSnap = await userDocRef.get();

    let userProfile: UserProfile;

    if (!docSnap.exists) {
      // Auto-register user on first successful authenticated API call if missing in database
      const isFirstUserAdmin = decodedToken.email === "12905@student.pansim.edu.pl" || decodedToken.email?.endsWith("@carrental.admin"); // Admin conditions
      const newProfile: UserProfile = {
        uid: decodedToken.uid,
        email: decodedToken.email || "",
        name: decodedToken.name || decodedToken.email?.split("@")[0] || "Użytkownik",
        role: isFirstUserAdmin ? "admin" : "client",
        createdAt: new Date().toISOString(),
      };
      await userDocRef.set(newProfile);
      userProfile = newProfile;
      console.log(`Zarejestrowano nowego użytkownika (${newProfile.role}): ${newProfile.email}`);
    } else {
      userProfile = docSnap.data() as UserProfile;
    }

    req.userProfile = userProfile;
    next();
  } catch (error) {
    console.error("Express JWT security verification failed:", error);
    return res.status(401).json({ error: "Unauthorized: Niepoprawny lub wygasły token" });
  }
};

// Admin only middleware guard
export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<any> => {
  await requireAuth(req, res, () => {
    if (req.userProfile?.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Wyymagane uprawnienia administratora" });
    }
    next();
  });
};
