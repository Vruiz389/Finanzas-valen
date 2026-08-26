import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  OAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { auth } from "./firebase";
import { AppUser } from "../types";

export const loginWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
};

export const loginWithApple = async () => {
  const provider = new OAuthProvider('apple.com');
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Apple", error);
    throw error;
  }
};

export const logout = () => signOut(auth);

export const subscribeToAuthChanges = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

export const mapFirebaseUserToAppUser = (user: FirebaseUser): AppUser => {
  const providerId = user.providerData[0]?.providerId;
  let provider: "google" | "local" | "apple" = "local";
  
  if (providerId === "google.com") provider = "google";
  else if (providerId === "apple.com") provider = "apple";

  return {
    email: user.email || "",
    name: user.displayName || "Usuario",
    avatarUrl: user.photoURL || undefined,
    provider
  };
};
