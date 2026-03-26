/* ===== script.js =====
   Fonctions :
   - Scroll lisse et mise en surbrillance du lien actif
   - Gestion du panier (front-end) : ajouter, supprimer, vider
   - Modal panier (ouvrir / fermer)
   - Simulation commande / "paiement"
*/

// --- Sélecteurs DOM utiles ---
const navLinks = document.querySelectorAll('.main-nav .nav-link');
const cartBtn = document.getElementById('cart-btn');
const cartModal = document.getElementById('cart-modal');
const closeCartBtn = document.getElementById('close-cart');
const modalClearBtn = document.getElementById('modal-clear');
const cartCountEl = document.getElementById('cart-count');

const productsAddBtns = document.querySelectorAll('.btn-add');
const cartItemsList = document.getElementById('cart-items');           // dans checkout
const cartItemsModalList = document.getElementById('cart-items-modal'); // dans modal
const cartTotalEl = document.getElementById('cart-total');
const cartTotalModalEl = document.getElementById('cart-total-modal');
const clearCartBtn = document.getElementById('clear-cart');
const placeOrderBtn = document.getElementById('place-order');
const fakePayBtn = document.getElementById('fake-pay');
const yearSpan = document.getElementById('year');

// état du panier (simple tableau en mémoire)
let cart = [];

/* ---------- UTILITAIRES ---------- */

// Scroll lisse et activation des liens header
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    // scroll lisse
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // fermer la modale si on navigue vers checkout depuis le modal
    if (this.id === 'go-checkout' && cartModal) hideCartModal();
  });
});

// Mettre l'année courante dans le footer
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

/* ---------- GESTION PANIER ---------- */

// Ajouter au panier
productsAddBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const name = btn.dataset.name;
    const price = parseFloat(btn.dataset.price);

    // si produit existe -> incrémente, sinon ajoute
    const found = cart.find(p => p.name === name);
    if (found) {
      found.quantity++;
    } else {
      cart.push({ name, price, quantity: 1 });
    }

    updateCartUI();
  });
});

// Met à jour l'affichage du panier (compteur, liste checkout, modal)
function updateCartUI() {
  // compteur
  const totalItems = cart.reduce((s, p) => s + p.quantity, 0);
  cartCountEl.textContent = totalItems;

  // liste checkout (cart-items)
  if (cartItemsList) {
    cartItemsList.innerHTML = '';
    cart.forEach(item => {
      const li = document.createElement('li');
      li.textContent = `${item.name} x${item.quantity} — ${(item.price * item.quantity).toFixed(2)} €`;
      cartItemsList.appendChild(li);
    });
  }

  // liste modal
  if (cartItemsModalList) {
    cartItemsModalList.innerHTML = '';
    cart.forEach(item => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span>${item.name} x${item.quantity}</span>
        <div>
          ${(item.price * item.quantity).toFixed(2)} €
          <button class="remove-item" data-name="${item.name}" style="margin-left:8px;">✖</button>
        </div>
      `;
      cartItemsModalList.appendChild(li);
    });
  }

  // total
  const totalPrice = cart.reduce((s, p) => s + p.price * p.quantity, 0);
  if (cartTotalEl) cartTotalEl.textContent = totalPrice.toFixed(2);
  if (cartTotalModalEl) cartTotalModalEl.textContent = totalPrice.toFixed(2);
}

// Supprimer élément depuis la modal (délégation)
if (cartItemsModalList) {
  cartItemsModalList.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-item')) {
      const name = e.target.dataset.name;
      cart = cart.filter(p => p.name !== name);
      updateCartUI();
    }
  });
}

// Vider le panier (checkout)
if (clearCartBtn) {
  clearCartBtn.addEventListener('click', () => {
    cart = [];
    updateCartUI();
  });
}
// Vider depuis modal
if (modalClearBtn) {
  modalClearBtn.addEventListener('click', () => {
    cart = [];
    updateCartUI();
  });
}

// Ouvrir / fermer modal panier
if (cartBtn) {
  cartBtn.addEventListener('click', () => {
    showCartModal();
  });
}
if (closeCartBtn) {
  closeCartBtn.addEventListener('click', () => {
    hideCartModal();
  });
}
// masquer modal en cliquant en-dehors
if (cartModal) {
  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) hideCartModal();
  });
}

function showCartModal(){
  cartModal.style.display = 'flex';
  cartModal.setAttribute('aria-hidden','false');
  updateCartUI();
}
function hideCartModal(){
  cartModal.style.display = 'none';
  cartModal.setAttribute('aria-hidden','true');
}

/* ---------- SIMULATION COMMANDE ---------- */

// Valider la commande (bouton "Valider la commande" dans checkout)
if (placeOrderBtn) {
  placeOrderBtn.addEventListener('click', () => {
    // simple vérification : panier non vide
    if (cart.length === 0) {
      alert("Votre panier est vide. Ajoutez des produits avant de valider.");
      return;
    }
    // on scroll vers le formulaire
    document.getElementById('customer-name')?.focus();
    alert("Remplissez vos informations puis cliquez sur 'Payer (simulation)' pour terminer.");
  });
}

// simulation "paiement"
if (fakePayBtn) {
  fakePayBtn.addEventListener('click', () => {
    const name = document.getElementById('customer-name')?.value || '';
    const phone = document.getElementById('customer-phone')?.value || '';
    const address = document.getElementById('customer-address')?.value || '';

    if (!name || !phone || !address) {
      alert("Merci de remplir vos informations de contact avant de payer.");
      return;
    }

    // "traitement" simulé
    alert(`Merci ${name} ! Votre commande de ${cart.reduce((s,p)=> s + p.quantity,0)} article(s) a été prise en compte.\nMontant : ${cart.reduce((s,p)=> s + p.price*p.quantity,0).toFixed(2)} €\n(Livraison simulée)`);
    // vider le panier
    cart = [];
    updateCartUI();
    // option : rediriger vers l'accueil
    window.location.hash = '#home';
  });
}

/* ---------- INTERACTIONS CONTACT (simple) ---------- */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert("Merci ! Message envoyé (simulation).");
    contactForm.reset();
  });
}

/* ---------- Activation du lien actif lors du scroll (optionnel) ---------- */
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  const scrollPos = window.scrollY + 120; // offset pour header sticky
  sections.forEach(sec => {
    const top = sec.offsetTop;
    const bottom = top + sec.offsetHeight;
    const id = sec.getAttribute('id');
    const link = document.querySelector(`.main-nav a[href="#${id}"]`);
    if (link) {
      if (scrollPos >= top && scrollPos < bottom) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    }
  });
});
