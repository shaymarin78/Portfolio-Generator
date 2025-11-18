// firebase-auth.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  addDoc,
  serverTimestamp,
  updateDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-analytics.js";

/* ---------- Firebase Config ---------- */
const firebaseConfig = {
  apiKey: "AIzaSyB1K6OWcqRcIaUhq5xWH1DGDw17vPvt86Q",
  authDomain: "my-portfolio-acc78.firebaseapp.com",
  projectId: "my-portfolio-acc78",
  storageBucket: "my-portfolio-acc78.firebasestorage.app",
  messagingSenderId: "150860237205",
  appId: "1:150860237205:web:d1a0ffb87ad4008aa60e9c",
  measurementId: "G-JMFW4ZQL9S"
};
/* ------------------------------------ */

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const db = getFirestore(app);

/**
 * registerUser(name, email, password)
 * 1️⃣ Creates Firebase Auth user
 * 2️⃣ Saves their info in Firestore under /users/{uid}
 */
export async function registerUser(name, email, password) {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;

    // Set display name in Auth
    await updateProfile(cred.user, { displayName: name }).catch(() => {});

    // Create Firestore user document
    await setDoc(doc(db, "users", uid), {
      name,
      email,
      createdAt: serverTimestamp()
    });

    return cred.user;
  } catch (error) {
    let message = "Registration failed. Please try again.";
    if (error.code === "auth/email-already-in-use") message = "Email already in use.";
    if (error.code === "auth/invalid-email") message = "Invalid email format.";
    if (error.code === "auth/weak-password") message = "Password should be at least 6 characters.";
    alert(message);
    throw error;
  }
}

/**
 * loginUser(email, password)
 * Adds friendly error messages
 */
export async function loginUser(email, password) {
  try {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user;
  } catch (error) {
    let message = "Login failed. Please try again.";
    if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password")
      message = "Invalid credentials. Please check your email or password.";
    if (error.code === "auth/user-not-found") message = "No account found with this email.";
    alert(message);
    throw error;
  }
}

/**
 * onAuthChange(callback)
 */
export function onAuthChange(cb) {
  return onAuthStateChanged(auth, cb);
}

/**
 * signOutUser()
 */
export async function signOutUser() {
  await signOut(auth);
}

/**
 * savePortfolio(uid, portfolioObj)
 * Stores generated portfolio data per user
 */
export async function savePortfolio(uid, portfolioObj) {
  if (!uid) throw new Error("No uid provided.");
  const portfoliosCollection = collection(db, "portfolios", uid, "entries");
  const docRef = await addDoc(portfoliosCollection, {
    ...portfolioObj,
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(db, "users", uid), {
    latestPortfolioId: docRef.id,
    latestPortfolioAt: serverTimestamp()
  }).catch(() => {});
  return docRef.id;
}

/**
 * Optional helpers
 */
export function getAuthInstance() {
  return auth;
}
export function getFirestoreInstance() {
  return db;
}
