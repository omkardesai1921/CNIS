// Firebase configuration for CNIS
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration for CNIS - Tribal Maharashtra
const firebaseConfig = {
    apiKey: "AIzaSyBc3DgRZbdRItzuqMGzTAyE6Bfpl0tvEwQ",
    authDomain: "cnis-tribal-maharashtra.firebaseapp.com",
    projectId: "cnis-tribal-maharashtra",
    storageBucket: "cnis-tribal-maharashtra.firebasestorage.app",
    messagingSenderId: "898561684864",
    appId: "1:898561684864:web:43a73eeebce9a9f8b07d65",
    measurementId: "G-5TK4F8HY6G"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and Firestore
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
