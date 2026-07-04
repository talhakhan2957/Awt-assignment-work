// script.js - FakeShop assignment

// Dummy API base (choose one)
const API_BASE = "https://fakestoreapi.com"; // supports GET, POST, PUT, DELETE for /products

let products = [];
let cart = [];

// Helper: format price
const fmt = v => `$${v.toFixed(2)}`;

// ----- Fetch and render products -----
async function loadProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    products = await res.json();
    renderProducts();
  } catch (e) {
    console.error(e);
    alert('Unable to load products.');
  }
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';
  products.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.id = p.id;
    card.innerHTML = `
      <img src="${p.image}" alt="${p.title}" />
      <h3>${p.title}</h3>
      <p>${fmt(p.price)}</p>
      <div class="btn-group">
        <button class="add-to-cart" data-id="${p.id}">Add to Cart</button>
        <button class="edit-btn" data-id="${p.id}">Edit</button>
        <button class="delete-btn" data-id="${p.id}">Delete</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// ----- Cart handling -----
function addToCart(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  const existing = cart.find(c => c.id === id);
  if (existing) existing.qty++;
  else cart.push({ id, title: prod.title, price: prod.price, qty: 1 });
  updateCartUI();
}

function updateCartUI() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = total.toFixed(2);
  const list = document.getElementById('cartItems');
  list.innerHTML = '';
  cart.forEach(i => {
    const li = document.createElement('li');
    li.textContent = `${i.title} x${i.qty} – ${fmt(i.price * i.qty)}`;
    list.appendChild(li);
  });
}

// ----- CRUD operations -----
async function addProduct(e) {
  e.preventDefault();
  const title = document.getElementById('newTitle').value.trim();
  const price = parseFloat(document.getElementById('newPrice').value);
  const image = document.getElementById('newImage').value.trim();
  if (!title || isNaN(price) || !image) return alert('Fill all fields');
  try {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, price, image, description: '' })
    });
    const data = await res.json();
    products.unshift(data); // show at top
    renderProducts();
    e.target.reset();
  } catch (err) {
    console.error(err);
    alert('Add failed');
  }
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  try {
    await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
    products = products.filter(p => p.id !== id);
    renderProducts();
  } catch (e) { console.error(e); alert('Delete failed'); }
}

async function editProduct(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;
  const newTitle = prompt('New title', prod.title);
  const newPrice = prompt('New price', prod.price);
  const newImage = prompt('New image URL', prod.image);
  if (newTitle === null || newPrice === null || newImage === null) return; // cancelled
  try {
    const res = await fetch(`${API_BASE}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle, price: parseFloat(newPrice), image: newImage, description: '' })
    });
    const updated = await res.json();
    const idx = products.findIndex(p => p.id === id);
    products[idx] = updated;
    renderProducts();
  } catch (e) { console.error(e); alert('Update failed'); }
}

// ----- Modal handling -----
function openCart() { document.getElementById('cartModal').classList.remove('hidden'); }
function closeCart() { document.getElementById('cartModal').classList.add('hidden'); }

function checkout() {
  if (cart.length === 0) return alert('Cart empty');
  alert(`Thank you! Total: ${fmt(cart.reduce((s,i)=>s+i.price*i.qty,0))}`);
  cart = [];
  updateCartUI();
  closeCart();
}

// ----- Event listeners -----
function bindEvents() {
  // Add to cart, edit, delete buttons (event delegation)
  document.getElementById('productGrid').addEventListener('click', e => {
    const btn = e.target;
    const id = parseInt(btn.dataset.id, 10);
    if (!id) return;
    if (btn.classList.contains('add-to-cart')) addToCart(id);
    else if (btn.classList.contains('edit-btn')) editProduct(id);
    else if (btn.classList.contains('delete-btn')) deleteProduct(id);
  });

  document.getElementById('addProductForm').addEventListener('submit', addProduct);

  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('closeModal').addEventListener('click', closeCart);
  document.getElementById('checkoutBtn').addEventListener('click', checkout);
}

// ----- Init -----
window.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  bindEvents();
});
