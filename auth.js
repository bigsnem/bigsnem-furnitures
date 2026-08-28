import { auth } from './firebase.js';
import { signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.innerText = "";
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = 'admin.html';
    } catch (err) {
      console.error("Login error:", err);
      loginError.innerText = "Invalid credentials. Please verify your email and password.";
    }
  });
}

// Redirect if already logged in on login page
onAuthStateChanged(auth, (user) => {
  if (user && window.location.pathname.includes('login.html')) {
    window.location.href = 'admin.html';
  }
});
