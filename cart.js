// ====== ESTADO GLOBAL (Unificado) ======
// Usamos 'prisma_cart' como chave padrão para evitar conflitos com outros projetos
let cart = JSON.parse(localStorage.getItem('prisma_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    // Inicializa a interface
    renderCart(); 
    setupEventListeners();
    
    // Se estivermos na página de checkout, carrega os valores lá também
    if (window.location.pathname.includes('checkout.html')) {
        renderCheckout();
    }
});

function setupEventListeners() {
    // Elementos do Carrinho Lateral
    const elements = {
        cartBtn: document.querySelector('.cart'),
        sidebar: document.getElementById('cartSidebar'),
        close: document.getElementById('closeCart'),
        overlay: document.getElementById('cartOverlay'),
        continue: document.getElementById('continueShopping')
    };

    // Listeners de Abrir/Fechar
    if (elements.cartBtn) elements.cartBtn.onclick = openCart;
    if (elements.close) elements.close.onclick = closeCartSidebar;
    if (elements.overlay) elements.overlay.onclick = closeCartSidebar;
    if (elements.continue) elements.continue.onclick = closeCartSidebar;

    // Botões de Tamanho (Adicionar ao Carrinho)
    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.onclick = (e) => {
            const card = e.target.closest('.product-card');
            if (!card) return;

            const product = {
                // ID único: Nome + Tamanho
                id: card.querySelector('.product-name').innerText.trim() + e.target.innerText.trim(),
                name: card.querySelector('.product-name').innerText.trim(),
                price: parseFloat(card.querySelector('.product-price').innerText.replace(/[^\d.]/g, '')),
                size: e.target.innerText.trim(),
                img: card.querySelector('.product-image').src
            };
            addToCart(product);
        };
    });
}

function openCart() {
    const s = document.getElementById('cartSidebar');
    const o = document.getElementById('cartOverlay');
    if(s && o) { s.classList.add('active'); o.classList.add('active'); }
}

function closeCartSidebar() {
    const s = document.getElementById('cartSidebar');
    const o = document.getElementById('cartOverlay');
    if(s && o) { s.classList.remove('active'); o.classList.remove('active'); }
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    renderCart();
    openCart();
}

function saveCart() {
    localStorage.setItem('prisma_cart', JSON.stringify(cart));
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    renderCart();
    if (window.location.pathname.includes('checkout.html')) renderCheckout();
}

// Renderiza o carrinho lateral (Slide-in)
function renderCart() {
    const container = document.getElementById('cartItems');
    const count = document.querySelector('.cart-count');
    if (!container) return;

    container.innerHTML = '';
    let subtotal = 0;
    let itemsCount = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        itemsCount += item.quantity;

        container.innerHTML += `
            <div class="cart-item">
                <img src="${item.img}" width="50">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Tam: ${item.size} | Qtd: ${item.quantity}</p>
                    <span>€${(item.price * item.quantity).toFixed(2)}</span>
                    <button onclick="removeFromCart('${item.id}')" style="color:red; background:none; border:none; cursor:pointer; font-size:10px;">REMOVER</button>
                </div>
            </div>
        `;
    });

    if (count) count.innerText = `(${itemsCount})`;
    
    if (cart.length > 0) {
        container.innerHTML += `<div style="text-align:right; padding:10px; border-top:1px solid #333;"><strong>Total: €${subtotal.toFixed(2)}</strong></div>`;
    }
}

// Renderiza os valores na página de CHECKOUT
function renderCheckout() {
    const subtotalDisplay = document.querySelector('.price-summary .price-row:first-child .price-value');
    const totalDisplay = document.querySelector('.price-summary .price-row.total .price-value');
    
    let subtotal = 0;
    cart.forEach(item => { subtotal += item.price * item.quantity; });

    const valorFormatado = `€ ${subtotal.toFixed(2)}`;
    if (subtotalDisplay) subtotalDisplay.innerText = valorFormatado;
    if (totalDisplay) totalDisplay.innerText = valorFormatado;
}

// Dentro da função setupEventListeners
const continueBtn = document.getElementById('continueShopping');

if (continueBtn) {
    continueBtn.onclick = () => {
        window.location.href = '../index.html';
    };
}

const searchToggle = document.getElementById("searchToggle");
const searchContainer = document.querySelector(".search-container");
const searchInput = document.getElementById("searchInput");

searchToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    searchContainer.classList.toggle("active");

    if (searchContainer.classList.contains("active")) {
        searchInput.focus();
    } else {
        searchInput.value = "";
    }
});

// Fecha ao clicar fora
document.addEventListener("click", (e) => {
    if (!searchContainer.contains(e.target)) {
        searchContainer.classList.remove("active");
        searchInput.value = "";
    }
});


searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const query = searchInput.value.trim();
        if (!query) return;

        window.location.href = `./Produtos/loja.html?search=${encodeURIComponent(query)}`;
    }
});

