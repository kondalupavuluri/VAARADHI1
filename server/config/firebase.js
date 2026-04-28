import admin from 'firebase-admin';
import dotenv from 'dotenv';
dotenv.config();

let firebaseApp;

const initFirebase = () => {
  if (firebaseApp) return firebaseApp;

  try {
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
    console.log('✅ Firebase Admin initialized');
  } catch (error) {
    console.error('❌ Firebase Admin init failed:', error.message);
    console.warn('⚠️  Running without Firebase verification (dev mode)');
  }

  return firebaseApp;
};

export const verifyFirebaseToken = async (token) => {
  try {
    initFirebase();
    const decoded = await admin.auth().verifyIdToken(token);
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

export default initFirebase;
