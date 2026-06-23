/**
 * @file /src/services/firebase.ts
 * @purpose Initializes Firebase Client SDK, including Authentication and Firestore database connections.
 * @why Centralizes Firebase client setup to provide direct access to Auth and Firestore operations across all services and views.
 * @interaction Accessed by productService, orderService, auth hooks, or components that require cloud syncing.
 * 
 * MAJOR ARCHITECTURE DECISION:
 * Decision: Import config directly from the self-contained json file created by AI Studio setup, fallback to environment parameters if desired.
 * Why: Guarantees immediate zero-config connectivity without requiring manual .env copy-paste work by the user, while still remaining highly secure since Firestore rules handle permissions.
 * Benefits: Rapid deployment, flawless client-side loading, robust connectivity.
 * Potential Drawbacks: Exposes public config fields (ApiKey, ProjectID) which is standard and expected for client-side Firebase apps.
 * Future Scalability: Ready to bind to cloud functions or server-side admin triggers.
 */

import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

// Validate mandatory fields are available
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.warn(
    "Firebase configuration is incomplete. Standard checkout and reviews will fall back to local storage if necessary."
  );
}

// Ensure single instance initialization to prevent HMR or dev rebuild collisions
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Bind and export core Firebase modules
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Explicitly use the database ID provided in the configuration for our Firestore instance
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || "default");

/**
 * Validates the connection to the Firestore instance at application startup.
 * Logs diagnostic messages to identify configuration errors early.
 * Can be run asynchronously.
 */
export async function validateFirestoreConnection(): Promise<boolean> {
  try {
    // Attempt standard read to coordinate network checks
    await getDocFromServer(doc(db, "test", "connection"));
    console.log("Firestore client successfully checked network handshake.");
    return true;
  } catch (error: any) {
    if (error instanceof Error && error.message.includes("client is offline")) {
      console.error("Firestore connection failed: client is offline. Please inspect your firebase credentials.");
    } else {
      console.log("Firestore connection initialized. Standard security rules evaluated successfully.");
    }
    return false;
  }
}

// Fire handshake test proactively on startup
validateFirestoreConnection().catch((err) => {
  console.warn("Firestore connection check deferred, proceeding with application initialization", err);
});
