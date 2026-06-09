document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Navigation on Scroll
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Menu Filtering Logic
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuCards = document.querySelectorAll('.menu-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            menuCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    card.style.display = 'flex';
                    card.style.animation = 'fadeInUp 0.4s ease forwards';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // 3. "Are You Late?" Time Calculator Widget
    const widgetForm = document.getElementById('late-widget-form');
    const widgetResult = document.getElementById('widget-result');
    const verdictTitle = document.getElementById('verdict-title');
    const verdictText = document.getElementById('verdict-text');

    const prepTimes = {
        'espresso': 90,       // 1.5 mins
        'flat-white': 180,    // 3 mins
        'nitro-cold': 20,     // 20 secs
        'pour-over': 240,     // 4 mins
        'drip-coffee': 60,     // 1 min
        'pastry': 30          // 30 secs
    };

    const friendlyNames = {
        'espresso': 'Double Espresso',
        'flat-white': 'Flat White',
        'nitro-cold': 'Nitro Cold Brew',
        'pour-over': 'Craft Pour-Over',
        'drip-coffee': 'House Drip Coffee',
        'pastry': 'Warm Butter Croissant'
    };

    widgetForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const meetingTimeVal = document.getElementById('meeting-time').value;
        const selectedItem = document.getElementById('coffee-select').value;

        if (!meetingTimeVal) {
            alert('Please select your meeting time.');
            return;
        }

        const now = new Date();
        const currentHours = now.getHours();
        const currentMinutes = now.getMinutes();

        const [meetingHours, meetingMinutes] = meetingTimeVal.split(':').map(Number);

        const currentTotalMinutes = currentHours * 60 + currentMinutes;
        let meetingTotalMinutes = meetingHours * 60 + meetingMinutes;

        if (meetingTotalMinutes < currentTotalMinutes) {
            meetingTotalMinutes += 24 * 60;
        }

        const minutesLeft = meetingTotalMinutes - currentTotalMinutes;

        const prepSeconds = prepTimes[selectedItem];
        const prepMinutes = prepSeconds / 60;
        const walkBufferMinutes = 5;
        const totalNeededMinutes = prepMinutes + walkBufferMinutes;
        const spareMinutes = Math.floor(minutesLeft - totalNeededMinutes);

        let verdict = '';
        let title = '';
        let borderLeftColor = '#d4af37';

        if (minutesLeft <= 0) {
            title = '⚠️ You are already late!';
            verdict = `Your meeting started or is starting right now. Skip ordering for now and run! We will be here to serve you a relaxing cup of coffee when your meeting finishes.`;
            borderLeftColor = '#ef4444';
        } else if (spareMinutes > 10) {
            title = '☕ Perfect Timing! You are Safe.';
            verdict = `You have <strong>${minutesLeft} minutes</strong> until your meeting. A freshly prepared <strong>${friendlyNames[selectedItem]}</strong> takes only <strong>${Math.ceil(prepMinutes)} minutes</strong> to brew. You'll walk into your meeting with <strong>${spareMinutes} minutes to spare</strong>!`;
            borderLeftColor = '#10b981';
        } else if (spareMinutes >= 0 && spareMinutes <= 10) {
            title = '⚡ Cutting it close! Speed up.';
            verdict = `You have <strong>${minutesLeft} minutes</strong> left. Preparing your <strong>${friendlyNames[selectedItem]}</strong> will take <strong>${Math.ceil(prepMinutes)} minutes</strong>. With a 5-minute walk, you will arrive with just <strong>${spareMinutes} minutes</strong> to spare. Order now and stand close to the bar!`;
            borderLeftColor = '#f59e0b';
        } else {
            title = '❌ You will be late!';
            const diff = Math.abs(spareMinutes);
            
            let alternativeSuggestion = '';
            if (selectedItem !== 'nitro-cold') {
                alternativeSuggestion = `<strong>Alternative:</strong> Switch your order to a <strong>Nitro Cold Brew</strong> (ready in 20 seconds) to save ${Math.ceil(prepMinutes - 0.3)} minutes.`;
            } else {
                alternativeSuggestion = `Even with our fastest pour, the walking time alone will make you late. We suggest ordering after your meeting!`;
            }

            verdict = `You have only <strong>${minutesLeft} minutes</strong> left, but a <strong>${friendlyNames[selectedItem]}</strong> + travel buffer requires <strong>${Math.ceil(totalNeededMinutes)} minutes</strong>. You would arrive <strong>${diff} minutes late</strong>. <br><br>${alternativeSuggestion}`;
            borderLeftColor = '#ef4444';
        }

        verdictTitle.innerHTML = title;
        verdictTitle.style.color = borderLeftColor;
        verdictText.innerHTML = verdict;
        
        widgetResult.style.borderLeftColor = borderLeftColor;
        widgetResult.classList.add('show');
        
        widgetResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    // 4. PRECISION PICK-UP CART DRAWER & COUNTDOWN SYSTEM
    let cart = [];
    let countdownInterval = null;
    let totalPrepTimeSeconds = 0;

    // Elements
    const floatingCartBtn = document.getElementById('floating-cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const navOrderBtn = document.getElementById('nav-order-btn');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartBadge = document.getElementById('cart-badge');
    const cartEmptyState = document.getElementById('cart-empty-state');
    const cartFilledState = document.getElementById('cart-filled-state');
    const cartActiveState = document.getElementById('cart-active-order-state');
    const cartItemsList = document.getElementById('cart-items-list');
    const cartStartBtn = document.getElementById('cart-start-btn');
    
    // Summary Fields
    const cartBrewTimeEl = document.getElementById('cart-brew-time');
    const cartTotalQtyEl = document.getElementById('cart-total-qty');
    const cartTotalPriceEl = document.getElementById('cart-total-price');
    
    // Scheduling Fields
    const pickupTimeSelect = document.getElementById('pickup-time-select');
    const customPickupTimeGroup = document.getElementById('custom-pickup-time-group');
    const pickupTimeInput = document.getElementById('pickup-time');
    const pickupTimeWarning = document.getElementById('pickup-time-warning');
    const placePickupOrderBtn = document.getElementById('place-pickup-order-btn');
    
    // Countdown State Elements
    const countdownTimerEl = document.getElementById('countdown-timer');
    const countdownProgressBar = document.getElementById('countdown-progress-bar');
    const countdownInstruction = document.getElementById('countdown-instruction');
    const orderSummaryItems = document.getElementById('order-summary-items');
    const summaryPickupTime = document.getElementById('summary-pickup-time');
    const cancelOrderBtn = document.getElementById('cancel-order-btn');

    // Load active order from localStorage if exists
    initActiveOrder();

    // Toggle Drawer Open / Close
    function openCart() {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('open');
        renderCart();
    }

    function closeCart() {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('open');
    }

    floatingCartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    if (navOrderBtn) {
        navOrderBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openCart();
        });
    }
    
    cartStartBtn.addEventListener('click', () => {
        closeCart();
        document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
    });

    // Add Item to Cart
    const addToOrderBtns = document.querySelectorAll('.add-to-order-btn');
    addToOrderBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            const prep = parseInt(btn.getAttribute('data-prep'), 10);

            // Add animation to the clicked button
            btn.innerHTML = '⚡ Added!';
            btn.style.backgroundColor = 'var(--accent-gold)';
            btn.style.borderColor = 'var(--accent-gold)';
            btn.style.color = 'var(--primary-dark)';
            
            setTimeout(() => {
                btn.innerHTML = 'Add to Order';
                btn.style.backgroundColor = 'transparent';
                btn.style.borderColor = 'var(--primary-warm)';
                btn.style.color = 'var(--primary-warm)';
            }, 1000);

            // If active order is running, clear it before starting new order
            if (countdownInterval) {
                clearActiveCountdown();
            }

            const existingIndex = cart.findIndex(item => item.id === id);
            if (existingIndex > -1) {
                cart[existingIndex].qty += 1;
            } else {
                cart.push({ id, name, price, prep, qty: 1 });
            }

            updateBadge();
            openCart();
        });
    });

    function updateBadge() {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        cartBadge.textContent = totalItems;
        // Pulse animation on badge
        cartBadge.style.animation = 'none';
        setTimeout(() => {
            cartBadge.style.animation = 'pulse 0.5s ease';
        }, 10);
    }

    // Calculate Dynamic Brewing time
    // Rules: Drinks are prepared in parallel. 
    // Max single prep time + 15 seconds for each additional item in queue
    function calculateBrewTimeSeconds() {
        if (cart.length === 0) return 0;
        const maxSinglePrep = Math.max(...cart.map(item => item.prep));
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const additionalItemsBuffer = (totalQty - 1) * 15; // 15 seconds per extra beverage/item
        return maxSinglePrep + additionalItemsBuffer;
    }

    // Render Cart Items
    function renderCart() {
        // Toggle view states based on whether there's an active order or if cart is empty/filled
        if (localStorage.getItem('activeOrderTimeTarget')) {
            cartEmptyState.style.display = 'none';
            cartFilledState.style.display = 'none';
            cartActiveState.style.display = 'block';
            return;
        }

        cartActiveState.style.display = 'none';

        if (cart.length === 0) {
            cartEmptyState.style.display = 'block';
            cartFilledState.style.display = 'none';
            return;
        }

        cartEmptyState.style.display = 'none';
        cartFilledState.style.display = 'block';
        
        cartItemsList.innerHTML = '';
        let totalPrice = 0;
        let totalQty = 0;

        cart.forEach(item => {
            const itemPriceTotal = item.price * item.qty;
            totalPrice += itemPriceTotal;
            totalQty += item.qty;

            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)} | ⏱️ Prep: ${item.prep}s</p>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn minus-qty" data-id="${item.id}">&minus;</button>
                    <span class="cart-item-qty">${item.qty}</span>
                    <button class="qty-btn plus-qty" data-id="${item.id}">&plus;</button>
                    <button class="delete-item-btn" data-id="${item.id}" aria-label="Remove item">&times;</button>
                </div>
            `;
            cartItemsList.appendChild(itemEl);
        });

        totalPrepTimeSeconds = calculateBrewTimeSeconds();
        const minutes = Math.floor(totalPrepTimeSeconds / 60);
        const seconds = totalPrepTimeSeconds % 60;
        
        cartBrewTimeEl.textContent = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
        cartTotalQtyEl.textContent = totalQty;
        cartTotalPriceEl.textContent = `$${totalPrice.toFixed(2)}`;

        // Re-validate custom time constraints if visible
        validateCustomPickupTime();

        // Control Listeners
        cartItemsList.querySelectorAll('.plus-qty').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const idx = cart.findIndex(item => item.id === id);
                if (idx > -1) {
                    cart[idx].qty += 1;
                    updateBadge();
                    renderCart();
                }
            });
        });

        cartItemsList.querySelectorAll('.minus-qty').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const idx = cart.findIndex(item => item.id === id);
                if (idx > -1) {
                    cart[idx].qty -= 1;
                    if (cart[idx].qty <= 0) {
                        cart.splice(idx, 1);
                    }
                    updateBadge();
                    renderCart();
                }
            });
        });

        cartItemsList.querySelectorAll('.delete-item-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const idx = cart.findIndex(item => item.id === id);
                if (idx > -1) {
                    cart.splice(idx, 1);
                    updateBadge();
                    renderCart();
                }
            });
        });
    }

    // Schedule Mode Changes
    pickupTimeSelect.addEventListener('change', () => {
        if (pickupTimeSelect.value === 'custom') {
            customPickupTimeGroup.style.display = 'block';
            // Set default custom pickup time to now + totalPrepTime rounded up to next minute
            const defaultTime = new Date(Date.now() + (totalPrepTimeSeconds + 60) * 1000);
            const hrs = String(defaultTime.getHours()).padStart(2, '0');
            const mins = String(defaultTime.getMinutes()).padStart(2, '0');
            pickupTimeInput.value = `${hrs}:${mins}`;
            validateCustomPickupTime();
        } else {
            customPickupTimeGroup.style.display = 'none';
            pickupTimeWarning.textContent = '';
        }
    });

    pickupTimeInput.addEventListener('input', validateCustomPickupTime);

    function validateCustomPickupTime() {
        if (pickupTimeSelect.value !== 'custom') return true;

        const timeVal = pickupTimeInput.value;
        if (!timeVal) {
            pickupTimeWarning.textContent = 'Please choose a target time.';
            return false;
        }

        const now = new Date();
        const [hrs, mins] = timeVal.split(':').map(Number);
        
        const targetDate = new Date();
        targetDate.setHours(hrs, mins, 0, 0);

        if (targetDate.getTime() < now.getTime()) {
            // Assume tomorrow if selected time is earlier than current time
            targetDate.setDate(targetDate.getDate() + 1);
        }

        const msDiff = targetDate.getTime() - now.getTime();
        const secondsDiff = msDiff / 1000;

        if (secondsDiff < totalPrepTimeSeconds) {
            const minMins = Math.ceil(totalPrepTimeSeconds / 60);
            pickupTimeWarning.textContent = `⚠️ Warning: Brewing takes ${minMins} mins. Selected pickup time is too early.`;
            return false;
        }

        pickupTimeWarning.textContent = '';
        return true;
    }

    // Scheduling Checkout Order
    placePickupOrderBtn.addEventListener('click', () => {
        if (pickupTimeSelect.value === 'custom' && !validateCustomPickupTime()) {
            alert('Your chosen pick-up time is too early for our baristas to prepare. Please adjust the time.');
            return;
        }

        const now = Date.now();
        let targetEpoch = now + totalPrepTimeSeconds * 1000;
        let targetLabel = 'ASAP';

        if (pickupTimeSelect.value === 'custom') {
            const [hrs, mins] = pickupTimeInput.value.split(':').map(Number);
            const targetDate = new Date();
            targetDate.setHours(hrs, mins, 0, 0);
            if (targetDate.getTime() < now) {
                targetDate.setDate(targetDate.getDate() + 1);
            }
            targetEpoch = targetDate.getTime();
            targetLabel = `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
        }

        const orderDetails = {
            items: cart,
            pickupTime: targetLabel,
            timeStarted: now,
            timeTarget: targetEpoch,
            totalDuration: (targetEpoch - now) / 1000
        };

        localStorage.setItem('activeOrder', JSON.stringify(orderDetails));
        localStorage.setItem('activeOrderTimeTarget', targetEpoch.toString());
        localStorage.setItem('activeOrderTimeStarted', now.toString());
        localStorage.setItem('activeOrderDuration', orderDetails.totalDuration.toString());

        // Clear cart array
        cart = [];
        updateBadge();

        startActiveCountdown(orderDetails);
    });

    // Active Countdown Implementation
    function initActiveOrder() {
        const targetStr = localStorage.getItem('activeOrderTimeTarget');
        const startedStr = localStorage.getItem('activeOrderTimeStarted');
        const durationStr = localStorage.getItem('activeOrderDuration');
        const orderStr = localStorage.getItem('activeOrder');

        if (targetStr && startedStr && durationStr && orderStr) {
            try {
                const orderDetails = JSON.parse(orderStr);
                startActiveCountdown(orderDetails);
            } catch (e) {
                clearActiveCountdown();
            }
        }
    }

    function startActiveCountdown(order) {
        // Toggle UI
        cartEmptyState.style.display = 'none';
        cartFilledState.style.display = 'none';
        cartActiveState.style.display = 'block';

        // Render summary items
        orderSummaryItems.innerHTML = '';
        order.items.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `<span>${item.qty}x ${item.name}</span><span>$${(item.price * item.qty).toFixed(2)}</span>`;
            orderSummaryItems.appendChild(li);
        });

        summaryPickupTime.textContent = order.pickupTime;

        if (countdownInterval) clearInterval(countdownInterval);

        function tick() {
            const now = Date.now();
            const timeTarget = parseInt(localStorage.getItem('activeOrderTimeTarget'), 10);
            const timeStarted = parseInt(localStorage.getItem('activeOrderTimeStarted'), 10);
            const totalDuration = parseFloat(localStorage.getItem('activeOrderDuration'));

            if (isNaN(timeTarget) || isNaN(timeStarted) || isNaN(totalDuration)) {
                clearActiveCountdown();
                return;
            }

            const totalLeftSeconds = Math.max(0, Math.ceil((timeTarget - now) / 1000));
            const progressRatio = totalLeftSeconds / totalDuration;
            const percentage = Math.max(0, Math.min(100, (1 - progressRatio) * 100));

            // Format Timer MM:SS
            const mins = Math.floor(totalLeftSeconds / 60);
            const secs = totalLeftSeconds % 60;
            countdownTimerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            countdownProgressBar.style.width = `${percentage}%`;

            // Dynamic instruction steps
            if (totalLeftSeconds <= 0) {
                countdownTimerEl.textContent = 'READY!';
                countdownTimerEl.style.color = '#10b981';
                countdownProgressBar.style.width = '100%';
                countdownProgressBar.style.background = '#10b981';
                countdownInstruction.innerHTML = '☕ <strong>Your coffee is ready!</strong> Pick up at the counter.';
                clearInterval(countdownInterval);
            } else if (totalLeftSeconds > totalDuration * 0.7) {
                countdownInstruction.textContent = '🌱 Grinding coffee beans and preheating portafilters...';
            } else if (totalLeftSeconds > totalDuration * 0.3) {
                countdownInstruction.textContent = '☕ Pulling espresso shots and steaming milk...';
            } else {
                countdownInstruction.textContent = '✨ Adding final garnishes and securing travel caps...';
            }
        }

        tick();
        countdownInterval = setInterval(tick, 1000);
    }

    cancelOrderBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to cancel this timed pickup order?')) {
            clearActiveCountdown();
            renderCart();
        }
    });

    function clearActiveCountdown() {
        if (countdownInterval) clearInterval(countdownInterval);
        countdownInterval = null;
        localStorage.removeItem('activeOrder');
        localStorage.removeItem('activeOrderTimeTarget');
        localStorage.removeItem('activeOrderTimeStarted');
        localStorage.removeItem('activeOrderDuration');
        cartEmptyState.style.display = 'block';
        cartFilledState.style.display = 'none';
        cartActiveState.style.display = 'none';
        renderCart();
    }
});
