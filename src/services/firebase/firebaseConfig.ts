import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBXALpJxEV1uOS1zo-YXiD_PVA6AgMtPbk",
  authDomain: "opthohub.firebaseapp.com",
  projectId: "opthohub",
  storageBucket: "opthohub.firebasestorage.app",
  messagingSenderId: "495426100860",
  appId: "1:495426100860:web:39a50ae9fc0cb43a2633f9",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);