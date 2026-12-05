import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCcieTxfvEyHUnC676bkjlQ_q3G1HTLJeM",
  authDomain: "exploreke-a50d4.firebaseapp.com",
  projectId: "exploreke-a50d4",
  storageBucket: "exploreke-a50d4.firebasestorage.app",
  messagingSenderId: "185651875404",
  appId: "1:185651875404:web:c4a612735c16eb934eaee9",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
