import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCAxyLa0iv3Gt56pSCmPL1YoekTW7quAkc",
  authDomain: "garage-simulation.firebaseapp.com",
  projectId: "garage-simulation",
  storageBucket: "garage-simulation.appspot.com",
  messagingSenderId: "258101790728",
  appId: "1:258101790728:web:5d66fdb7c61efd6cc5a9bd",
  measurementId: "G-4LYQ0WGQMY"
};

// Initialiser Firebase
const app = initializeApp(firebaseConfig);

// Services Firebase
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
