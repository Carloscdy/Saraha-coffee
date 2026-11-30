const navbar = document.querySelector('.header .navbar');
const searchForm = document.querySelector('.header .search-form');
const cartContainer = document.querySelector('.header .cart-items-container');
const headerIcons = document.querySelector('.header .icons');

const menuBtn = document.querySelector('#menu-btn');
const searchBtn = document.querySelector('#search-btn');
const cartBtn = document.querySelector('#cart-btn');

// ---------------- SCROLL PROGRESS BAR & BACK TO TOP ----------------
const progressBar = document.createElement('div');
progressBar.className = 'scroll-progress-bar';
document.body.appendChild(progressBar);

const backToTopBtn = document.createElement('button');
backToTopBtn.type = 'button';
backToTopBtn.className = 'back-to-top-btn';
backToTopBtn.setAttribute('aria-label', 'Back to top');
backToTopBtn.innerHTML = '<i class="fa fa-arrow-up"></i>';
document.body.appendChild(backToTopBtn);

backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

function updateScrollUI() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
    backToTopBtn.classList.toggle('show', scrollTop > 320);
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

// ---------------- LIVE CAFE STATUS PILL ----------------
function getCafeStatusInfo() {
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const openMins = 6 * 60 + 30;  // 6:30 AM
    const closeMins = 21 * 60;      // 9:00 PM

    if (minutes >= openMins && minutes < closeMins) {
        const remaining = closeMins - minutes;
        if (remaining <= 60) {
            return { isOpen: true, label: `Closing Soon · ${remaining}m left` };
        }
        return { isOpen: true, label: 'Open Now · Closes 9:00 PM' };
    }
    return { isOpen: false, label: 'Closed · Opens 6:30 AM' };
}

const headerLogo = document.querySelector('.header .logo');
if (headerLogo && !document.querySelector('.cafe-status-pill')) {
    const wrap = document.createElement('div');
    wrap.className = 'header-brand-wrap';
    headerLogo.parentNode.insertBefore(wrap, headerLogo);
    wrap.appendChild(headerLogo);

    const status = getCafeStatusInfo();
    const pill = document.createElement('div');
    pill.className = `cafe-status-pill${status.isOpen ? '' : ' closed'}`;
    pill.innerHTML = `<span class="cafe-status-dot"></span><span>${status.label}</span>`;
    wrap.appendChild(pill);
}

// ---------------- TOAST HELPER ----------------
let toastEl = document.querySelector('.cafe-toast');
if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'cafe-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastEl);
}

let toastTimer = null;
function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toastEl.classList.remove('show');
    }, 2400);
}

// ---------------- AUTH (LOGIN GATE + ACCOUNT PASSWORD CHECK + PRIVATE CART & FAVORITES) ----------------
const AUTH_STORAGE_KEY = 'saraha_coffee_user_v1';
const ACCOUNTS_MAP_KEY = 'saraha_coffee_accounts_v1';
const USER_FAVS_MAP_KEY = 'saraha_coffee_favorites_by_user_v1';
const USER_CARTS_MAP_KEY = 'saraha_coffee_carts_by_user_v1';

function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
    } catch (_) {
        return null;
    }
}

function isLoggedIn() {
    return Boolean(getCurrentUser()?.email);
}

function getUserKey() {
    const user = getCurrentUser();
    return user?.email ? user.email.toLowerCase().trim() : '';
}

function getRegisteredAccountsMap() {
    try {
        return JSON.parse(localStorage.getItem(ACCOUNTS_MAP_KEY) || '{}') || {};
    } catch (_) {
        return {};
    }
}

function saveRegisteredAccount(name, email, password) {
    const key = email.toLowerCase().trim();
    const accounts = getRegisteredAccountsMap();
    accounts[key] = { name: name.trim(), email: key, password };
    localStorage.setItem(ACCOUNTS_MAP_KEY, JSON.stringify(accounts));
}

function getAllUsersFavoritesMap() {
    try {
        return JSON.parse(localStorage.getItem(USER_FAVS_MAP_KEY) || '{}') || {};
    } catch (_) {
        return {};
    }
}

function getCurrentUserFavorites() {
    const key = getUserKey();
    if (!key) return [];
    const map = getAllUsersFavoritesMap();
    return Array.isArray(map[key]) ? map[key] : [];
}

function saveCurrentUserFavorites(list) {
    const key = getUserKey();
    if (!key) return;
    const map = getAllUsersFavoritesMap();
    map[key] = list;
    localStorage.setItem(USER_FAVS_MAP_KEY, JSON.stringify(map));
    updateFavBadgeAndHearts();
}

function getAllUsersCartsMap() {
    try {
        return JSON.parse(localStorage.getItem(USER_CARTS_MAP_KEY) || '{}') || {};
    } catch (_) {
        return {};
    }
}

function loadCartForCurrentUser() {
    const key = getUserKey();
    if (!key) return [];
    const map = getAllUsersCartsMap();
    return Array.isArray(map[key]) ? map[key] : [];
}

let cartItems = loadCartForCurrentUser();

function saveCart() {
    const key = getUserKey();
    if (!key) return;
    const map = getAllUsersCartsMap();
    map[key] = cartItems;
    localStorage.setItem(USER_CARTS_MAP_KEY, JSON.stringify(map));
}

let favBtn = document.querySelector('#fav-btn');
let authBtn = document.querySelector('#auth-btn');

if (headerIcons) {
    if (!favBtn) {
        favBtn = document.createElement('i');
        favBtn.className = 'fa fa-heart';
        favBtn.id = 'fav-btn';
        favBtn.title = 'My Saved Favorites';
        if (cartBtn) {
            headerIcons.insertBefore(favBtn, cartBtn);
        } else {
            headerIcons.appendChild(favBtn);
        }
    }

    if (!authBtn) {
        authBtn = document.createElement('button');
        authBtn.type = 'button';
        authBtn.id = 'auth-btn';
        authBtn.className = 'auth-pill-btn';
        headerIcons.appendChild(authBtn);
    }
}

function updateFavBadgeAndHearts() {
    const loggedIn = isLoggedIn();
    const userFavs = getCurrentUserFavorites();

    if (favBtn) {
        favBtn.style.display = loggedIn ? 'inline-block' : 'none';
        let badge = favBtn.querySelector('.icon-badge');
        if (!badge) {
            badge = document.createElement('span');
            badge.className = 'icon-badge';
            favBtn.appendChild(badge);
        }
        badge.textContent = String(userFavs.length);
        badge.style.display = loggedIn && userFavs.length > 0 ? 'inline-block' : 'none';
    }

    const favTitles = new Set(userFavs.map((f) => f.title.toLowerCase()));
    document.querySelectorAll('.product .box').forEach((box) => {
        const title = box.querySelector('.content h3')?.textContent.trim() || '';
        const heartIcon = box.querySelector('.icons .fa-heart');
        heartIcon?.classList.toggle('favorited', loggedIn && favTitles.has(title.toLowerCase()));
    });
}

function setCurrentUser(user) {
    if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
        cartItems = loadCartForCurrentUser();
    } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        cartItems = [];
        cartContainer?.classList.remove('active');
    }
    updateHeaderAuthUI();
    updateFavBadgeAndHearts();
    renderCart();
}

function updateHeaderAuthUI() {
    const user = getCurrentUser();
    if (authBtn) {
        if (user) {
            authBtn.textContent = `${user.name.split(' ')[0]} · out`;
            authBtn.classList.add('logged-in');
            authBtn.title = `Signed in as ${user.email}`;
        } else {
            authBtn.textContent = 'login';
            authBtn.classList.remove('logged-in');
            authBtn.title = 'Sign in to order, save favorites & reserve';
        }
    }
}

function openAuthModal(onSuccessCallback) {
    const existingUser = getCurrentUser();
    const modal = openModal(`
        <h3>${existingUser ? 'Member Account' : 'Member Sign In'}</h3>
        <p class="modal-desc">
            ${existingUser
                ? `Signed in as <strong>${existingUser.name}</strong> (${existingUser.email}). Your cart, favorites, and orders are private to your account.`
                : 'New member? Enter your details to create an account. Returning member? Sign in with your registered email and password.'}
        </p>
        ${existingUser
            ? `<div class="hero-actions">
                    <button type="button" class="btn small-btn remove modal-logout-btn">sign out</button>
               </div>`
            : `<form class="order-checkout-form auth-login-form">
                    <input type="text" name="memberName" placeholder="Your Full Name" required minlength="2">
                    <input type="email" name="memberEmail" placeholder="Email Address (e.g. nitesh@sarahacoffee.com)" required>
                    <input type="password" name="memberPassword" placeholder="Password (min 4 chars)" required minlength="4">
                    <button type="submit" class="btn">sign in to cafe</button>
                    <p class="form-feedback"></p>
               </form>`}
    `);

    modal.querySelector('.modal-logout-btn')?.addEventListener('click', () => {
        setCurrentUser(null);
        modal.remove();
        showToast('Signed out · Cart cleared');
    });

    modal.querySelector('.auth-login-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = modal.querySelector('input[name="memberName"]').value.trim();
        const email = modal.querySelector('input[name="memberEmail"]').value.trim().toLowerCase();
        const password = modal.querySelector('input[name="memberPassword"]').value;
        const feedback = modal.querySelector('.form-feedback');

        if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || password.length < 4) {
            if (feedback) {
                feedback.className = 'form-feedback error';
                feedback.textContent = 'Enter your name, a valid email, and a password (4+ chars).';
            }
            return;
        }

        const accounts = getRegisteredAccountsMap();
        const existingAccount = accounts[email];

        if (existingAccount) {
            // Returning email: verify that the password matches
            if (existingAccount.password !== password) {
                if (feedback) {
                    feedback.className = 'form-feedback error';
                    feedback.textContent = 'Incorrect password for this email address. Please try again.';
                }
                return;
            }
            const resolvedName = existingAccount.name || name;
            setCurrentUser({ name: resolvedName, email });
            showToast(`Welcome back, ${resolvedName}!`);
        } else {
            // First-time email: register account with this email + password
            saveRegisteredAccount(name, email, password);
            setCurrentUser({ name, email });
            showToast(`Account created! Welcome, ${name}!`);
        }

        modal.remove();
        if (typeof onSuccessCallback === 'function') {
            onSuccessCallback();
        }
    });
}

function requireAuth(actionFn) {
    if (isLoggedIn()) {
        actionFn();
    } else {
        openAuthModal(actionFn);
    }
}

authBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    openAuthModal();
});

// ---------------- PANEL TOGGLES ----------------
function togglePanel(targetPanel, otherPanels) {
    if (!targetPanel) return;
    otherPanels.forEach((panel) => panel?.classList.remove('active'));
    targetPanel.classList.toggle('active');
}

function closeAllPanels() {
    navbar?.classList.remove('active');
    searchForm?.classList.remove('active');
    cartContainer?.classList.remove('active');
}

menuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePanel(navbar, [searchForm, cartContainer]);
});

searchBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    togglePanel(searchForm, [navbar, cartContainer]);
    if (searchForm?.classList.contains('active')) {
        searchForm.querySelector('input')?.focus();
        renderSearchResults(searchForm.querySelector('input')?.value || '');
    }
});

cartBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    requireAuth(() => {
        togglePanel(cartContainer, [navbar, searchForm]);
    });
});

navbar?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
        navbar.classList.remove('active');
    });
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.header') && !e.target.closest('.cafe-modal-backdrop')) {
        closeAllPanels();
    }
});

let lastScrollY = window.scrollY;
window.addEventListener('scroll', () => {
    if (Math.abs(window.scrollY - lastScrollY) > 45) {
        searchForm?.classList.remove('active');
        cartContainer?.classList.remove('active');
        lastScrollY = window.scrollY;
    }
});

// ---------------- DAILY PASTRY & CAFE BITES INJECTION ----------------
const PASTRY_ITEMS = [
    {
        title: 'butter almond croissant',
        price: 6.49,
        oldPrice: 7.99,
        img: 'menu-2.png',
        tag: 'Best Seller',
        note: 'Flaky French butter pastry with toasted almonds',
        isDrink: false
    },
    {
        title: 'dark chocolate brownie',
        price: 5.99,
        oldPrice: 7.49,
        img: 'menu-4.png',
        tag: 'Signature',
        note: 'Warm fudgy Belgian cocoa square',
        isDrink: false
    },
    {
        title: 'avocado sourdough toast',
        price: 8.99,
        oldPrice: 10.99,
        img: 'menu-5.png',
        tag: 'Dairy-Free',
        note: 'Artisan sourdough, smashed avocado & chili flakes',
        isDrink: false
    }
];

const DRINK_TAGS = ['Signature', 'Best Seller', 'House Favorite', 'Dairy-Free Option', 'Bold Roast', 'Sweet & Nutty'];

const menuGrid = document.querySelector('.menu .box-container');
if (menuGrid) {
    Array.from(menuGrid.querySelectorAll('.box')).forEach((box, idx) => {
        box.dataset.category = idx % 2 === 0 ? 'espresso & latte' : 'specialty & brew';
        box.dataset.isDrink = 'true';
        if (!box.querySelector('.dietary-tag')) {
            const tagEl = document.createElement('span');
            tagEl.className = 'dietary-tag';
            tagEl.textContent = DRINK_TAGS[idx % DRINK_TAGS.length];
            box.insertBefore(tagEl, box.firstChild);
        }
    });

    PASTRY_ITEMS.forEach((pastry) => {
        const card = document.createElement('div');
        card.className = 'box';
        card.dataset.category = 'pastries & bites';
        card.dataset.isDrink = 'false';
        card.innerHTML = `
            <span class="dietary-tag">${pastry.tag}</span>
            <img src="${pastry.img}" alt="${pastry.title}">
            <h3>${pastry.title}</h3>
            <p class="menu-sub-note">${pastry.note}</p>
            <div class="price">$${pastry.price.toFixed(2)} <span>$${pastry.oldPrice.toFixed(2)}</span></div>
            <a href="#" class="btn">add to cart</a>
        `;
        menuGrid.appendChild(card);
    });
}

// ---------------- SHOPPING CART & ORDER SYSTEM ----------------
function parsePrice(text) {
    const match = String(text || '').match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : 15.99;
}

function updateCartBadge() {
    if (!cartBtn) return;
    const loggedIn = isLoggedIn();
    const totalCount = loggedIn ? cartItems.reduce((sum, item) => sum + item.qty, 0) : 0;
    let badge = cartBtn.querySelector('.cart-badge');
    if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-badge';
        cartBtn.appendChild(badge);
    }
    badge.textContent = String(totalCount);
    badge.style.display = totalCount > 0 ? 'inline-block' : 'none';
}

function addToCart(title, price, img, meta = '') {
    if (!isLoggedIn()) return;
    const cleanTitle = (title || 'Specialty Coffee').trim();
    const cleanPrice = parsePrice(price);
    const cleanImg = img || 'cart-item-1.png';
    const cleanMeta = meta.trim();
    const id = `${cleanTitle}|${cleanMeta}`.toLowerCase().replace(/\s+/g, '-');

    const existing = cartItems.find((item) => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cartItems.push({ id, title: cleanTitle, meta: cleanMeta, price: cleanPrice, img: cleanImg, qty: 1 });
    }
    saveCart();
    renderCart();
    showToast(`Added "${cleanTitle}" to cart`);
}

function renderCart() {
    updateCartBadge();
    if (!cartContainer) return;

    const checkoutBtn = cartContainer.querySelector('.btn');
    cartContainer.querySelectorAll('.cart-item, .cart-total, .cart-empty').forEach((n) => n.remove());

    if (!isLoggedIn()) {
        const emptyEl = document.createElement('p');
        emptyEl.className = 'cart-empty';
        emptyEl.textContent = 'Please sign in to view or build your coffee cart.';
        cartContainer.insertBefore(emptyEl, checkoutBtn || null);
        return;
    }

    if (cartItems.length === 0) {
        const emptyEl = document.createElement('p');
        emptyEl.className = 'cart-empty';
        emptyEl.textContent = 'Your cart is empty. Add drinks, pastries, or beans!';
        cartContainer.insertBefore(emptyEl, checkoutBtn || null);
    } else {
        cartItems.forEach((item) => {
            const row = document.createElement('div');
            row.className = 'cart-item';
            row.dataset.id = item.id;
            row.innerHTML = `
                <span class="fa fa-times" title="Remove item"></span>
                <img src="${item.img}" alt="${item.title}">
                <div class="content">
                    <h3>${item.title}</h3>
                    ${item.meta ? `<div class="cart-item-meta">${item.meta}</div>` : ''}
                    <div class="price">$${item.price.toFixed(2)}/-</div>
                    <div class="qty-controls">
                        <button type="button" class="qty-btn minus" aria-label="Decrease quantity">-</button>
                        <span class="qty-val">${item.qty}</span>
                        <button type="button" class="qty-btn plus" aria-label="Increase quantity">+</button>
                    </div>
                </div>
            `;
            cartContainer.insertBefore(row, checkoutBtn || null);
        });
    }

    const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const totalEl = document.createElement('div');
    totalEl.className = 'cart-total';
    totalEl.innerHTML = `Total: <span>$${total.toFixed(2)}</span>`;
    cartContainer.insertBefore(totalEl, checkoutBtn || null);
}

cartContainer?.addEventListener('click', (e) => {
    if (!isLoggedIn()) return;
    const itemEl = e.target.closest('.cart-item');
    const id = itemEl?.dataset.id;
    if (!id) return;

    if (e.target.classList.contains('fa-times')) {
        cartItems = cartItems.filter((i) => i.id !== id);
    } else if (e.target.classList.contains('plus')) {
        const found = cartItems.find((i) => i.id === id);
        if (found) found.qty += 1;
    } else if (e.target.classList.contains('minus')) {
        const found = cartItems.find((i) => i.id === id);
        if (found) {
            found.qty -= 1;
            if (found.qty <= 0) cartItems = cartItems.filter((i) => i.id !== id);
        }
    } else {
        return;
    }

    saveCart();
    renderCart();
});

// ---------------- CUP SIZE, MILK & PAIRING CUSTOMIZATION MODAL ----------------
function openDrinkCustomizationModal(title, basePrice, img, isDrink) {
    let selectedSize = { label: 'Small (8oz)', extra: 0 };
    let selectedMilk = { label: 'Whole Milk', extra: 0 };

    const pairingSuggestion = isDrink
        ? 'Pairing Tip: Pairs wonderfully with our warm Butter Almond Croissant ($6.49)!'
        : 'Pairing Tip: Enjoy alongside a Velvet Cappuccino or Classic Espresso.';

    const modal = openModal(`
        <h3>Customize ${title}</h3>
        <p class="modal-desc">Personalize your order before adding it to your bag.</p>
        ${isDrink ? `
            <div class="custom-option-group" data-group="size">
                <label>Cup Size</label>
                <div class="option-chip-row">
                    <button type="button" class="option-chip selected" data-label="Small (8oz)" data-extra="0">Small</button>
                    <button type="button" class="option-chip" data-label="Medium (12oz)" data-extra="1">Medium (+$1.00)</button>
                    <button type="button" class="option-chip" data-label="Large (16oz)" data-extra="2">Large (+$2.00)</button>
                </div>
            </div>
            <div class="custom-option-group" data-group="milk">
                <label>Milk Choice</label>
                <div class="option-chip-row">
                    <button type="button" class="option-chip selected" data-label="Whole Milk" data-extra="0">Whole Milk</button>
                    <button type="button" class="option-chip" data-label="Oat Milk" data-extra="0.75">Oat (+$0.75)</button>
                    <button type="button" class="option-chip" data-label="Almond Milk" data-extra="0.75">Almond (+$0.75)</button>
                    <button type="button" class="option-chip" data-label="Soy Milk" data-extra="0.5">Soy (+$0.50)</button>
                </div>
            </div>
        ` : ''}
        <div class="order-checkout-form">
            <input type="text" name="baristaNote" placeholder="Barista note (e.g. Less sweet, Extra hot, Warmed up)">
        </div>
        <div class="pairing-tip-banner">${pairingSuggestion}</div>
        <div class="order-summary-total">Item Price: <span class="custom-final-price">$${basePrice.toFixed(2)}</span></div>
        <button type="button" class="btn confirm-custom-add">add customized item to cart</button>
    `);

    const priceDisplay = modal.querySelector('.custom-final-price');
    function refreshCustomPrice() {
        const total = basePrice + selectedSize.extra + selectedMilk.extra;
        if (priceDisplay) priceDisplay.textContent = `$${total.toFixed(2)}`;
    }

    modal.querySelectorAll('.custom-option-group').forEach((group) => {
        const groupName = group.dataset.group;
        group.querySelectorAll('.option-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                group.querySelectorAll('.option-chip').forEach((c) => c.classList.remove('selected'));
                chip.classList.add('selected');
                const info = { label: chip.dataset.label, extra: parseFloat(chip.dataset.extra || '0') };
                if (groupName === 'size') selectedSize = info;
                if (groupName === 'milk') selectedMilk = info;
                refreshCustomPrice();
            });
        });
    });

    modal.querySelector('.confirm-custom-add')?.addEventListener('click', () => {
        const note = modal.querySelector('input[name="baristaNote"]')?.value.trim() || '';
        const finalPrice = basePrice + selectedSize.extra + selectedMilk.extra;
        const metaParts = [];
        if (isDrink) {
            metaParts.push(selectedSize.label, selectedMilk.label);
        }
        if (note) metaParts.push(`Note: ${note}`);

        addToCart(title, finalPrice, img, metaParts.join(' · '));
        modal.remove();
        cartContainer?.classList.add('active');
        navbar?.classList.remove('active');
        searchForm?.classList.remove('active');
    });
}

document.querySelectorAll('.menu .box .btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const box = btn.closest('.box');
        const img = box?.querySelector('img')?.getAttribute('src') || 'cart-item-1.png';
        const title = box?.querySelector('h3')?.textContent.trim() || 'Specialty Coffee';
        const price = parsePrice(box?.querySelector('.price')?.childNodes[0]?.textContent || '$15.99');
        const isDrink = box?.dataset.isDrink !== 'false';

        requireAuth(() => {
            openDrinkCustomizationModal(title, price, img, isDrink);
        });
    });
});

document.querySelectorAll('.product .box .icons .fa-shopping-cart').forEach((icon) => {
    icon.addEventListener('click', (e) => {
        e.preventDefault();
        const box = icon.closest('.box');
        const img = box?.querySelector('.image img')?.getAttribute('src') || 'product-1.png';
        const title = box?.querySelector('.content h3')?.textContent.trim() || 'Whole Bean Coffee';
        const priceText = box?.querySelector('.content .price')?.childNodes[0]?.textContent || '$15.99';

        requireAuth(() => {
            addToCart(title, priceText, img, 'Whole Bean · 250g');
            cartContainer?.classList.add('active');
            navbar?.classList.remove('active');
            searchForm?.classList.remove('active');
        });
    });
});

// ---------------- MODALS ----------------
function openModal(htmlContent) {
    document.querySelector('.cafe-modal-backdrop')?.remove();
    const backdrop = document.createElement('div');
    backdrop.className = 'cafe-modal-backdrop';
    backdrop.innerHTML = `
        <div class="cafe-modal" role="dialog" aria-modal="true">
            <button type="button" class="cafe-modal-close" aria-label="Close modal">×</button>
            ${htmlContent}
        </div>
    `;
    document.body.appendChild(backdrop);
    backdrop.querySelector('.cafe-modal-close')?.addEventListener('click', () => backdrop.remove());
    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.remove();
    });
    return backdrop;
}

// ---------------- CHECKOUT MODAL WITH PROMO CODE (SARAHA10) ----------------
function proceedToCheckoutModal() {
    if (cartItems.length === 0) {
        openModal(`
            <h3>Your Cart is Empty</h3>
            <p class="modal-desc">Pick a drink from our Menu or coffee beans from Products to place an order.</p>
            <a href="menu.html" class="btn">explore menu</a>
        `);
        return;
    }

    const user = getCurrentUser();
    const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const summaryHtml = cartItems
        .map(
            (i) =>
                `<li><span>${i.title}${i.meta ? ` (${i.meta})` : ''} × ${i.qty}</span><strong>$${(
                    i.price * i.qty
                ).toFixed(2)}</strong></li>`
        )
        .join('');

    const modal = openModal(`
        <h3>Order Summary & Checkout</h3>
        <ul class="order-summary-list">${summaryHtml}</ul>
        <div class="order-checkout-form">
            <div class="promo-row">
                <input type="text" name="promoCode" placeholder="Promo code (try SARAHA10)">
                <button type="button" class="btn apply-promo-btn">apply</button>
            </div>
        </div>
        <div class="order-summary-total">Total Amount: <span class="checkout-final-total">$${subtotal.toFixed(2)}</span></div>
        <form class="order-checkout-form checkout-submit-form">
            <input type="text" name="customerName" value="${user?.name || ''}" placeholder="Your Full Name" required minlength="2">
            <input type="tel" name="customerPhone" placeholder="Phone Number" required minlength="7">
            <select name="orderType" aria-label="Order option">
                <option value="Delivery">Cafe Delivery</option>
                <option value="Pickup">Counter Pickup</option>
                <option value="Dine-In">Table Dine-In</option>
            </select>
            <input type="text" name="customerAddress" placeholder="Delivery Address or Table Number" required minlength="2">
            <input type="text" name="orderNote" placeholder="Special delivery or kitchen instructions (optional)">
            <button type="submit" class="btn">place coffee order</button>
            <p class="form-feedback"></p>
        </form>
    `);

    const totalSpan = modal.querySelector('.checkout-final-total');
    const feedback = modal.querySelector('.form-feedback');

    modal.querySelector('.apply-promo-btn')?.addEventListener('click', () => {
        const code = (modal.querySelector('input[name="promoCode"]')?.value || '').trim().toUpperCase();
        if (code === 'SARAHA10') {
            const discounted = subtotal * 0.9;
            if (totalSpan) totalSpan.textContent = `$${discounted.toFixed(2)} (10% off)`;
            if (feedback) {
                feedback.className = 'form-feedback success';
                feedback.textContent = 'Promo code SARAHA10 applied! You saved 10%.';
            }
        } else {
            if (totalSpan) totalSpan.textContent = `$${subtotal.toFixed(2)}`;
            if (feedback) {
                feedback.className = 'form-feedback error';
                feedback.textContent = 'Invalid promo code. Try SARAHA10 for 10% off.';
            }
        }
    });

    modal.querySelector('.checkout-submit-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const code = `SC-${Math.floor(1000 + Math.random() * 9000)}`;
        cartItems = [];
        saveCart();
        renderCart();
        if (feedback) {
            feedback.className = 'form-feedback success';
            feedback.textContent = `Order ${code} confirmed for ${user?.name || 'Guest'}!`;
        }
        showToast(`Order ${code} placed!`);
        setTimeout(() => modal.remove(), 1800);
    });
}

cartContainer?.querySelector('.btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    requireAuth(proceedToCheckoutModal);
});

// ---------------- INTERACTIVE BLOG READER MODAL ----------------
const BLOG_ARTICLES = [
    {
        slug: 'tasty-and-refreshing-coffee',
        title: 'Tasty and Refreshing Coffee',
        meta: 'By Admin · 21st May, 2024 · 3 min read',
        img: 'blog-1.jpeg',
        featuredDrink: { title: 'velvet cappuccino', price: 14.99, img: 'menu-2.png' },
        paragraphs: [
            'A truly memorable morning cup comes down to two fundamentals: clean espresso extraction and silky steamed microfoam. When espresso extracts between 25 and 30 seconds at 93°C, natural sugars caramelize without pulling harsh bitterness from the grind.',
            'For milk-based drinks like cappuccinos and flat whites, keep cold milk swirling in the pitcher until it reaches 60°C–65°C. Overheating scorches milk proteins and hides the subtle chocolate and toasted-nut notes in our medium-roast Arabica beans.',
            'At Saraha Coffee, every shot is dialed in each morning so your first sip feels balanced, sweet, and effortless.'
        ]
    },
    {
        slug: 'art-of-slow-morning-brews',
        title: 'Art of Slow Morning Brews',
        meta: 'By Admin · 28th May, 2024 · 4 min read',
        img: 'blog-2.jpeg',
        featuredDrink: { title: 'hazelnut cream brew', price: 16.49, img: 'menu-6.png' },
        paragraphs: [
            'Slow manual brewing methods—such as V60 pour-over and AeroPress—reward patience with clarity and floral aroma that high-pressure machines often mask.',
            'Start with a medium-coarse grind resembling sea salt and rinse your paper filter with hot water first. Pour twice the weight of the coffee grounds in water and let the coffee bloom for 35 seconds so trapped carbon dioxide escapes evenly.',
            'Finish pouring in slow concentric circles over two minutes to highlight crisp citrus, honey, and cocoa notes.'
        ]
    },
    {
        slug: 'keeping-your-beans-fresh',
        title: 'Keeping Your Beans Fresh',
        meta: 'By Admin · 4th June, 2024 · 3 min read',
        img: 'blog-3.jpeg',
        featuredDrink: { title: 'classic espresso', price: 15.99, img: 'menu-1.png' },
        paragraphs: [
            'Roasted coffee beans are delicate agricultural products whose aromatic oils begin fading when exposed to oxygen, heat, moisture, and direct sunlight.',
            'Store whole beans in an opaque, airtight canister inside a cool pantry rather than the refrigerator, where condensation and food odors can dull delicate flavor notes.',
            'For peak crema and sweetness, grind only the exact dose you need right before brewing—and enjoy whole-bean bags within four weeks of the roast date.'
        ]
    }
];

function openBlogReaderModal(articleIndex) {
    const idx = ((articleIndex % BLOG_ARTICLES.length) + BLOG_ARTICLES.length) % BLOG_ARTICLES.length;
    const article = BLOG_ARTICLES[idx];

    const bodyHtml = article.paragraphs.map((para) => `<p class="modal-desc">${para}</p>`).join('');
    const modal = openModal(`
        <img src="${article.img}" alt="${article.title}" style="width:100%; height:22rem; object-fit:cover; border-radius:0.4rem; margin-bottom:1.5rem;">
        <h3>${article.title}</h3>
        <p style="font-size:1.35rem; color:var(--main-color); margin-bottom:1.4rem;">${article.meta}</p>
        ${bodyHtml}
        <div class="pairing-tip-banner">
            <strong>Featured Cup:</strong> Try our ${article.featuredDrink.title} ($${article.featuredDrink.price.toFixed(2)}) while you read.
        </div>
        <div class="hero-actions">
            <button type="button" class="btn blog-order-featured">order featured coffee</button>
            <button type="button" class="btn btn-outline blog-next-article">next article →</button>
        </div>
    `);

    modal.querySelector('.blog-order-featured')?.addEventListener('click', () => {
        modal.remove();
        requireAuth(() => {
            openDrinkCustomizationModal(
                article.featuredDrink.title,
                article.featuredDrink.price,
                article.featuredDrink.img,
                true
            );
        });
    });

    modal.querySelector('.blog-next-article')?.addEventListener('click', () => {
        openBlogReaderModal(idx + 1);
    });
}

document.querySelectorAll('.blog .box').forEach((box, idx) => {
    box.querySelectorAll('.title, .btn').forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            openBlogReaderModal(idx);
        });
    });
});

// ---------------- TABLE RESERVATION MODAL ----------------
function openTableReservationModal() {
    const user = getCurrentUser();
    const today = new Date().toISOString().split('T')[0];
    const modal = openModal(`
        <h3>Reserve a Table</h3>
        <p class="modal-desc">Book a table at Saraha Coffee (Tandi, Chitwan).</p>
        <form class="order-checkout-form reserve-form">
            <input type="text" name="guestName" value="${user?.name || ''}" placeholder="Guest Full Name" required minlength="2">
            <input type="tel" name="guestPhone" placeholder="Contact Number" required minlength="7">
            <input type="date" name="reserveDate" value="${today}" min="${today}" required>
            <select name="reserveTime" aria-label="Preferred time">
                <option value="08:00 AM">08:00 AM - Morning Brew</option>
                <option value="10:30 AM">10:30 AM - Brunch & Latte</option>
                <option value="02:00 PM">02:00 PM - Afternoon Lounge</option>
                <option value="06:30 PM">06:30 PM - Evening Cafe</option>
            </select>
            <select name="guestCount" aria-label="Number of guests">
                <option value="2 Guests">2 Guests</option>
                <option value="4 Guests">4 Guests</option>
                <option value="6 Guests">6 Guests</option>
            </select>
            <button type="submit" class="btn">confirm reservation</button>
            <p class="form-feedback"></p>
        </form>
    `);

    modal.querySelector('.reserve-form')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const feedback = modal.querySelector('.form-feedback');
        if (feedback) {
            feedback.className = 'form-feedback success';
            feedback.textContent = 'Table reserved! We look forward to welcoming you.';
        }
        showToast('Table reservation confirmed!');
        setTimeout(() => modal.remove(), 1600);
    });
}

// ---------------- PRIVATE PER-USER FAVORITES MODAL ----------------
function openFavoritesModal() {
    const user = getCurrentUser();
    const userFavs = getCurrentUserFavorites();

    const itemsHtml = userFavs.length
        ? userFavs
              .map(
                  (item, idx) => `
                <div class="fav-item-row" data-fav-index="${idx}">
                    <div class="fav-item-info">
                        <img src="${item.img || 'product-1.png'}" alt="${item.title}">
                        <div>
                            <div class="fav-item-title">${item.title}</div>
                            <div class="fav-item-price">${item.price}</div>
                        </div>
                    </div>
                    <div class="fav-item-actions">
                        <button type="button" class="small-btn fav-add-cart">add to cart</button>
                        <button type="button" class="small-btn remove fav-remove-btn">remove</button>
                    </div>
                </div>
            `
              )
              .join('')
        : `<p class="modal-desc">No saved favorites yet for <strong>${user?.name || 'your account'}</strong>. Click the heart icon on any product to save it privately to your profile.</p>`;

    const modal = openModal(`
        <h3>${user?.name ? `${user.name.split(' ')[0]}'s` : 'My'} Private Favorites</h3>
        <div class="favorites-list-wrap">${itemsHtml}</div>
    `);

    modal.querySelectorAll('.fav-item-row').forEach((row) => {
        const idx = Number(row.dataset.favIndex);
        const item = userFavs[idx];
        if (!item) return;

        row.querySelector('.fav-add-cart')?.addEventListener('click', () => {
            addToCart(item.title, item.price, item.img, 'Whole Bean · 250g');
            modal.remove();
            cartContainer?.classList.add('active');
        });

        row.querySelector('.fav-remove-btn')?.addEventListener('click', () => {
            const updated = getCurrentUserFavorites();
            updated.splice(idx, 1);
            saveCurrentUserFavorites(updated);
            showToast(`Removed "${item.title}" from your favorites`);
            openFavoritesModal();
        });
    });
}

favBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    requireAuth(openFavoritesModal);
});

// ---------------- BREW GUIDE & FLAVOR NOTES ON PRODUCT CARDS ----------------
const BREW_GUIDES = {
    'nicaragua whole bean': {
        origin: 'Jinotega, Nicaragua',
        roast: 'Medium Roast',
        notes: 'Toasted Almond, Milk Chocolate & Soft Citrus',
        method: 'Pour-Over (V60) or Drip'
    },
    'colombia whole bean': {
        origin: 'Huila, Colombia',
        roast: 'Medium-Dark Roast',
        notes: 'Caramel, Red Apple & Roasted Hazelnut',
        method: 'Espresso or Moka Pot'
    },
    'peru whole bean': {
        origin: 'Chanchamayo, Peru',
        roast: 'Light-Medium Roast',
        notes: 'Floral Honey, Cocoa Nib & Sweet Berry',
        method: 'French Press or AeroPress'
    }
};

document.querySelectorAll('.product .box').forEach((box) => {
    const title = box.querySelector('.content h3')?.textContent.trim() || '';
    const img = box.querySelector('.image img')?.getAttribute('src') || 'product-1.png';
    const priceText = box.querySelector('.content .price')?.childNodes[0]?.textContent.trim() || '$15.99';
    const heartIcon = box.querySelector('.icons .fa-heart');

    heartIcon?.addEventListener('click', (e) => {
        e.preventDefault();
        requireAuth(() => {
            const currentFavs = getCurrentUserFavorites();
            const existsIdx = currentFavs.findIndex((f) => f.title.toLowerCase() === title.toLowerCase());
            if (existsIdx >= 0) {
                currentFavs.splice(existsIdx, 1);
                saveCurrentUserFavorites(currentFavs);
                showToast(`Removed "${title}" from your favorites`);
            } else {
                currentFavs.push({ title, price: priceText, img });
                saveCurrentUserFavorites(currentFavs);
                showToast(`Saved "${title}" to your private favorites`);
            }
        });
    });

    box.querySelector('.icons .fa-eye')?.addEventListener('click', (e) => {
        e.preventDefault();
        const guide = BREW_GUIDES[title.toLowerCase()] || {
            origin: 'Single-Origin Highland Lot',
            roast: 'Small-Batch Medium Roast',
            notes: 'Dark Chocolate, Caramel & Crisp Finish',
            method: 'Espresso or Pour-Over'
        };

        const modal = openModal(`
            <div class="product-detail-modal">
                <img src="${img}" alt="${title}">
                <div>
                    <h3>${title}</h3>
                    <p class="modal-price">${priceText} · 250g Whole Bean</p>
                    <div class="brew-guide-grid">
                        <div class="brew-guide-pill"><strong>Origin</strong>${guide.origin}</div>
                        <div class="brew-guide-pill"><strong>Roast Level</strong>${guide.roast}</div>
                        <div class="brew-guide-pill"><strong>Tasting Notes</strong>${guide.notes}</div>
                        <div class="brew-guide-pill"><strong>Best Brew Method</strong>${guide.method}</div>
                    </div>
                    <button type="button" class="btn modal-add-cart">add to cart</button>
                </div>
            </div>
        `);
        modal.querySelector('.modal-add-cart')?.addEventListener('click', () => {
            requireAuth(() => {
                addToCart(title, priceText, img, 'Whole Bean · 250g');
                modal.remove();
                cartContainer?.classList.add('active');
            });
        });
    });
});

// ---------------- INTERACTIVE COFFEE PAIRING QUIZ ----------------
function openCoffeeQuizModal() {
    const modal = openModal(`
        <h3>Find Your Ideal Coffee Match</h3>
        <p class="modal-desc">Pick your flavor mood and we'll recommend a cup and pastry pairing.</p>
        <div class="custom-option-group">
            <label>1. How bold do you like your coffee?</label>
            <div class="option-chip-row quiz-mood">
                <button type="button" class="option-chip selected" data-val="bold">Bold & Rich</button>
                <button type="button" class="option-chip" data-val="creamy">Smooth & Creamy</button>
                <button type="button" class="option-chip" data-val="sweet">Sweet & Nutty</button>
            </div>
        </div>
        <div class="pairing-tip-banner quiz-result-box">
            <strong>Recommended Match:</strong> Classic Espresso ($15.99) + Dark Chocolate Brownie ($5.99)
        </div>
        <button type="button" class="btn quiz-order-match">customize this drink</button>
    `);

    const matches = {
        bold: { drink: 'classic espresso', price: 15.99, img: 'menu-1.png', text: 'Classic Espresso ($15.99) + Dark Chocolate Brownie ($5.99)' },
        creamy: { drink: 'velvet cappuccino', price: 14.99, img: 'menu-2.png', text: 'Velvet Cappuccino ($14.99) + Butter Almond Croissant ($6.49)' },
        sweet: { drink: 'hazelnut cream brew', price: 16.49, img: 'menu-6.png', text: 'Hazelnut Cream Brew ($16.49) + Avocado Sourdough Toast ($8.99)' }
    };

    let currentChoice = matches.bold;
    const resultBox = modal.querySelector('.quiz-result-box');

    modal.querySelectorAll('.quiz-mood .option-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            modal.querySelectorAll('.quiz-mood .option-chip').forEach((c) => c.classList.remove('selected'));
            chip.classList.add('selected');
            currentChoice = matches[chip.dataset.val] || matches.bold;
            if (resultBox) {
                resultBox.innerHTML = `<strong>Recommended Match:</strong> ${currentChoice.text}`;
            }
        });
    });

    modal.querySelector('.quiz-order-match')?.addEventListener('click', () => {
        modal.remove();
        requireAuth(() => {
            openDrinkCustomizationModal(currentChoice.drink, currentChoice.price, currentChoice.img, true);
        });
    });
}

// About "Explore Menu" -> Cafe Details Modal
document.querySelectorAll('.about .content .btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
        const href = btn.getAttribute('href') || '';
        if (href === '#' || href.includes('menu')) {
            e.preventDefault();
            const status = getCafeStatusInfo();
            const modal = openModal(`
                <h3>Saraha Coffee Cafe & Roastery</h3>
                <p class="modal-desc">Status: <strong>${status.label}</strong></p>
                <div class="cafe-details-grid">
                    <div class="detail-card">
                        <strong>Opening Hours</strong>
                        <span>Mon – Sun: 6:30 AM – 9:00 PM</span>
                    </div>
                    <div class="detail-card">
                        <strong>Location</strong>
                        <span>Tandi, Chitwan</span>
                    </div>
                    <div class="detail-card">
                        <strong>Cafe & Bakery</strong>
                        <span>Espresso Bar, Lattes & Daily Pastries</span>
                    </div>
                    <div class="detail-card">
                        <strong>Roast Standards</strong>
                        <span>Roasted weekly for peak aroma & flavor</span>
                    </div>
                </div>
                <div class="hero-actions">
                    <a href="menu.html" class="btn">view full menu</a>
                    <button type="button" class="btn btn-outline modal-book-table">reserve table</button>
                </div>
            `);
            modal.querySelector('.modal-book-table')?.addEventListener('click', () => {
                modal.remove();
                requireAuth(openTableReservationModal);
            });
        }
    });
});

// Hero CTA, Reserve & Coffee Quiz Buttons
const heroCta = document.querySelector('.home .content .btn');
if (heroCta) {
    heroCta.addEventListener('click', (e) => {
        const menuSection = document.querySelector('#menu');
        if (menuSection) {
            e.preventDefault();
            menuSection.scrollIntoView({ behavior: 'smooth' });
        }
    });
}

const heroContent = document.querySelector('.home .content');
if (heroContent && !heroContent.querySelector('.hero-reserve-btn')) {
    const reserveBtn = document.createElement('button');
    reserveBtn.type = 'button';
    reserveBtn.className = 'btn btn-outline hero-reserve-btn';
    reserveBtn.textContent = 'reserve a table';
    reserveBtn.addEventListener('click', () => requireAuth(openTableReservationModal));
    heroContent.appendChild(reserveBtn);

    const quizBtn = document.createElement('button');
    quizBtn.type = 'button';
    quizBtn.className = 'btn btn-outline hero-quiz-btn';
    quizBtn.textContent = 'coffee quiz';
    quizBtn.addEventListener('click', openCoffeeQuizModal);
    heroContent.appendChild(quizBtn);
}

// ---------------- CATEGORY FILTER TABS ----------------
function setupCategoryFilter(sectionSelector, cardSelector, defaultCategories) {
    const sec = document.querySelector(sectionSelector);
    const grid = sec?.querySelector('.box-container');
    if (!sec || !grid) return;

    const cards = Array.from(grid.querySelectorAll(cardSelector));
    const categorySet = new Set();
    cards.forEach((card, idx) => {
        if (!card.dataset.category) {
            card.dataset.category = defaultCategories[idx % defaultCategories.length];
        }
        categorySet.add(card.dataset.category);
    });

    const tabBar = document.createElement('div');
    tabBar.className = 'filter-tabs';
    ['all', ...categorySet].forEach((cat, i) => {
        const tabBtn = document.createElement('button');
        tabBtn.type = 'button';
        tabBtn.className = `filter-tab${i === 0 ? ' active' : ''}`;
        tabBtn.textContent = cat;
        tabBtn.addEventListener('click', () => {
            tabBar.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('active'));
            tabBtn.classList.add('active');
            cards.forEach((card) => {
                card.style.display = cat === 'all' || card.dataset.category === cat ? '' : 'none';
            });
        });
        tabBar.appendChild(tabBtn);
    });

    grid.parentNode.insertBefore(tabBar, grid);
}

setupCategoryFilter('.menu', '.box', ['espresso & latte', 'specialty & brew']);
setupCategoryFilter('.product', '.box', ['single origin', 'organic roast']);

// ---------------- ANTI-SPAM REVIEWS ----------------
const REVIEWS_STORAGE_KEY = 'saraha_coffee_reviews_v2';
const LAST_REVIEW_TIME_KEY = 'saraha_coffee_last_review_ts';
const reviewSection = document.querySelector('.review');
const reviewContainer = reviewSection?.querySelector('.box-container');

function hasSpamPatterns(text) {
    return /(https?:\/\/|www\.|\.com\/|\.net\/|free money|buy now|viagra|casino|<script)/i.test(text);
}

function loadCustomReviews() {
    try {
        return JSON.parse(localStorage.getItem(REVIEWS_STORAGE_KEY) || '[]');
    } catch (_) {
        return [];
    }
}

function renderCustomReviews() {
    if (!reviewContainer) return;
    reviewContainer.querySelectorAll('.box.user-submitted-review').forEach((b) => b.remove());

    loadCustomReviews().forEach((rev) => {
        const box = document.createElement('div');
        box.className = 'box user-submitted-review';

        const p = document.createElement('p');
        p.textContent = rev.comment;

        const img = document.createElement('img');
        img.src = 'pic-1.png';
        img.alt = rev.name;
        img.className = 'user';

        const h3 = document.createElement('h3');
        h3.textContent = rev.name;

        const stars = document.createElement('div');
        stars.className = 'stars';
        const ratingNum = Math.min(5, Math.max(1, Number(rev.rating) || 5));
        for (let i = 1; i <= 5; i++) {
            const star = document.createElement('i');
            star.className = i <= ratingNum ? 'fa fa-star' : 'fa fa-star-o';
            stars.appendChild(star);
        }

        box.append(p, img, h3, stars);
        reviewContainer.appendChild(box);
    });
}

if (reviewSection && reviewContainer) {
    renderCustomReviews();

    const formWrapper = document.createElement('div');
    formWrapper.className = 'review-form-box';
    formWrapper.innerHTML = `
        <h3>share your coffee review</h3>
        <form class="add-review-form" novalidate>
            <div class="review-form-row">
                <input type="text" id="rev-name" placeholder="Your name (2-40 chars)" maxlength="40" required>
                <select id="rev-rating" aria-label="Rating">
                    <option value="5">5 Stars - Excellent</option>
                    <option value="4">4 Stars - Very Good</option>
                    <option value="3">3 Stars - Good</option>
                    <option value="2">2 Stars - Fair</option>
                    <option value="1">1 Star - Poor</option>
                </select>
            </div>
            <textarea id="rev-comment" rows="3" placeholder="Share your experience (15-350 chars, no links)..." maxlength="350" required></textarea>
            <button type="submit" class="btn">submit review</button>
            <p class="form-feedback" aria-live="polite"></p>
        </form>
    `;
    reviewSection.appendChild(formWrapper);

    const reviewForm = formWrapper.querySelector('.add-review-form');
    reviewForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = reviewForm.querySelector('#rev-name').value.trim();
        const rating = Number(reviewForm.querySelector('#rev-rating').value);
        const comment = reviewForm.querySelector('#rev-comment').value.trim();
        const feedback = reviewForm.querySelector('.form-feedback');

        const lastTs = Number(localStorage.getItem(LAST_REVIEW_TIME_KEY) || 0);
        const remainingSec = Math.ceil((30000 - (Date.now() - lastTs)) / 1000);
        if (remainingSec > 0) {
            feedback.className = 'form-feedback error';
            feedback.textContent = `Please wait ${remainingSec}s before submitting another review.`;
            return;
        }
        if (name.length < 2 || !/^[a-zA-Z\s.'-]+$/.test(name)) {
            feedback.className = 'form-feedback error';
            feedback.textContent = 'Please enter a valid name.';
            return;
        }
        if (comment.length < 15) {
            feedback.className = 'form-feedback error';
            feedback.textContent = 'Please write at least 15 characters.';
            return;
        }
        if (hasSpamPatterns(comment) || hasSpamPatterns(name)) {
            feedback.className = 'form-feedback error';
            feedback.textContent = 'Links or spam phrases are not allowed.';
            return;
        }

        localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify([...loadCustomReviews(), { name, rating, comment }]));
        localStorage.setItem(LAST_REVIEW_TIME_KEY, String(Date.now()));
        renderCustomReviews();
        reviewForm.reset();
        feedback.className = 'form-feedback success';
        feedback.textContent = 'Thank you! Your review has been published.';
        showToast('Review published!');
    });
}

// ---------------- CONTACT VALIDATION ----------------
const contactForm = document.querySelector('.contact form');
const LAST_CONTACT_TIME_KEY = 'saraha_coffee_last_contact_ts';

if (contactForm) {
    let feedbackEl = contactForm.querySelector('.form-feedback');
    if (!feedbackEl) {
        feedbackEl = document.createElement('p');
        feedbackEl.className = 'form-feedback';
        feedbackEl.setAttribute('aria-live', 'polite');
        contactForm.appendChild(feedbackEl);
    }

    contactForm.setAttribute('novalidate', '');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameVal = contactForm.querySelector('input[type="text"]')?.value.trim() || '';
        const emailVal = contactForm.querySelector('input[type="email"]')?.value.trim() || '';
        const phoneVal = contactForm.querySelector('input[type="tel"], input[type="number"]')?.value.trim() || '';

        if (Date.now() - Number(localStorage.getItem(LAST_CONTACT_TIME_KEY) || 0) < 20000) {
            feedbackEl.className = 'form-feedback error';
            feedbackEl.textContent = 'Please wait a few seconds before sending again.';
            return;
        }
        if (nameVal.length < 2 || !/^[a-zA-Z\s.'-]+$/.test(nameVal)) {
            feedbackEl.className = 'form-feedback error';
            feedbackEl.textContent = 'Please enter a valid full name.';
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
            feedbackEl.className = 'form-feedback error';
            feedbackEl.textContent = 'Please enter a valid email address.';
            return;
        }
        const digits = phoneVal.replace(/\D/g, '');
        if (digits.length < 7 || digits.length > 15) {
            feedbackEl.className = 'form-feedback error';
            feedbackEl.textContent = 'Please enter a valid phone number (7–15 digits).';
            return;
        }

        localStorage.setItem(LAST_CONTACT_TIME_KEY, String(Date.now()));
        feedbackEl.className = 'form-feedback success';
        feedbackEl.textContent = 'Message validated and sent! We will reply soon.';
        contactForm.reset();
        showToast('Contact message sent!');
    });
}

// ---------------- FOOTER NEWSLETTER ----------------
const footerEl = document.querySelector('.footer');
if (footerEl && !footerEl.querySelector('.newsletter-box')) {
    const newsletterBox = document.createElement('div');
    newsletterBox.className = 'newsletter-box';
    newsletterBox.innerHTML = `
        <h3>join the coffee club</h3>
        <p>Get fresh roast alerts, seasonal drinks, and weekend cafe offers.</p>
        <form class="newsletter-form" novalidate>
            <input type="email" placeholder="Enter your email address" required>
            <button type="submit" class="btn">subscribe</button>
        </form>
        <p class="form-feedback" aria-live="polite"></p>
    `;
    footerEl.insertBefore(newsletterBox, footerEl.firstChild);

    const nlForm = newsletterBox.querySelector('.newsletter-form');
    const nlFeedback = newsletterBox.querySelector('.form-feedback');
    nlForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = nlForm.querySelector('input')?.value.trim() || '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            nlFeedback.className = 'form-feedback error';
            nlFeedback.textContent = 'Please enter a valid email address.';
            return;
        }
        nlFeedback.className = 'form-feedback success';
        nlFeedback.textContent = 'Subscribed! Welcome to Saraha Coffee Club.';
        nlForm.reset();
        showToast('Subscribed to Coffee Club!');
    });
}

// ---------------- SMART NAVIGATION SEARCH (CAFE, COFFEE, PASTRIES, BEANS, BLOGS & PAGES) ----------------
const CATALOG_ITEMS = [
    // Drinks & Menu
    { title: 'Classic Espresso', tag: 'Menu · Drink', price: 15.99, img: 'menu-1.png', page: 'menu.html', section: '#menu', mode: 'drink' },
    { title: 'Velvet Cappuccino', tag: 'Menu · Drink', price: 14.99, img: 'menu-2.png', page: 'menu.html', section: '#menu', mode: 'drink' },
    { title: 'Caramel Latte', tag: 'Menu · Drink', price: 16.99, img: 'menu-3.png', page: 'menu.html', section: '#menu', mode: 'drink' },
    { title: 'Berry Mocha', tag: 'Menu · Drink', price: 17.99, img: 'menu-4.png', page: 'menu.html', section: '#menu', mode: 'drink' },
    { title: 'Dark Roast Flat White', tag: 'Menu · Drink', price: 15.49, img: 'menu-5.png', page: 'menu.html', section: '#menu', mode: 'drink' },
    { title: 'Hazelnut Cream Brew', tag: 'Menu · Drink', price: 16.49, img: 'menu-6.png', page: 'menu.html', section: '#menu', mode: 'drink' },

    // Pastries & Cafe Bites
    { title: 'Butter Almond Croissant', tag: 'Pastry & Bites', price: 6.49, img: 'menu-2.png', page: 'menu.html', section: '#menu', mode: 'pastry' },
    { title: 'Dark Chocolate Brownie', tag: 'Pastry & Bites', price: 5.99, img: 'menu-4.png', page: 'menu.html', section: '#menu', mode: 'pastry' },
    { title: 'Avocado Sourdough Toast', tag: 'Pastry & Bites', price: 8.99, img: 'menu-5.png', page: 'menu.html', section: '#menu', mode: 'pastry' },

    // Whole Bean Products
    { title: 'Nicaragua Whole Bean', tag: 'Product · Bean', price: 15.99, img: 'product-1.png', page: 'product.html', section: '#product', mode: 'bean' },
    { title: 'Colombia Whole Bean', tag: 'Product · Bean', price: 17.99, img: 'product-2.png', page: 'product.html', section: '#product', mode: 'bean' },
    { title: 'Peru Whole Bean', tag: 'Product · Bean', price: 16.99, img: 'product-3.png', page: 'product.html', section: '#product', mode: 'bean' },

    // Blogs
    { title: 'Tasty and Refreshing Coffee', tag: 'Blog · Guide', price: 0, img: 'blog-1.jpeg', page: 'blog.html', section: '#blog', blogIdx: 0, mode: 'blog' },
    { title: 'Art of Slow Morning Brews', tag: 'Blog · Guide', price: 0, img: 'blog-2.jpeg', page: 'blog.html', section: '#blog', blogIdx: 1, mode: 'blog' },
    { title: 'Keeping Your Beans Fresh', tag: 'Blog · Storage', price: 0, img: 'blog-3.jpeg', page: 'blog.html', section: '#blog', blogIdx: 2, mode: 'blog' },

    // Cafe Info, Location, Hours & Pages
    { title: 'About Saraha Coffee Roastery', tag: 'Cafe Info · About', price: 0, img: 'about-img.jpeg', page: 'about.html', section: '#about', mode: 'navigate' },
    { title: 'Cafe Hours & Tandi Location', tag: 'Cafe · Hours & Map', price: 0, img: 'about-img.jpeg', page: 'contact.html', section: '#contact', mode: 'cafe-info' },
    { title: 'Reserve a Table', tag: 'Cafe · Booking', price: 0, img: 'home-img.jpeg', page: 'index.html', section: '#home', mode: 'reserve' },
    { title: 'Customer Reviews', tag: 'Cafe · Reviews', price: 0, img: 'pic-1.png', page: 'review.html', section: '#review', mode: 'navigate' },
    { title: 'Contact Us & Map', tag: 'Cafe · Contact', price: 0, img: 'about-img.jpeg', page: 'contact.html', section: '#contact', mode: 'navigate' }
];

let resultsDropdown = searchForm?.querySelector('.search-results-dropdown');
if (searchForm && !resultsDropdown) {
    const inputEl = searchForm.querySelector('input');
    if (inputEl) {
        const wrap = document.createElement('div');
        wrap.className = 'search-input-row';
        inputEl.parentNode.insertBefore(wrap, inputEl);
        wrap.appendChild(inputEl);
        const labelEl = searchForm.querySelector('label');
        if (labelEl) wrap.appendChild(labelEl);
    }

    resultsDropdown = document.createElement('div');
    resultsDropdown.className = 'search-results-dropdown';
    searchForm.appendChild(resultsDropdown);
}

function getCurrentHtmlFileName() {
    const pathPart = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return pathPart || 'index.html';
}

function navigateToItemLocation(item, highlightQuery = '') {
    if (!item) return;
    searchForm?.classList.remove('active');

    if (item.mode === 'blog' && typeof item.blogIdx === 'number') {
        openBlogReaderModal(item.blogIdx);
        return;
    }

    if (item.mode === 'cafe-info') {
        document.querySelector('.about .content .btn')?.click();
        return;
    }

    if (item.mode === 'reserve') {
        requireAuth(openTableReservationModal);
        return;
    }

    const currentPage = getCurrentHtmlFileName();
    const targetPage = (item.page || 'index.html').toLowerCase();
    const targetSection = item.section || '';

    if (currentPage === targetPage && targetSection) {
        const secEl = document.querySelector(targetSection);
        if (secEl) {
            secEl.scrollIntoView({ behavior: 'smooth' });
            const matchedCard = Array.from(secEl.querySelectorAll('.box')).find((card) =>
                card.textContent.toLowerCase().includes((highlightQuery || item.title).toLowerCase())
            );
            if (matchedCard) {
                matchedCard.style.boxShadow = '0 0 0 0.25rem var(--main-color)';
                setTimeout(() => {
                    matchedCard.style.boxShadow = '';
                }, 1800);
            }
            showToast(`Navigated to ${item.title}`);
            return;
        }
    }

    const hashPart = targetSection ? `#${targetSection.replace(/^#/, '')}` : '';
    window.location.href = `${targetPage}${hashPart}`;
}

function getMatchingSearchItems(rawQuery) {
    const query = String(rawQuery || '').toLowerCase().trim();
    if (!query) return [];

    // Keyword aliases for natural cafe queries
    const expandedTerms = [query];
    if (/(open|close|hours|time|timing|tandi|chitwan|address|map)/i.test(query)) {
        expandedTerms.push('hours', 'tandi', 'contact', 'about');
    }
    if (/(table|book|seat|reservation)/i.test(query)) {
        expandedTerms.push('reserve');
    }
    if (/(pastry|croissant|brownie|toast|food|bite|snack)/i.test(query)) {
        expandedTerms.push('pastry', 'croissant', 'brownie', 'toast');
    }

    return CATALOG_ITEMS.filter((item) => {
        const haystack = `${item.title} ${item.tag} ${item.mode}`.toLowerCase();
        return expandedTerms.some((term) => haystack.includes(term));
    });
}

function renderSearchResults(rawQuery) {
    if (!resultsDropdown) return;
    const query = String(rawQuery || '').toLowerCase().trim();

    document.querySelectorAll('.menu .box, .product .box, .blog .box').forEach((card) => {
        const matches = !query || card.textContent.toLowerCase().includes(query);
        card.style.display = matches ? '' : 'none';
    });

    if (!query) {
        resultsDropdown.innerHTML = `<div class="search-empty-msg">Search coffee, pastries, beans, cafe hours, Tandi location, or blogs.</div>`;
        return;
    }

    const matches = getMatchingSearchItems(query);
    if (matches.length === 0) {
        resultsDropdown.innerHTML = `<div class="search-empty-msg">No matches for "${rawQuery}". Try "espresso", "croissant", "hours", or "blog".</div>`;
        return;
    }

    resultsDropdown.innerHTML = matches
        .map(
            (item, idx) => `
            <div class="search-result-item" data-search-idx="${idx}">
                <div class="search-result-meta">
                    <strong>${item.title}</strong>
                    <span class="search-result-tag">${item.tag}${item.price ? ` · $${item.price.toFixed(2)}` : ''}</span>
                </div>
                <button type="button" class="search-result-action">go</button>
            </div>
        `
        )
        .join('');

    resultsDropdown.querySelectorAll('.search-result-item').forEach((row) => {
        const matchObj = matches[Number(row.dataset.searchIdx)];
        if (!matchObj) return;
        row.addEventListener('click', (e) => {
            e.stopPropagation();
            navigateToItemLocation(matchObj, query);
        });
    });
}

const searchBox = document.querySelector('#search-box');
searchBox?.addEventListener('input', () => {
    renderSearchResults(searchBox.value);
});

searchBox?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        const matches = getMatchingSearchItems(searchBox.value);
        if (matches.length > 0) {
            navigateToItemLocation(matches[0], searchBox.value);
        }
    }
});

// Clicking the magnifying glass icon inside search-form also navigates to top match
searchForm?.querySelector('label[for="search-box"]')?.addEventListener('click', (e) => {
    const val = searchBox?.value.trim() || '';
    if (!val) return;
    const matches = getMatchingSearchItems(val);
    if (matches.length > 0) {
        e.preventDefault();
        navigateToItemLocation(matches[0], val);
    }
});

updateHeaderAuthUI();
updateFavBadgeAndHearts();
renderCart();