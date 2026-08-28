import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, getDocs, deleteDoc, doc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const formatNaira = (price) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(price);

// Check Admin Authentication
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = 'login.html';
  } else {
    loadAdminDashboard();
  }
});

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
  logoutBtn.addEventListener('click', async () => {
    await signOut(auth);
    window.location.href = 'login.html';
  });
}

window.deleteProduct = async (id) => {
  if (confirm("Are you sure you want to delete this product?")) {
    try {
      await deleteDoc(doc(db, "products", id));
      loadAdminDashboard();
    } catch (err) {
      alert("Failed to delete product: " + err.message);
    }
  }
};

window.editProduct = (id) => {
  window.location.href = `edit-product.html?id=${id}`;
};

const loadAdminDashboard = async () => {
  const tableBody = document.getElementById('adminProductsTable');
  const statTotal = document.getElementById('statTotal');
  const statFeatured = document.getElementById('statFeatured');
  const statAvailable = document.getElementById('statAvailable');
  const statUnavailable = document.getElementById('statUnavailable');

  try {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const products = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    statTotal.innerText = products.length;
    statFeatured.innerText = products.filter(p => p.featured).length;
    statAvailable.innerText = products.filter(p => p.availability !== 'Out of Stock').length;
    statUnavailable.innerText = products.filter(p => p.availability === 'Out of Stock').length;

    if (products.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No products found. Click '+ Add Product' to start.</td></tr>`;
      return;
    }

    tableBody.innerHTML = products.map(p => `
      <tr>
        <td><img src="${p.image}" alt="${p.title}"></td>
        <td><strong>${p.title}</strong></td>
        <td>${p.category}</td>
        <td>${formatNaira(p.price)}</td>
        <td><span style="color: ${p.availability === 'Out of Stock' ? 'var(--danger)' : 'var(--success)'}; font-weight: 600;">${p.availability || 'In Stock'}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn-sm btn-edit" onclick="editProduct('${p.id}')">Edit</button>
            <button class="btn-sm btn-delete" onclick="deleteProduct('${p.id}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    console.error("Error loading admin dashboard:", err);
    tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--danger);">Failed to load products from database.</td></tr>`;
  }
};
