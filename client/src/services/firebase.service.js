import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase (gracefully handle missing config in dev)
let app, auth;
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
} catch (error) {
  console.warn('Firebase not configured. Using mock auth for development.');
}

export { auth };

export const setupRecaptcha = (containerId) => {
  if (!auth) return null;
  try {
    window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
      size: 'invisible',
      callback: () => {},
    });
    return window.recaptchaVerifier;
  } catch (e) {
    console.warn('Recaptcha setup failed:', e);
    return null;
  }
};

export const sendOTP = async (phoneNumber, recaptchaVerifier) => {
  if (!auth) throw new Error('Firebase not configured');
  return signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
};

export const loginWithEmail = async (email, password) => {
  if (!auth) throw new Error('Firebase not configured');
  return signInWithEmailAndPassword(auth, email, password);
};

export const registerWithEmail = async (email, password) => {
  if (!auth) throw new Error('Firebase not configured');
  return createUserWithEmailAndPassword(auth, email, password);
};

export const logout = async () => {
  if (!auth) return;
  return signOut(auth);
};

export const onAuthChange = (callback) => {
  if (!auth) {
    // In dev without Firebase, simulate no user
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

export const getIdToken = async () => {
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken();
};
