/* D'era House — Custom Cart (Pay at Pickup) */
(function () {
  'use strict';

  let cart = [];

  function loadCart() {
    try { cart = JSON.parse(localStorage.getItem('dera-cart') || '[]'); } catch { cart = []; }
  }

  function saveCart() {
    localStorage.setItem('dera-cart', JSON.stringify(cart));
  }

  /* ── CARD UI SYNC ── */
  function updateCardUI() {
    loadCart();
    document.querySelectorAll('.card-action').forEach(function (area) {
      var item = cart.find(function (i) { return i.id === area.dataset.id; });
      var qty = item ? item.qty : 0;
      var addBtn = area.querySelector('.add-btn');
      var stepper = area.querySelector('.card-stepper');
      var qtyEl = area.querySelector('.card-qty');
      if (!addBtn || !stepper) return;
      if (qty > 0) {
        addBtn.style.display = 'none';
        stepper.classList.remove('hidden');
        if (qtyEl) qtyEl.textContent = qty;
      } else {
        addBtn.style.display = '';
        stepper.classList.add('hidden');
      }
    });
  }

  /* ── CARD BUTTON HANDLERS ── */
  window.cardAdd = function (btn) {
    var area = btn.closest('.card-action');
    if (!area) return;
    var id = area.dataset.id, name = area.dataset.name, price = area.dataset.price, img = area.dataset.img || '';
    loadCart();
    var ex = cart.find(function (i) { return i.id === id; });
    if (ex) ex.qty += 1;
    else cart.push({ id: id, name: name, price: parseFloat(price), img: img, qty: 1 });
    saveCart();
    updateCardUI();
    renderSidebar();
    updateBadge();
    openSidebar();
  };

  window.cardStep = function (btn, delta) {
    var area = btn.closest('.card-action');
    if (!area) return;
    var id = area.dataset.id;
    loadCart();
    var item = cart.find(function (i) { return i.id === id; });
    var newQty = (item ? item.qty : 0) + delta;
    if (newQty <= 0) {
      cart = cart.filter(function (i) { return i.id !== id; });
    } else {
      if (item) item.qty = newQty;
      else cart.push({ id: id, name: area.dataset.name, price: parseFloat(area.dataset.price), img: area.dataset.img || '', qty: newQty });
    }
    saveCart();
    updateCardUI();
    renderSidebar();
    updateBadge();
  };

  /* ── PUBLIC API ── */
  window.deraCart = {
    add: function (id, name, price, img) {
      loadCart();
      const ex = cart.find(i => i.id === id);
      if (ex) ex.qty += 1;
      else cart.push({ id, name, price: parseFloat(price), img: img || '', qty: 1 });
      saveCart();
      updateCardUI();
      renderSidebar();
      updateBadge();
      openSidebar();
    },
    remove: function (id) {
      loadCart();
      cart = cart.filter(i => i.id !== id);
      saveCart();
      updateCardUI();
      renderSidebar();
      updateBadge();
    },
    setQty: function (id, qty) {
      loadCart();
      qty = parseInt(qty);
      if (qty <= 0) { window.deraCart.remove(id); return; }
      const item = cart.find(i => i.id === id);
      if (item) item.qty = qty;
      saveCart();
      updateCardUI();
      renderSidebar();
      updateBadge();
    }
  };

  /* ── BADGE ── */
  function updateBadge() {
    loadCart();
    window.dispatchEvent(new Event('basket-change'));
    const count = cart.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'inline-flex' : 'none';
    });
  }

  /* ── SIDEBAR ── */
  function openSidebar() {
    const s = document.getElementById('dera-cart-sidebar');
    if (s) {
      s.classList.add('open');
      document.body.classList.add('cart-open');
      setTimeout(() => { const cb = s.querySelector('.cart-close-btn'); if (cb) cb.focus(); }, 50);
    }
  }
  function closeSidebar() {
    const s = document.getElementById('dera-cart-sidebar');
    if (s) { s.classList.remove('open'); document.body.classList.remove('cart-open'); }
    closeCheckout();
  }

  function renderSidebar() {
    loadCart();
    const itemsEl = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('cart-checkout-btn');
    if (!itemsEl) return;

    if (cart.length === 0) {
      itemsEl.innerHTML = '<p class="cart-empty">Your cart is empty &#x1F6D2;</p>';
      if (totalEl) totalEl.textContent = '$0.00';
      if (checkoutBtn) checkoutBtn.disabled = true;
      return;
    }

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    if (totalEl) totalEl.textContent = '$' + total.toFixed(2);
    if (checkoutBtn) checkoutBtn.disabled = false;

    itemsEl.innerHTML = cart.map(item => `
      <div class="cart-item">
        ${item.img ? `<img src="${item.img}" alt="${esc(item.name)}" onerror="this.style.display='none'">` : '<div class="cart-item-emoji">&#x1F370;</div>'}
        <div class="cart-item-info">
          <p class="cart-item-name">${esc(item.name)}</p>
          <p class="cart-item-line-price">$${(item.price * item.qty).toFixed(2)}</p>
          <div class="cart-qty-control">
            <button onclick="deraCart.setQty('${item.id}', ${item.qty - 1})" aria-label="Decrease quantity of ${esc(item.name)}">&#x2212;</button>
            <span>${item.qty}</span>
            <button onclick="deraCart.setQty('${item.id}', ${item.qty + 1})" aria-label="Increase quantity of ${esc(item.name)}">&#x2B;</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="deraCart.remove('${item.id}')" aria-label="Remove ${esc(item.name)}">&#x2715;</button>
      </div>`).join('');
  }

  /* ── CHECKOUT MODAL ── */
  function openCheckout() {
    loadCart();
    if (cart.length === 0) return;
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    document.getElementById('checkout-success').style.display='none';
    document.getElementById('pickup-order-form').style.display='block';
    document.getElementById('pickup-status').textContent='';
    const summary = cart.map(i => `${i.qty}x ${i.name} ($${(i.price * i.qty).toFixed(2)})`).join('\n');

    document.getElementById('checkout-order-summary').innerHTML = cart.map(i => `<p role="listitem" style="margin:0 0 .2rem;color:#333">${esc(i.qty + 'x ' + i.name)} — $${(i.price * i.qty).toFixed(2)}</p>`).join('');
    document.getElementById('checkout-total').textContent = '$' + total.toFixed(2);
    document.getElementById('checkout-hidden-order').value = summary;
    document.getElementById('checkout-hidden-total').value = '$' + total.toFixed(2);

    const modal = document.getElementById('dera-checkout-modal');
    modal.classList.add('open');
    setTimeout(function () {
      const first = modal.querySelector('input:not([type="hidden"]), select, textarea');
      if (first) first.focus();
    }, 50);
  }
  function closeCheckout() {
    const m = document.getElementById('dera-checkout-modal');
    if (m) m.classList.remove('open');
  }

  /* ── FORM SUBMIT ── */
  function submitOrder(e) {
    e.preventDefault();
    const form = document.getElementById('pickup-order-form');
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    const data = new FormData(form);
    const status=document.getElementById('pickup-status');
    status.textContent='Sending your request…';
    window.sendDeraRequest({kind:'pickup',name:data.get('name'),email:data.get('email'),phone:data.get('Phone'),
      subject:'Bakery pickup request · '+data.get('Pickup'),
      message:['Pickup (Clifton, NJ): '+data.get('Pickup'),data.get('Order'),'Estimated total: '+data.get('Total'),'Notes: '+data.get('Notes')].join('\n')})
      .then(()=>{
        status.textContent='';
        document.getElementById('checkout-success').style.display='block';
        form.style.display='none';form.reset();
        cart=[];saveCart();updateBadge();updateCardUI();renderSidebar();
      }).catch(error=>{
        status.textContent=window.deliveryProblem(error)+' Your basket is saved. Call (201) 923-9776.';
      }).finally(()=>{btn.disabled=false;btn.textContent='Send pickup request'});
  }

  function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ── INJECT HTML ── */
  function injectCartHTML() {
    const cartHTML = `
<div id="dera-cart-overlay" onclick="closeSidebar()"></div>

<aside id="dera-cart-sidebar" role="dialog" aria-modal="true" aria-label="Shopping cart">
  <div class="cart-header">
    <h2>Your Order</h2>
    <button class="cart-close-btn" onclick="closeSidebar()" aria-label="Close cart">&#x2715;</button>
  </div>
  <div id="cart-items-list" class="cart-items-list"></div>
  <div class="cart-footer">
    <div class="cart-total-row">
      <span>Total</span>
      <strong id="cart-total">$0.00</strong>
    </div>
    <p class="cart-pickup-note">&#x1F4CD; Request first &mdash; payment after our confirmation</p>
    <button id="cart-checkout-btn" class="cart-checkout-btn" onclick="openCheckout()" disabled>
      Review pickup request &rarr;
    </button>
  </div>
</aside>

<div id="dera-checkout-modal" role="dialog" aria-modal="true" aria-label="Place your order">
  <div class="checkout-box">
    <div class="checkout-header">
      <div class="sheet-handle"></div>
      <div class="checkout-title-row">
        <h2>Send an Order Request</h2>
        <button class="checkout-close" type="button" onclick="closeCheckout()" aria-label="Close checkout">&#x2715;</button>
      </div>
    </div>
    <div class="checkout-body">
    <div class="checkout-summary-wrap">
      <div id="checkout-order-summary" class="checkout-summary" role="list" aria-label="Order items"></div>
      <p class="checkout-total-line">Total: <strong id="checkout-total">$0.00</strong></p>
      <p class="checkout-pay-note">&#x1F4B5; Request first &mdash; payment after our confirmation</p>
      <div class="checkout-deposit-note">
        <strong>&#x26A0;&#xFE0F; Deposit Required</strong><br>
        A deposit is required to confirm your order. For custom cake orders, a 50% deposit is collected before we begin. <strong>We will contact you</strong> with deposit payment details after you submit.
      </div>
    </div>
    <form id="pickup-order-form" action="https://formspree.io/f/xrblplgz" method="POST">



      <input type="hidden" id="checkout-hidden-order" name="Order">
      <input type="hidden" id="checkout-hidden-total" name="Total">
      <p class="co-required-note">* Required fields</p>
      <div class="co-field">
        <label for="co-name">Your Name *</label>
        <input id="co-name" type="text" name="name" required placeholder="Jane Smith">
      </div>
      <div class="co-field">
        <label for="co-email">Email *</label>
        <input id="co-email" type="email" name="email" required placeholder="jane@email.com">
      </div>
      <div class="co-field">
        <label for="co-phone">Phone</label>
        <input required id="co-phone" name="Phone" type="tel" autocomplete="tel" maxlength="25" pattern="(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[0-9 +\\(\\)\\.\\-]+" title="Enter a phone number with 7 to 15 digits">
      </div>
      <div class="co-field">
        <label for="co-pickup">Pickup Date &amp; Time *</label>
        <input id="co-pickup" type="datetime-local" name="Pickup" required>
      </div>
      <div class="co-field">
        <label for="co-notes">Special Instructions</label>
        <textarea id="co-notes" name="Notes" rows="2" placeholder="Allergies, decorations, etc."></textarea>
      </div>
      <button type="submit" class="co-submit-btn">Send pickup request</button><p id="pickup-status" role="status"></p>
    </form>
    <div id="checkout-success" style="display:none" class="checkout-success-msg">
      &#x2705; Request sent! We'll contact you shortly to confirm your deposit and pickup details &mdash; 1076 Main Ave, Clifton NJ.
    </div>
    </div>
  </div>
</div>`;

    const div = document.createElement('div');
    div.innerHTML = cartHTML;
    document.body.appendChild(div);

    document.getElementById('pickup-order-form').addEventListener('submit', submitOrder);
    document.getElementById('dera-checkout-modal').addEventListener('click', function(e) {
      if (e.target === this) closeCheckout();
    });
  }

  /* ── CONTACT FLOAT ── */
  function injectContactFloat() {
    const el = document.createElement('div');
    el.innerHTML = `
<div class="contact-float-wrap" id="contactFloatWrap">
  <div class="contact-float-menu" id="contactFloatMenu">
    <a href="tel:+12019239776" class="cf-opt">📞 Call</a>
    <a href="sms:+12019239776" class="cf-opt">💬 Text</a>
    <a href="mailto:deragroupllc@gmail.com" class="cf-opt">✉️ Email</a>
    <a href="https://wa.me/12019239776" class="cf-opt" target="_blank" rel="noopener noreferrer">🟢 WhatsApp</a>
  </div>
  <button class="cf-toggle" id="cfToggle" aria-label="Contact us" aria-expanded="false">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="26" height="26"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>
  </button>
</div>`;
    document.body.appendChild(el);

    const toggle = document.getElementById('cfToggle');
    const wrap = document.getElementById('contactFloatWrap');
    toggle.addEventListener('click', function(e) {
      e.stopPropagation();
      const isOpen = wrap.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    document.addEventListener('click', function(e) {
      if (wrap && !wrap.contains(e.target)) {
        wrap.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ── GLOBAL CLOSE FUNCTIONS ── */
  window.openSidebar = openSidebar;
  window.closeSidebar = closeSidebar;
  window.openCheckout = openCheckout;
  window.closeCheckout = closeCheckout;

  /* ── READ MORE ── */
  function initReadMore() {
    document.querySelectorAll('.menu-card-body p').forEach(function (p) {
      if (p.scrollHeight <= p.clientHeight + 2) return;
      p.style.cursor = 'pointer';
      p.title = 'Click to read more';
      p.addEventListener('click', function () {
        if (p.classList.contains('expanded')) {
          p.classList.remove('expanded');
        } else {
          p.classList.add('expanded');
        }
      });
    });
  }

  /* ── KEYBOARD ── */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    const modal = document.getElementById('dera-checkout-modal');
    if (modal && modal.classList.contains('open')) { closeCheckout(); return; }
    closeSidebar();
  });

  /* ── INIT ── */
  function injectScrollTop() {
    var btn = document.createElement('button');
    btn.className = 'scroll-top-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>';
    document.body.appendChild(btn);
    function checkScroll() {
      var scrolled = window.scrollY || document.documentElement.scrollTop;
      btn.classList.toggle('visible', scrolled > 50);
    }
    window.addEventListener('scroll', checkScroll, { passive: true });
    document.addEventListener('scroll', checkScroll, { passive: true });
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    injectCartHTML();
    const showBasket=()=>{if(location.hash==='#basket'){openSidebar();history.replaceState(null,'',location.pathname+location.search)}};
    window.addEventListener('hashchange',showBasket);
    window.addEventListener('storage',()=>{loadCart();updateBadge();renderSidebar();updateCardUI()});
    showBasket();


    loadCart();
    renderSidebar();
    updateBadge();
    updateCardUI();
    
  });
})();

