import { db } from './firebase.js';
import { doc, getDoc, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const formatNaira = (price) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(price);

// Mobile Hamburger & Search
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger) hamburger.addEventListener('click', () => navLinks.classList.toggle('active'));

const searchOpenBtn = document.getElementById('searchOpenBtn');
const searchCloseBtn = document.getElementById('searchCloseBtn');
const searchModal = document.getElementById('searchModal');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

if (searchOpenBtn) searchOpenBtn.addEventListener('click', () => searchModal.classList.add('active'));
if (searchCloseBtn) searchCloseBtn.addEventListener('click', () => searchModal.classList.remove('active'));

let allCache = [];
const loadCache = async () => {
  if (allCache.length > 0) return;
  const snap = await getDocs(collection(db, "products"));
  allCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

if (searchInput) {
  searchInput.addEventListener('input', async (e) => {
    await loadCache();
    const term = e.target.value.toLowerCase().trim();
    if (!term) { searchResults.innerHTML = ''; return; }
    const filtered = allCache.filter(p => p.title.toLowerCase().includes(term) || p.category.toLowerCase().includes(term));
    searchResults.innerHTML = filtered.map(p => `
      <div class="search-result-item" onclick="location.href='product.html?id=${p.id}'" style="cursor: pointer;">
        <img src="${p.image}" alt="${p.title}">
        <div>
          <h4 style="font-size: 1rem; color: var(--text-main); margin-bottom: 0.2rem;">${p.title}</h4>
          <p style="font-size: 0.85rem; color: var(--accent-gold); font-weight: 700;">${formatNaira(p.price)}</p>
        </div>
      </div>
    `).join('');
  });
}

const loadProductDetails = async () => {
  const container = document.getElementById('productDetailContainer');
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');

  if (!id) {
    container.innerHTML = `<div class="empty-state"><h3>Product not found.</h3><p><a href="products.html" class="btn btn-gold" style="margin-top:1rem;">Back to Products</a></p></div>`;
    return;
  }

  try {
    const docRef = doc(db, "products", id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      container.innerHTML = `<div class="empty-state"><h3>Product does not exist.</h3><p><a href="products.html" class="btn btn-gold" style="margin-top:1rem;">Back to Products</a></p></div>`;
      return;
    }

    const p = docSnap.data();
    const isAvailable = p.availability !== 'Out of Stock';
    const waMsg = encodeURIComponent(`Hello BIGSNEM FURNITURES, I'm interested in ${p.title}. Is it still available?`);

    // Parse additional images if string or array
    let galleryImages = [p.image];
    if (p.images) {
      if (Array.isArray(p.images)) {
        galleryImages = [...galleryImages, ...p.images];
      } else if (typeof p.images === 'string' && p.images.trim() !== '') {
        const extra = p.images.split(',').map(s => s.trim());
        galleryImages = [...galleryImages, ...extra];
      }
    }

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 3rem; align-items: start;">
        <div>
          <div style="width: 100%; height: 350px; background: var(--bg-card); border-radius: var(--radius); overflow: hidden; border: 1px solid var(--border-color); margin-bottom: 1rem;">
            <img id="mainImageDisplay" src="${p.image}" alt="${p.title}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div style="display: flex; gap: 0.5rem; overflow-x: auto; padding-bottom: 0.5rem;">
            ${galleryImages.map((imgUrl, index) => `
              <img src="${imgUrl}" alt="Thumbnail ${index}" onclick="document.getElementById('mainImageDisplay').src='${imgUrl}'" style="width: 70px; height: 70px; object-fit: cover; border-radius: 4px; cursor: pointer; border: 1px solid var(--border-color); flex-shrink: 0;">
            `).join('')}
          </div>
        </div>
        <div>
          <span style="font-size: 0.85rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px;">${p.category}</span>
          <h1 style="font-size: 2rem; font-weight: 700; margin: 0.5rem 0 1rem; color: var(--text-main);">${p.title}</h1>
          <div style="font-size: 1.8rem; font-weight: 800; color: var(--accent-gold); margin-bottom: 1.5rem;">${formatNaira(p.price)}</div>
          
          <div style="margin-bottom: 1.5rem;">
            <span class="badge-availability ${isAvailable ? 'in-stock' : 'out-of-stock'}" style="position: static; display: inline-block; font-size: 0.85rem; padding: 0.4rem 0.8rem;">${p.availability || 'In Stock'}</span>
          </div>

          <p style="color: var(--text-muted); margin-bottom: 2rem; line-height: 1.8;">${p.description}</p>

          <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
            <a href="https://wa.me/2349072598780?text=${waMsg}" target="_blank" class="btn btn-gold" style="background-color: #25d366; color: #fff; flex: 1; text-align: center;">Chat on WhatsApp</a>
            <a href="tel:+2349072598780" class="btn btn-outline" style="flex: 1; text-align: center;">Call Seller</a>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    console.error("Error loading product details:", err);
    container.innerHTML = `<div class="empty-state"><h3>Failed to load product details.</h3></div>`;
  }
};

loadProductDetails();
