import { db } from './firebase.js';
import { collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const formatNaira = (price) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(price);

// Mobile Hamburger Menu
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger) hamburger.addEventListener('click', () => navLinks.classList.toggle('active'));

// Search Modal
const searchOpenBtn = document.getElementById('searchOpenBtn');
const searchCloseBtn = document.getElementById('searchCloseBtn');
const searchModal = document.getElementById('searchModal');
const searchInput = document.getElementById('searchInput');
const searchResults = document.getElementById('searchResults');

if (searchOpenBtn) searchOpenBtn.addEventListener('click', () => searchModal.classList.add('active'));
if (searchCloseBtn) searchCloseBtn.addEventListener('click', () => searchModal.classList.remove('active'));

let allProducts = [];
let filteredProducts = [];

const urlParams = new URLSearchParams(window.location.search);
let currentCategory = urlParams.get('category') || 'All';

const renderProducts = (productsToRender) => {
  const grid = document.getElementById('productsGrid');
  const countEl = document.getElementById('productCount');
  
  if (countEl) countEl.innerText = `Showing ${productsToRender.length} furniture items`;

  if (productsToRender.length === 0) {
    grid.innerHTML = `<div class="empty-state"><h3>No furniture found.</h3><p>Try checking another category or search term.</p></div>`;
    return;
  }

  grid.innerHTML = productsToRender.map(p => {
    const isAvailable = p.availability !== 'Out of Stock';
    const waMsg = encodeURIComponent(`Hello BIGSNEM FURNITURES, I'm interested in ${p.title}. Is it still available?`);
    return `
      <div class="product-card">
        <div class="product-img-wrapper" onclick="location.href='product.html?id=${p.id}'" style="cursor: pointer;">
          ${p.featured ? '<span class="badge-featured">FEATURED</span>' : ''}
          <span class="badge-availability ${isAvailable ? 'in-stock' : 'out-of-stock'}">${p.availability || 'In Stock'}</span>
          <img src="${p.image}" alt="${p.title}" loading="lazy">
        </div>
        <div class="product-info">
          <span class="product-cat">${p.category}</span>
          <h3 class="product-title" onclick="location.href='product.html?id=${p.id}'" style="cursor: pointer;">${p.title}</h3>
          <div class="product-price">${formatNaira(p.price)}</div>
          <div class="product-actions">
            <button class="btn-details" onclick="location.href='product.html?id=${p.id}'">Details</button>
            <a href="https://wa.me/2349072598780?text=${waMsg}" target="_blank" class="btn-wa">WhatsApp</a>
          </div>
        </div>
      </div>
    `;
  }).join('');
};

const applyFiltersAndSort = () => {
  filteredProducts = allProducts.filter(p => {
    if (currentCategory === 'All') return true;
    return p.category.toLowerCase() === currentCategory.toLowerCase();
  });

  const sortVal = document.getElementById('sortSelect').value;
  if (sortVal === 'price-low') {
    filteredProducts.sort((a, b) => a.price - b.price);
  } else if (sortVal === 'price-high') {
    filteredProducts.sort((a, b) => b.price - a.price);
  } else if (sortVal === 'featured') {
    filteredProducts.sort((a, b) => (b.featured === true) - (a.featured === true));
  } else {
    // Newest
    filteredProducts.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
  }

  renderProducts(filteredProducts);
};

// Fetch products from Firestore
const fetchProducts = async () => {
  try {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    allProducts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Highlight active category button
    document.querySelectorAll('#categoryFilters button').forEach(btn => {
      if (btn.getAttribute('data-category').toLowerCase() === currentCategory.toLowerCase()) {
        btn.classList.add('active-filter');
        btn.style.backgroundColor = 'var(--accent-gold)';
        btn.style.color = 'var(--bg-primary)';
      } else {
        btn.classList.remove('active-filter');
        btn.style.backgroundColor = 'transparent';
        btn.style.color = 'var(--accent-gold)';
      }
    });

    applyFiltersAndSort();
  } catch (err) {
    console.error("Error loading products:", err);
    document.getElementById('productsGrid').innerHTML = `<div class="empty-state"><h3>Failed to load products.</h3><p>Please check your internet connection.</p></div>`;
  }
};

// Category filter button click events
document.querySelectorAll('#categoryFilters button').forEach(btn => {
  btn.addEventListener('click', (e) => {
    document.querySelectorAll('#categoryFilters button').forEach(b => {
      b.style.backgroundColor = 'transparent';
      b.style.color = 'var(--accent-gold)';
    });
    e.target.style.backgroundColor = 'var(--accent-gold)';
    e.target.style.color = 'var(--bg-primary)';
    currentCategory = e.target.getAttribute('data-category');
    applyFiltersAndSort();
  });
});

const sortSelect = document.getElementById('sortSelect');
if (sortSelect) {
  sortSelect.addEventListener('change', applyFiltersAndSort);
}

// Search input handling
if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    const term = e.target.value.toLowerCase().trim();
    if (!term) {
      searchResults.innerHTML = '';
      return;
    }
    const matched = allProducts.filter(p => 
      p.title.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );

    if (matched.length === 0) {
      searchResults.innerHTML = `<div class="empty-state"><h3>No furniture matches your search.</h3></div>`;
      return;
    }

    searchResults.innerHTML = matched.map(p => `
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

fetchProducts();
