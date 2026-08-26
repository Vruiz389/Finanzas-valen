import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  addDoc,
  deleteDoc,
  orderBy,
  onSnapshot,
  Timestamp
} from "firebase/firestore";
import { firestore, isFirebaseConfigured } from "./firebase";
import { Movement, Pocket, Invoice, AppSettings, Debt, Investment } from "../types";

const USERS_COLLECTION = "users";
const MOVEMENTS_COLLECTION = "movements";
const POCKETS_COLLECTION = "pockets";
const DEBTS_COLLECTION = "debts";
const INVOICES_COLLECTION = "invoices";

export const firestoreService = {
  // --- USER SETTINGS ---
  async saveUserSettings(userId: string, settings: AppSettings) {
    if (!isFirebaseConfigured()) return;
    try {
      const userRef = doc(firestore, USERS_COLLECTION, userId);
      await setDoc(userRef, { ...settings, updatedAt: Timestamp.now() }, { merge: true });
    } catch (e) {
      console.warn("Firestore saveUserSettings skipped/error:", e);
    }
  },

  async getUserSettings(userId: string): Promise<AppSettings | null> {
    if (!isFirebaseConfigured()) return null;
    try {
      const userRef = doc(firestore, USERS_COLLECTION, userId);
      const snap = await getDoc(userRef);
      return snap.exists() ? snap.data() as AppSettings : null;
    } catch (e) {
      console.warn("Firestore getUserSettings error:", e);
      return null;
    }
  },

  // --- MOVEMENTS ---
  async saveMovement(userId: string, movement: Movement) {
    if (!isFirebaseConfigured()) return;
    try {
      const movementRef = doc(firestore, MOVEMENTS_COLLECTION, movement.id);
      await setDoc(movementRef, { ...movement, userId, updatedAt: Timestamp.now() });
    } catch (e) {
      console.warn("Firestore saveMovement error:", e);
    }
  },

  async getMovements(userId: string): Promise<Movement[]> {
    if (!isFirebaseConfigured()) return [];
    try {
      const q = query(
        collection(firestore, MOVEMENTS_COLLECTION),
        where("userId", "==", userId),
        orderBy("date", "desc")
      );
      const snap = await getDocs(q);
      return snap.docs.map(doc => doc.data() as Movement);
    } catch (e) {
      console.warn("Firestore getMovements error:", e);
      return [];
    }
  },

  // --- POCKETS ---
  async savePocket(userId: string, pocket: Pocket) {
    if (!isFirebaseConfigured()) return;
    try {
      const pocketRef = doc(firestore, POCKETS_COLLECTION, pocket.id);
      await setDoc(pocketRef, { ...pocket, userId, updatedAt: Timestamp.now() });
    } catch (e) {
      console.warn("Firestore savePocket error:", e);
    }
  },

  async getPockets(userId: string): Promise<Pocket[]> {
    if (!isFirebaseConfigured()) return [];
    try {
      const q = query(collection(firestore, POCKETS_COLLECTION), where("userId", "==", userId));
      const snap = await getDocs(q);
      return snap.docs.map(doc => doc.data() as Pocket);
    } catch (e) {
      console.warn("Firestore getPockets error:", e);
      return [];
    }
  },

  // --- REAL-TIME LISTENERS ---
  subscribeToMovements(userId: string, callback: (movements: Movement[]) => void) {
    if (!isFirebaseConfigured()) {
      return () => {};
    }
    try {
      const q = query(
        collection(firestore, MOVEMENTS_COLLECTION),
        where("userId", "==", userId),
        orderBy("date", "desc")
      );
      return onSnapshot(q, (snap) => {
        callback(snap.docs.map(doc => doc.data() as Movement));
      });
    } catch (e) {
      console.warn("Firestore subscribeToMovements error:", e);
      return () => {};
    }
  }
};

