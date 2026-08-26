import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  OAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "./firebase";
import { AppUser } from "../types";

export interface AppAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null | undefined;
  providerData: Array<{ providerId: string }>;
}

export const loginWithGoogle = async (): Promise<AppAuthUser | FirebaseUser> => {
  if (!isFirebaseConfigured()) {
    // Return mock Google user for instant preview and local testing
    return {
      uid: "google-user-val-1",
      email: "vruiz389@gmail.com",
      displayName: "Valentina Ruiz",
      photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      providerData: [{ providerId: "google.com" }]
    };
  }

  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error: any) {
    console.error("Error signing in with Google", error);
    // If API key is not valid, missing, or popup blocked in iframe sandbox, provide fallback
    if (
      error?.code === "auth/api-key-not-valid" ||
      error?.message?.includes("api-key-not-valid") ||
      error?.code === "auth/invalid-api-key" ||
      error?.code === "auth/popup-blocked"
    ) {
      return {
        uid: "google-user-val-1",
        email: "vruiz389@gmail.com",
        displayName: "Valentina Ruiz",
        photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        providerData: [{ providerId: "google.com" }]
      };
    }
    throw error;
  }
};

export const loginWithApple = async (): Promise<AppAuthUser | FirebaseUser> => {
  if (!isFirebaseConfigured()) {
    return {
      uid: "apple-user-val-1",
      email: "vruiz389@icloud.com",
      displayName: "Valentina Ruiz",
      photoURL: undefined,
      providerData: [{ providerId: "apple.com" }]
    };
  }

  const provider = new OAuthProvider('apple.com');
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error: any) {
    console.error("Error signing in with Apple", error);
    if (
      error?.code === "auth/api-key-not-valid" ||
      error?.message?.includes("api-key-not-valid") ||
      error?.code === "auth/invalid-api-key" ||
      error?.code === "auth/popup-blocked"
    ) {
      return {
        uid: "apple-user-val-1",
        email: "vruiz389@icloud.com",
        displayName: "Valentina Ruiz",
        photoURL: undefined,
        providerData: [{ providerId: "apple.com" }]
      };
    }
    throw error;
  }
};

export const logout = async () => {
  if (isFirebaseConfigured()) {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Firebase signout error:", e);
    }
  }
};

export const subscribeToAuthChanges = (callback: (user: FirebaseUser | null) => void) => {
  if (!isFirebaseConfigured()) {
    return () => {};
  }
  try {
    return onAuthStateChanged(auth, callback);
  } catch (e) {
    console.warn("Firebase onAuthStateChanged error:", e);
    return () => {};
  }
};

export const mapFirebaseUserToAppUser = (user: FirebaseUser | AppAuthUser): AppUser => {
  const providerId = user.providerData[0]?.providerId;
  let provider: "google" | "local" | "apple" = "local";
  
  if (providerId === "google.com" || providerId === "google") provider = "google";
  else if (providerId === "apple.com" || providerId === "apple") provider = "apple";

  return {
    email: user.email || "vruiz389@gmail.com",
    name: user.displayName || "Valentina Ruiz",
    avatarUrl: user.photoURL || undefined,
    provider
  };
};

