import { db } from './firebase.js';
import { collection, getDocs, query, where, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Format Naira currency
const formatNaira = (price) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN'
  }).format(price);
};

// Mobile Hamburger Menu
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

// Search Modal functionality
const searchOpenBtn = document.getElementById('searchOpenBtn');
const searchCloseBtn = document.getElementById('searchCloseBtn');
const searchModal = document.getElementById('searchModal');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

if (searchOpenBtn) {
  searchOpenBtn.addEventListener('click', () => searchModal.classList.add('active'));
}
if (searchCloseBtn) {
  searchCloseBtn.addEventListener('click', () => searchModal.classList.remove('active'));
}

let allProductsCache = [];
const loadSearchData = async () => {
  if (allProductsCache.length > 0) return;
  try {
    const snap = await getDocs(collection(db, "products"));
    allProductsCache = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (err) {
    console.error("Error loading products cache:", err);
  }
};

if (searchInput) {
  searchInput.addEventListener('input', async (e) => {
    await loadSearchData();
    const term = e.target.value.toLowerCase().trim();
    if (!term) {
      searchResults.innerHTML = '';
      return;
    }
    const filtered = allProductsCache.filter(p => 
      p.title.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );

    if (filtered.length === 0) {
      searchResults.innerHTML = `<div class="empty-state"><h3>No furniture matches your search.</h3><p>Try searching with another term.</p></div>`;
      return;
    }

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

// Contact Form submission via WhatsApp
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('contactName').value;
    const contact = document.getElementById('contactContact').value;
    const message = document.getElementById('contactMessage').value;

    const waText = encodeURIComponent(`Hello BIGSNEM FURNITURES,\n\nMy name is ${name} (${contact}).\nMessage: ${message}`);
    window.open(`https://wa.me/2349072598780?text=${waText}`, '_blank');
  });
}

// Load Featured Products on Homepage
const loadFeaturedProducts = async () => {
  const grid = document.getElementById('featuredProductsGrid');
  if (!grid) return;

  try {
    const q = query(collection(db, "products"), where("featured", "==", true), limit(4));
    const snap = await getDocs(q);

    if (snap.empty) {
      grid.innerHTML = `<div class="empty-state"><h3>No featured furniture available yet.</h3></div>`;
      return;
    }

    grid.innerHTML = snap.docs.map(doc => {
      const p = doc.data();
      const isAvailable = p.availability !== 'Out of Stock';
      const waMsg = encodeURIComponent(`Hello BIGSNEM FURNITURES, I'm interested in ${p.title}. Is it still available?`);
      return `
        <div class="product-card">
          <div class="product-img-wrapper" onclick="location.href='product.html?id=${doc.id}'" style="cursor: pointer;">
            <span class="badge-featured">FEATURED</span>
            <span class="badge-availability ${isAvailable ? 'in-stock' : 'out-of-stock'}">${p.availability || 'In Stock'}</span>
            <img src="${p.image}" alt="${p.title}" loading="lazy">
          </div>
          <div class="product-info">
            <span class="product-cat">${p.category}</span>
            <h3 class="product-title" onclick="location.href='product.html?id=${doc.id}'" style="cursor: pointer;">${p.title}</h3>
            <div class="product-price">${formatNaira(p.price)}</div>
            <div class="product-actions">
              <button class="btn-details" onclick="location.href='product.html?id=${doc.id}'">Details</button>
              <a href="https://wa.me/2349072598780?text=${waMsg}" target="_blank" class="btn-wa">WhatsApp</a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  } catch (err) {
    console.error("Error fetching featured products:", err);
    grid.innerHTML = `<div class="empty-state"><h3>Failed to load products.</h3><p>Please check your connection.</p></div>`;
  }
};

loadFeaturedProducts();
