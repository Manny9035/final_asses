import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Your actual Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAQ4FflWI-aYO8lmJTpyzT5Oe-_5WCmq2g",
  authDomain: "hotel-a579c.firebaseapp.com",
  projectId: "hotel-a579c",
  storageBucket: "hotel-a579c.firebasestorage.app",
  messagingSenderId: "1085605997767",
  appId: "1:1085605997767:web:9e98030317307f5fee22e2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication with persistence
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// Initialize Cloud Firestore
const db = getFirestore(app);

console.log('Firebase initialized successfully');

export { auth, db };
export default app;