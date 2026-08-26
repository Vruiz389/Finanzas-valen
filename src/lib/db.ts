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
import { firestore } from "./firebase";
import { Movement, Pocket, Invoice, AppSettings, Debt, Investment } from "../types";

const USERS_COLLECTION = "users";
const MOVEMENTS_COLLECTION = "movements";
const POCKETS_COLLECTION = "pockets";
const DEBTS_COLLECTION = "debts";
const INVOICES_COLLECTION = "invoices";

export const firestoreService = {
  // --- USER SETTINGS ---
  async saveUserSettings(userId: string, settings: AppSettings) {
    const userRef = doc(firestore, USERS_COLLECTION, userId);
    await setDoc(userRef, { ...settings, updatedAt: Timestamp.now() }, { merge: true });
  },

  async getUserSettings(userId: string): Promise<AppSettings | null> {
    const userRef = doc(firestore, USERS_COLLECTION, userId);
    const snap = await getDoc(userRef);
    return snap.exists() ? snap.data() as AppSettings : null;
  },

  // --- MOVEMENTS ---
  async saveMovement(userId: string, movement: Movement) {
    const movementRef = doc(firestore, MOVEMENTS_COLLECTION, movement.id);
    await setDoc(movementRef, { ...movement, userId, updatedAt: Timestamp.now() });
  },

  async getMovements(userId: string): Promise<Movement[]> {
    const q = query(
      collection(firestore, MOVEMENTS_COLLECTION),
      where("userId", "==", userId),
      orderBy("date", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map(doc => doc.data() as Movement);
  },

  // --- POCKETS ---
  async savePocket(userId: string, pocket: Pocket) {
    const pocketRef = doc(firestore, POCKETS_COLLECTION, pocket.id);
    await setDoc(pocketRef, { ...pocket, userId, updatedAt: Timestamp.now() });
  },

  async getPockets(userId: string): Promise<Pocket[]> {
    const q = query(collection(firestore, POCKETS_COLLECTION), where("userId", "==", userId));
    const snap = await getDocs(q);
    return snap.docs.map(doc => doc.data() as Pocket);
  },

  // --- REAL-TIME LISTENERS (Optional implementation example) ---
  subscribeToMovements(userId: string, callback: (movements: Movement[]) => void) {
    const q = query(
      collection(firestore, MOVEMENTS_COLLECTION),
      where("userId", "==", userId),
      orderBy("date", "desc")
    );
    return onSnapshot(q, (snap) => {
      callback(snap.docs.map(doc => doc.data() as Movement));
    });
  }
};
