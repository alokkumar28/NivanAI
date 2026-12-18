
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "nivanai-platform.firebaseapp.com",
  projectId: "nivanai-platform",
  storageBucket: "nivanai-platform.firebasestorage.app",
  messagingSenderId: "351144566457",
  appId: "1:351144566457:web:5845181469b80f60c98568",
};

const app = await initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
