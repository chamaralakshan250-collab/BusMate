import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage'; // අලුතින් එක් කළා
import { initializeApp } from "firebase/app";
import { getReactNativePersistence, initializeAuth } from 'firebase/auth'; // වෙනස් කළා
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {

  apiKey: "AIzaSyDbUBUu1rEicUtrDeiJD-7dQYgw7EYYXfw",
  authDomain: "myapp-185be.firebaseapp.com",
  databaseURL: "https://myapp-185be-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "myapp-185be",
  storageBucket: "myapp-185be.firebasestorage.app",
  messagingSenderId: "90285986381",
  appId: "1:90285986381:web:f0da04cd4681293107c204"

};

const app = initializeApp(firebaseConfig);

// Auth එක පාවිච්චි කරන්නේ මෙහෙමයි (Memory වෙනුවට Storage පාවිච්චි කරන්න)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app);
export const storage = getStorage(app);