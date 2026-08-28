import { auth, db } from './firebase.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

onAuthStateChanged(auth, (user) => {
  if (!user) window.location.href = 'login.html';
});

const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

const editForm = document.getElementById('editForm');
const editStatus = document.getElementById('editStatus');

const loadProductData = async () => {
  if (!productId) {
    alert("No product ID specified.");
    window.location.href = 'admin.html';
    return;
  }

  try {
    const docRef = doc(db, "products", productId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      alert("Product not found.");
      window.location.href = 'admin.html';
      return;
    }

    const p = docSnap.data();
    document.getElementById('editTitle').value = p.title || '';
    document.getElementById('editPrice').value = p.price || '';
    document.getElementById('editCategory').value = p.category || 'Sofas';
    document.getElementById('editDescription').value = p.description || '';
    document.getElementById('editImage').value = p.image || '';
    document.getElementById('editImages').value = Array.isArray(p.images) ? p.images.join(', ') : (p.images || '');
    document.getElementById('editAvailability').value = p.availability || 'In Stock';
    document.getElementById('editFeatured').checked = p.featured || false;
  } catch (err) {
    console.error("Error loading product for editing:", err);
    alert("Failed to load product data.");
  }
};

if (editForm) {
  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    editStatus.innerText = "Updating product...";

    const title = document.getElementById('editTitle').value;
    const price = Number(document.getElementById('editPrice').value);
    const category = document.getElementById('editCategory').value;
    const description = document.getElementById('editDescription').value;
    const image = document.getElementById('editImage').value;
    const imagesRaw = document.getElementById('editImages').value;
    const availability = document.getElementById('editAvailability').value;
    const featured = document.getElementById('editFeatured').checked;

    let images = [];
    if (imagesRaw.trim() !== '') {
      images = imagesRaw.split(',').map(s => s.trim());
    }

    try {
      const docRef = doc(db, "products", productId);
      await updateDoc(docRef, {
        title,
        price,
        category,
        description,
        image,
        images,
        availability,
        featured
      });

      editStatus.innerText = "Product updated successfully!";
      setTimeout(() => {
        window.location.href = 'admin.html';
      }, 1200);
    } catch (err) {
      console.error("Error updating product:", err);
      editStatus.style.color = "var(--danger)";
      editStatus.innerText = "Failed to update product: " + err.message;
    }
  });
}

loadProductData();
