import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC21t5uNftIUXYsriZK45NgKGa7BwWae5c",
  authDomain: "ai-study-planner-2a0e9.firebaseapp.com",
  projectId: "ai-study-planner-2a0e9",
  storageBucket: "ai-study-planner-2a0e9.firebasestorage.app",
  messagingSenderId: "896660485104",
  appId: "1:896660485104:web:0ad8ce8012875b37456335",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
