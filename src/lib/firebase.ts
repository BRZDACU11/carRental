import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Initialize Firebase client
const app = initializeApp(firebaseConfig);

// Initialize Firestore with Database ID from configuration
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initialize Authentication handlers
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

// Standard login helpers
export { signInWithPopup, signOut };

// Connection test helper for the platform
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test_connection", "ping"));
    console.log("Firebase connection verified and authenticated successfully.");
  } catch (error) {
    if (error instanceof Error && error.message.includes("offline")) {
      console.warn("Please check your network and Firebase configuration:", error.message);
    }
  }
}

testConnection();
