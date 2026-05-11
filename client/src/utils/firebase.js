
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "examnotes-684d1.firebaseapp.com",
  projectId: "examnotes-684d1",
  storageBucket: "examnotes-684d1.firebasestorage.app",
  messagingSenderId: "199164698602",
  appId: "1:199164698602:web:feb285efbf0ddff45c5c93"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()
provider.setCustomParameters({
  prompt: "select_account"
})

export {auth , provider}