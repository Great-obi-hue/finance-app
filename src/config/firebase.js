// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { 
  initializeAuth, 
  getReactNativePersistence,
  getAuth
} from "firebase/auth";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAvWsmg4TzGHeL6cMhtFe8cvz-esclOpy4",
  authDomain: "finance-app-21bce.firebaseapp.com",
  projectId: "finance-app-21bce",
  storageBucket: "finance-app-21bce.firebasestorage.app",
  messagingSenderId: "348465925648",
  appId: "1:348465925648:web:c3a0643a436f41c4a14495",
  measurementId: "G-C98ZGT914B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (error) {
  auth = getAuth(app);
}

export { auth };

export const db = getFirestore(app);

export const storage = getStorage(app);

export default app;