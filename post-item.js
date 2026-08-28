import { auth, db } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

onAuthStateChanged(auth, (user) => {
  if (!user) window.location.href = 'login.html';
});

const postForm = document.getElementById('postForm');
const postStatus = document.getElementById('postStatus');

if (postForm) {
  postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    postStatus.innerText = "Publishing product...";

    const title = document.getElementById('postTitle').value;
    const price = Number(document.getElementById('postPrice').value);
    const category = document.getElementById('postCategory').value;
    const description = document.getElementById('postDescription').value;
    const image = document.getElementById('postImage').value;
    const imagesRaw = document.getElementById('postImages').value;
    const availability = document.getElementById('postAvailability').value;
    const featured = document.getElementById('postFeatured').checked;

    let images = [];
    if (imagesRaw.trim() !== '') {
      images = imagesRaw.split(',').map(s => s.trim());
    }

    try {
      await addDoc(collection(db, "products"), {
        title,
        price,
        category,
        description,
        image,
        images,
        availability,
        featured,
        createdAt: serverTimestamp()
      });

      postStatus.innerText = "Product published successfully!";
      setTimeout(() => {
        window.location.href = 'admin.html';
      }, 1200);
    } catch (err) {
      console.error("Error adding product:", err);
      postStatus.style.color = "var(--danger)";
      postStatus.innerText = "Failed to publish product: " + err.message;
    }
  });
}
