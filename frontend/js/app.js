// Global State
let currentUser = null;

// Auth Listener
firebase.auth().onAuthStateChanged((user) => {
    if (user) {
        currentUser = user;
        updateNav(user);
        if (window.location.pathname.endsWith('login.html')) {
            window.location.href = '/index.html';
        }
    } else {
        currentUser = null;
        if (!window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('index.html') && window.location.pathname !== '/') {
            window.location.href = '/login.html';
        }
    }
});

function updateNav(user) {
    const userElement = document.getElementById('user-display');
    if (userElement) {
        userElement.textContent = `Hello, ${user.displayName || user.email.split('@')[0]}`;
    }
    updateCartBadge();
}

// Update cart badge count
async function updateCartBadge() {
    if (!currentUser) return;

    try {
        const response = await fetch(`/api/cart?userId=${currentUser.uid}`);
        const cartItems = await response.json();
        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

        const badge = document.querySelector('.cart-badge');
        if (badge) {
            badge.textContent = totalItems;
        }
    } catch (error) {
        console.error('Error updating cart badge:', error);
    }
}

// Fetch and Render Products (Home Page)
async function loadProducts() {
    const container = document.getElementById('product-grid');
    if (!container) return;

    try {
        console.log("Fetching products...");
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Network response was not ok');
        const products = await response.json();
        console.log("Products loaded:", products.length);

        container.innerHTML = ''; // Clear loader

        products.forEach(product => {
            const card = document.createElement('div');
            const inStock = product.stock > 0;
            const stockClass = inStock ? '' : 'opacity-60';

            card.className = `bg-white rounded-xl shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group border border-transparent hover:border-gray-100 ${stockClass}`;

            card.innerHTML = `
                <div class="relative h-64 p-6 flex items-center justify-center bg-gray-50 group-hover:bg-white transition-colors">
                    ${inStock ?
                    '<div class="absolute top-3 right-3 bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-full">In Stock</div>' :
                    '<div class="absolute top-3 right-3 bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">Out of Stock</div>'
                }
                    <img src="${product.imageUrl}" alt="${product.title}" class="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500">
                </div>
                <div class="p-5 flex-1 flex flex-col">
                    <h3 class="text-gray-800 font-bold text-lg mb-1 leading-tight line-clamp-2 hover:text-primary transition-colors cursor-pointer">${product.title}</h3>
                    <div class="flex items-center gap-1 mb-2">
                         <div class="flex text-[#F0C14B] text-sm">★★★★☆</div>
                         <span class="text-xs text-gray-400">${product.rating} (1.2k)</span>
                    </div>
                    <div class="text-xs ${inStock ? 'text-green-600' : 'text-red-600'} mb-2">
                        ${inStock ? `${product.stock} left in stock` : 'Currently unavailable'}
                    </div>
                    
                    <div class="mt-auto pt-3 border-t border-gray-100">
                        <div class="flex items-baseline gap-0.5 mb-3">
                            <span class="text-sm font-bold">$</span>
                            <span class="text-2xl font-black text-gray-900">${Math.floor(product.price)}</span>
                            <span class="text-xs font-bold">${(product.price % 1).toFixed(2).substring(2)}</span>
                        </div>
                        <div class="flex gap-2">
                            <button class="flex-1 bg-primary hover:bg-[#fa8900] text-black text-sm font-bold py-2 px-3 rounded-lg transition-all ${!inStock ? 'opacity-50 cursor-not-allowed' : ''}" 
                                    onclick="addToCart(${product.id}, '${product.title.replace(/'/g, "\\'")}',' ${product.imageUrl}', ${product.price})" 
                                    ${!inStock ? 'disabled' : ''}>
                                Add to Cart
                            </button>
                            <button class="bg-[#FFD814] hover:bg-[#F7CA00] text-black text-sm font-bold py-2 px-3 rounded-lg transition-all ${!inStock ? 'opacity-50 cursor-not-allowed' : ''}" 
                                    onclick="buyNow(${product.id}, '${product.title.replace(/'/g, "\\'")}',' ${product.imageUrl}', ${product.price})" 
                                    ${!inStock ? 'disabled' : ''}>
                                Buy Now
                            </button>
                        </div>
                    </div>
                </div>
            `;

            container.appendChild(card);
        });

    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = `
            <div class="col-span-full py-10 text-center text-red-500 bg-white rounded-xl shadow">
                <p class="font-bold">Failed to load trending products.</p>
                <p class="text-sm text-gray-500">Please check your backend connection.</p>
                <button onclick="location.reload()" class="mt-4 text-blue-600 hover:underline">Try Again</button>
            </div>`;
    }
}

function getStarRating(rating) {
    return 'â­'.repeat(Math.round(rating));
}

// Add to Cart Function
async function addToCart(productId, title, image, price) {
    if (!currentUser) {
        window.location.href = '/login.html';
        return;
    }

    const cartData = {
        userId: currentUser.uid,
        productId: productId,
        productName: title,
        productImage: image,
        price: price
    };

    try {
        const response = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cartData)
        });

        const result = await response.json();
        if (result.success) {
            showNotification('✓ Added to cart!');
            updateCartBadge();
        } else {
            alert(result.message);
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        alert('Failed to add to cart');
    }
}

// Buy Now Function
async function buyNow(productId, title, image, price) {
    if (!currentUser) {
        window.location.href = '/login.html';
        return;
    }

    if (!confirm('Buy this item now?')) return;

    const orderData = {
        productId: productId,
        userId: currentUser.uid,
        productName: title,
        productImage: image,
        totalAmount: price
    };

    try {
        const response = await fetch('/api/orders/buy-now', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();
        if (result.success) {
            window.location.href = '/orders.html';
        } else {
            alert(result.message || 'Failed to place order');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Failed to place order');
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-20 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce';
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
}

// Load Orders (Orders Page)
async function loadOrders() {
    if (!currentUser) {
        // Wait for auth to initialize
        setTimeout(loadOrders, 500);
        return;
    }

    try {
        const response = await fetch(`/api/orders?userId=${currentUser.uid}`);
        const orders = await response.json();
        const container = document.getElementById('orders-list');

        if (container) {
            if (orders.length === 0) {
                container.innerHTML = '<p>No orders found.</p>';
                return;
            }

            container.innerHTML = orders.map(order => `
                <div class="card" style="margin-bottom: 20px;">
                    <div style="background: #f0f2f2; margin: -24px -24px 20px -24px; padding: 14px 24px; border-bottom: 1px solid #D5D9D9; border-radius: var(--radius-md) var(--radius-md) 0 0; display: flex; justify-content: space-between; font-size: 0.9rem; color: #565959;">
                        <div>
                            <span style="display: block; font-size: 0.75rem; text-transform: uppercase;">Order Placed</span>
                            <span>${new Date(order.orderDate).toLocaleDateString()}</span>
                        </div>
                        <div>
                            <span style="display: block; font-size: 0.75rem; text-transform: uppercase;">Total</span>
                            <span>$${order.totalAmount.toFixed(2)}</span>
                        </div>
                        <div>
                            <span style="display: block; font-size: 0.75rem; text-transform: uppercase;">Order #</span>
                            <span>${order.orderId}</span>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 20px;">
                        <img src="${order.productImage}" style="width: 100px; height: 100px; object-fit: contain;">
                        <div style="flex: 1;">
                            <h3 style="color: #007185; cursor: pointer;">${order.productName}</h3>
                            <p style="margin: 5px 0;">Status: <strong>${order.status}</strong></p>
                            <div style="margin-top: 15px; display: flex; gap: 10px;">
                                <a href="/tracking.html?id=${order.id}" class="btn btn-primary" style="padding: 6px 14px; font-size: 0.85rem;">Track Package</a>
                                <a href="/receipt.html?id=${order.id}" class="btn btn-secondary" style="padding: 6px 14px; font-size: 0.85rem; background: white; color: #111; border: 1px solid #D5D9D9;">View Receipt</a>
                                ${order.status !== 'Cancelled' && order.status !== 'Delivered' ?
                    `<button onclick="cancelOrder(${order.id})" class="btn" style="padding: 6px 14px; font-size: 0.85rem; background: white; color: #111; border: 1px solid #D5D9D9;">Cancel Order</button>`
                    : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

async function cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order?')) return;

    try {
        const response = await fetch(`/api/orders/${orderId}/cancel`, { method: 'POST' });
        if (response.ok) {
            loadOrders(); // Refresh
        } else {
            alert('Cannot cancel this order.');
        }
    } catch (error) {
        console.error('Error cancelling order:', error);
    }
}

// Load Tracking
async function loadTracking() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('id');

    if (!orderId) return;

    try {
        const response = await fetch(`/api/orders/${orderId}`);
        const order = await response.json();

        document.getElementById('tracking-order-id').textContent = order.orderId;
        document.getElementById('tracking-product-name').textContent = order.productName;
        document.getElementById('tracking-date').textContent = new Date(order.orderDate).toLocaleDateString();
        document.getElementById('product-image').src = order.productImage;

        // Update Status Bar
        const steps = document.querySelectorAll('.step');
        const statusMap = { 'Ordered': 1, 'Shipped': 2, 'Out for Delivery': 3, 'Delivered': 4 };
        let currentStep = statusMap[order.status] || 0;

        if (order.status === 'Cancelled') {
            document.getElementById('tracking-status').innerHTML = '<h3 style="color: var(--danger);">Order Cancelled</h3>';
            steps.forEach(s => s.style.display = 'none');
            document.querySelector('.progress-track').style.display = 'none';
        } else {
            for (let i = 0; i < currentStep; i++) {
                steps[i].classList.add('active');
                if (i < currentStep - 1) steps[i].classList.add('completed');
            }
        }

    } catch (e) {
        console.error(e);
    }
}

// Load Receipt
async function loadReceipt() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('id');

    if (!orderId) return;

    try {
        const response = await fetch(`/api/orders/${orderId}`);
        const order = await response.json();

        document.getElementById('receipt-date').textContent = new Date(order.orderDate).toLocaleDateString();
        document.getElementById('receipt-id').textContent = order.orderId;
        document.getElementById('item-name').textContent = order.productName;
        document.getElementById('item-price').textContent = '$' + order.totalAmount.toFixed(2);
        document.getElementById('total-price').textContent = '$' + order.totalAmount.toFixed(2);
    } catch (e) { console.error(e); }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('product-grid')) loadProducts();
    if (document.getElementById('orders-list')) loadOrders();
    if (document.getElementById('tracking-order-id')) loadTracking();
    if (document.getElementById('receipt-id')) loadReceipt();
});

// Logout function
function logout() {
    firebase.auth().signOut().then(() => {
        window.location.href = '/login.html';
    }).catch((error) => {
        console.error('Error signing out:', error);
    });
}
