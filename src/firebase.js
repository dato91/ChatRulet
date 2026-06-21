import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Existing Firebase project configuration.
const firebaseConfig = {
  apiKey: "AIzaSyAH1bOmEmaTBt2yH0PTBLDAJpEanGcR8bw",
  authDomain: "ciber-portal.firebaseapp.com",
  projectId: "ciber-portal",
  storageBucket: "ciber-portal.firebasestorage.app",
  messagingSenderId: "697614196810",
  appId: "1:697614196810:web:7bccc97408b173c9cc46b3",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
