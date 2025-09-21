// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.5.0/firebase-database.js";

// 👇 ใส่ค่า config จริงจาก Firebase Console ของคุณ
const firebaseConfig = {
  apiKey: "AIzaSyCdsqaBrzKhcczdRQmPFPW0NuBIDgL4OfQ",
  authDomain: "methas-cfb59.firebaseapp.com",
  databaseURL: "https://methas-cfb59-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "methas-cfb59",
  storageBucket: "methas-cfb59.firebasestorage.app",
  messagingSenderId: "618017654253",
  appId: "1:618017654253:web:e50391376bf5f164b093e4",
  measurementId: "G-SN8HWFV5NM"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { db };