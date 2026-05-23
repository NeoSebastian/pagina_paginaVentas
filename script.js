// ------------------- CATÁLOGO DE PRODUCTOS ----------------
const productsData = [
    { id: 1, name: "Auriculares ANC Pro", price: 89.99, desc: "Cancelación activa de ruido, 30h batería", image: "https://cdn-icons-png.flaticon.com/512/2584/2584609.png", category: "audio" },
    { id: 2, name: "Smartwatch Ultra", price: 149.99, desc: "Monitor cardíaco, GPS, resistente al agua", image: "https://cdn-icons-png.flaticon.com/512/4357/4357329.png", category: "wearable" },
    { id: 3, name: "Teclado Mecánico RGB", price: 59.99, desc: "Switch azul, retroiluminación 16M colores", image: "https://cdn-icons-png.flaticon.com/512/2584/2584661.png", category: "accesorios" },
    { id: 4, name: "Mouse Gaming Pro", price: 39.99, desc: "16000 DPI, 8 botones programables", image: "https://cdn-icons-png.flaticon.com/512/2584/2584643.png", category: "accesorios" },
    { id: 5, name: "Monitor 24'' 144Hz", price: 219.99, desc: "Panel IPS, 1ms, FreeSync", image: "https://cdn-icons-png.flaticon.com/512/1792/1792740.png", category: "computo" },
    { id: 6, name: "Cámara Web 4K", price: 129.99, desc: "Micrófono dual, enfoque automático", image: "https://cdn-icons-png.flaticon.com/512/1973/1973476.png", category: "accesorios" }
];

// Categorías
const categories = [
    { name: "🎧 Audio", img: "https://cdn-icons-png.flaticon.com/512/2584/2584609.png" },
    { name: "⌚ Wearable", img: "https://cdn-icons-png.flaticon.com/512/4357/4357329.png" },
    { name: "🖱️ Accesorios", img: "https://cdn-icons-png.flaticon.com/512/2584/2584643.png" },
    { name: "💻 Computo", img: "https://cdn-icons-png.flaticon.com/512/1792/1792740.png" }
];

// ---------- DARK MODE ----------
function initDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) darkModeToggle.textContent = '☀️';
    } else {
        document.body.classList.remove('dark-mode');
        if (darkModeToggle) darkModeToggle.textContent = '🌙';
    }
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isNowDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('darkMode', isNowDark);
            darkModeToggle.textContent = isNowDark ? '☀️' : '🌙';
        });
    }
}

// ---------- LocalStorage y Carrito ----------
let cart = [];

function loadCartFromStorage() {
    const stored = localStorage.getItem("electro_cart");
    if(stored) {
        cart = JSON.parse(stored);
    } else {
        cart = [];
    }
    updateCartUI();
    updateCartCounter();
}

function saveCartToStorage() {
    localStorage.setItem("electro_cart", JSON.stringify(cart));
}

function addToCart(productId) {
    const product = productsData.find(p => p.id === productId);
    if(!product) return;
    const existing = cart.find(item => item.id === productId);
    if(existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCartToStorage();
    updateCartUI();
    updateCartCounter();
    showToast(`${product.name} agregado al carrito ✅`);
}

function updateQuantity(id, delta) {
    const index = cart.findIndex(item => item.id === id);
    if(index !== -1) {
        const newQty = cart[index].quantity + delta;
        if(newQty <= 0) {
            cart.splice(index,1);
        } else {
            cart[index].quantity = newQty;
        }
        saveCartToStorage();
        updateCartUI();
        updateCartCounter();
    }
}

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    saveCartToStorage();
    updateCartUI();
    updateCartCounter();
    showToast("Producto eliminado");
}

function updateCartUI() {
    const cartContainer = document.getElementById("cartItemsList");
    const totalSpan = document.getElementById("cartTotalPrice");
    if(!cartContainer) return;

    if(cart.length === 0) {
        cartContainer.innerHTML = `<p style="text-align:center; color: gray;">🛍️ No hay productos en el carrito</p>`;
        totalSpan.innerText = `Total: $0`;
        return;
    }

    let total = 0;
    cartContainer.innerHTML = "";
    cart.forEach(item => {
        total += item.price * item.quantity;
        const cartItemDiv = document.createElement("div");
        cartItemDiv.className = "cart-item";
        cartItemDiv.innerHTML = `
            <img class="cart-item-img" src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                <div class="cart-qty">
                    <button class="qty-minus" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-plus" data-id="${item.id}">+</button>
                    <span class="remove-item" data-id="${item.id}">🗑️</span>
                </div>
            </div>
        `;
        cartContainer.appendChild(cartItemDiv);
    });
    totalSpan.innerText = `Total: $${total.toFixed(2)}`;

    // Eventos dinámicos del carrito
    document.querySelectorAll('.qty-minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            updateQuantity(id, -1);
        });
    });
    document.querySelectorAll('.qty-plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            updateQuantity(id, 1);
        });
    });
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            removeItem(id);
        });
    });
}

function updateCartCounter() {
    const counter = document.getElementById("cartCounter");
    if(counter) {
        const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
        counter.innerText = totalItems;
    }
}

function showToast(msg) {
    const existing = document.querySelector('.toast-msg');
    if(existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// Render productos con filtro
function renderProducts(filterText = "") {
    const container = document.getElementById("productsContainer");
    if(!container) return;
    let filtered = [...productsData];
    if(filterText.trim() !== "") {
        filtered = productsData.filter(p => p.name.toLowerCase().includes(filterText.toLowerCase()) || p.desc.toLowerCase().includes(filterText.toLowerCase()));
    }
    if(filtered.length === 0) {
        container.innerHTML = `<div style="grid-column:1/-1; text-align:center">No se encontraron productos 🧐</div>`;
        return;
    }
    container.innerHTML = filtered.map(product => `
        <div class="product-card" data-id="${product.id}">
            <img class="product-img" src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-desc">${product.desc}</p>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <button class="btn-add" data-id="${product.id}">➕ Agregar al carrito</button>
            </div>
        </div>
    `).join("");

    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.getAttribute('data-id'));
            addToCart(id);
        });
    });
}

// Render categorías
function renderCategories() {
    const catGrid = document.getElementById("categoriesGrid");
    if(catGrid) {
        catGrid.innerHTML = categories.map(cat => `
            <div class="category-card">
                <img src="${cat.img}" alt="${cat.name}">
                <h3>${cat.name}</h3>
            </div>
        `).join("");
    }
}

// Carrito UI (abrir/cerrar)
function initCartEvents() {
    const cartIconBtn = document.getElementById("cartIcon");
    const cartSidebar = document.getElementById("cartSidebar");
    const cartOverlay = document.getElementById("cartOverlay");
    const closeCartBtn = document.getElementById("closeCartBtn");

    function openCart() {
        cartSidebar.classList.add("open");
        cartOverlay.classList.add("active");
    }
    function closeCart() {
        cartSidebar.classList.remove("open");
        cartOverlay.classList.remove("active");
    }
    if(cartIconBtn) cartIconBtn.addEventListener("click", openCart);
    if(closeCartBtn) closeCartBtn.addEventListener("click", closeCart);
    if(cartOverlay) cartOverlay.addEventListener("click", closeCart);
}

// Búsqueda
function initSearch() {
    const searchInput = document.getElementById("searchInput");
    const searchBtn = document.getElementById("searchBtn");
    function performSearch() {
        renderProducts(searchInput.value);
    }
    if(searchBtn) searchBtn.addEventListener("click", performSearch);
    if(searchInput) searchInput.addEventListener("keyup", (e) => {
        if(e.key === "Enter") performSearch();
        else performSearch();
    });
}

// Checkout demo
function initCheckout() {
    const checkoutBtn = document.getElementById("checkoutBtn");
    if(checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            if(cart.length === 0) {
                showToast("🛒 Tu carrito está vacío");
            } else {
                showToast("🚀 Demo: pedido simulado (sin backend)");
                cart = [];
                saveCartToStorage();
                updateCartUI();
                updateCartCounter();
                const cartSidebar = document.getElementById("cartSidebar");
                const cartOverlay = document.getElementById("cartOverlay");
                if(cartSidebar) cartSidebar.classList.remove("open");
                if(cartOverlay) cartOverlay.classList.remove("active");
            }
        });
    }
}

// Hero botón scroll
function initHeroButton() {
    const heroBtn = document.getElementById("heroShopBtn");
    if(heroBtn) {
        heroBtn.addEventListener("click", () => {
            document.getElementById("productos")?.scrollIntoView({ behavior: "smooth" });
        });
    }
}

// Inicialización
function init() {
    initDarkMode();
    renderCategories();
    renderProducts();
    loadCartFromStorage();
    initCartEvents();
    initSearch();
    initCheckout();
    initHeroButton();
}

// Ejecutar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}