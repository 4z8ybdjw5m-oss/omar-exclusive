// ========== GESTION DU PANIER ==========
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Base de données des stocks
let productStock = JSON.parse(localStorage.getItem('productStock')) || {
    // Parfums Homme
    "Oud Royal": 10,
    "Santal Noir": 0,
    "Épice Rare": 8,
    "Bois de Cèdre": 3,
    "Cuir Intense": 0,
    "Agrumes & Menthe": 7,
    
    // Parfums Femme
    "Nuit de Luxe": 6,
    "Rose Éternelle": 4,
    "Citron Doré": 9,
    "Jasmin d'Orient": 2,
    "Fraise Gourmande": 1,
    "Pivoine Céleste": 5,
    
    // Parfums Unisexe
    "Océan Bleu": 4,
    "Ambre Noir": 3
};

// Sauvegarder les stocks
function saveProductStock() {
    localStorage.setItem('productStock', JSON.stringify(productStock));
}

// Vérifier le stock d'un produit
function getProductStock(productName) {
    return productStock[productName] || 0;
}

// Mettre à jour l'affichage du stock sur toutes les pages
function updateAllStocks() {
    document.querySelectorAll('.product-card').forEach(card => {
        const productName = card.querySelector('h4')?.textContent;
        if (productName) {
            updateProductStockDisplay(card, productName);
        }
    });
}

// Mettre à jour l'affichage du stock pour un produit
function updateProductStockDisplay(card, productName) {
    const stock = getProductStock(productName);
    const buyButton = card.querySelector('.buy-button');
    const stockBadge = card.querySelector('.stock-badge');
    const soldOutBadge = card.querySelector('.sold-out-badge');
    
    if (stockBadge) stockBadge.remove();
    if (soldOutBadge) soldOutBadge.remove();
    
    if (stock <= 0) {
        card.classList.add('out-of-stock');
        if (buyButton) {
            buyButton.disabled = true;
            buyButton.innerHTML = '<span>❌</span> Rupture de stock';
            buyButton.style.backgroundColor = '#6c757d';
            buyButton.style.cursor = 'not-allowed';
        }
        
        const soldOut = document.createElement('span');
        soldOut.className = 'sold-out-badge';
        soldOut.textContent = 'SOLD OUT';
        card.querySelector('.product-info').insertBefore(soldOut, card.querySelector('.product-info').firstChild);
        
    } else {
        card.classList.remove('out-of-stock');
        if (buyButton) {
            buyButton.disabled = false;
            buyButton.innerHTML = '<span>🛒</span> Ajouter au panier';
            buyButton.style.backgroundColor = '#1976D2';
            buyButton.style.cursor = 'pointer';
        }
        
        const stockInfo = document.createElement('span');
        stockInfo.className = 'stock-badge';
        stockInfo.textContent = `Stock: ${stock}`;
        card.querySelector('.product-info').insertBefore(stockInfo, card.querySelector('.product-info').firstChild);
    }
}

// Ajouter au panier
function addToCart(productName, productPrice, productCategory, productIcon) {
    const stock = getProductStock(productName);
    
    if (stock <= 0) {
        showNotification(`${productName} est en rupture de stock`, 'error');
        return;
    }
    
    const existingItem = cart.find(item => item.name === productName);
    const quantityInCart = existingItem ? existingItem.quantity : 0;
    
    if (quantityInCart >= stock) {
        showNotification(`Stock insuffisant pour ${productName} (${stock} disponible(s))`, 'error');
        return;
    }
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: productName,
            price: parseInt(productPrice),
            category: productCategory,
            icon: productIcon,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${productName} ajouté au panier`, 'success');
}

// Supprimer du panier
function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    if (window.location.pathname.includes('panier.html')) {
        displayCartItems();
    }
    
    showNotification('Produit retiré du panier', 'success');
}

// Modifier la quantité
function updateQuantity(productName, change) {
    const item = cart.find(item => item.name === productName);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productName);
        } else {
            localStorage.setItem('cart', JSON.stringify(cart));
            updateCartCount();
            if (window.location.pathname.includes('panier.html')) {
                displayCartItems();
            }
        }
    }
}

// Afficher les articles du panier
function displayCartItems() {
    const cartContainer = document.getElementById('cart-items');
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h3>Votre panier est vide</h3>
                <p>Découvrez nos magnifiques parfums et ajoutez-les à votre panier</p>
                <button class="shop-now-btn" onclick="window.location.href='parfums.html'">
                    Découvrir nos parfums
                </button>
            </div>
        `;
        document.getElementById('subtotal').textContent = '0 FCFA';
        document.getElementById('total').textContent = '0 FCFA';
        return;
    }
    
    let html = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        html += `
            <div class="cart-item">
                <div class="cart-item-image">${item.icon || '🌸'}</div>
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <span class="cart-item-category">${item.category}</span>
                </div>
                <div class="cart-item-price">${item.price.toLocaleString()} FCFA</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity('${item.name.replace(/'/g, "\\'")}', -1)">-</button>
                    <span class="quantity-value">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.name.replace(/'/g, "\\'")}', 1)">+</button>
                </div>
                <button class="remove-item" onclick="removeFromCart('${item.name.replace(/'/g, "\\'")}')" title="Supprimer">🗑️</button>
            </div>
        `;
    });
    
    cartContainer.innerHTML = html;
    
    document.getElementById('subtotal').textContent = `${subtotal.toLocaleString()} FCFA`;
    
    const shipping = subtotal >= 25000 ? 0 : 2000;
    document.getElementById('shipping').textContent = shipping === 0 ? 'Gratuite' : `${shipping.toLocaleString()} FCFA`;
    
    const total = subtotal + shipping;
    document.getElementById('total').textContent = `${total.toLocaleString()} FCFA`;
}

// ========== FONCTIONS WHATSAPP ==========
function commanderWhatsApp(productName, productPrice) {
    const phoneNumber = "221704963017";
    const message = `Bonjour OMAR Exclusive, je souhaite commander :\n\n` +
                    `- ${productName} : ${productPrice} FCFA\n\n` +
                    `📍 Lieu de livraison : [À préciser]\n` +
                    `👤 Nom complet : [Votre nom]\n` +
                    `📞 Téléphone : [Votre numéro]`;
    
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
}

function commanderPanier() {
    if (cart.length === 0) {
        showNotification('Votre panier est vide', 'error');
        return;
    }
    
    let stockError = false;
    for (let item of cart) {
        const stock = getProductStock(item.name);
        if (stock < item.quantity) {
            showNotification(`Stock insuffisant pour ${item.name} (${stock} disponible(s))`, 'error');
            stockError = true;
        }
    }
    
    if (stockError) return;
    
    const phoneNumber = "221704963017";
    let message = "Bonjour OMAR Exclusive, je souhaite commander :\n\n";
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        message += `- ${item.name} x${item.quantity} : ${itemTotal.toLocaleString()} FCFA\n`;
    });
    
    const shipping = total >= 25000 ? 0 : 2000;
    const finalTotal = total + shipping;
    
    message += `\nSous-total : ${total.toLocaleString()} FCFA`;
    message += `\nLivraison : ${shipping === 0 ? 'Gratuite' : shipping.toLocaleString() + ' FCFA'}`;
    message += `\nTOTAL : ${finalTotal.toLocaleString()} FCFA`;
    message += `\n\n📍 Lieu de livraison : [À préciser]`;
    message += `\n👤 Nom complet : [Votre nom]`;
    message += `\n📞 Téléphone : [Votre numéro]`;
    
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
}

function contactWhatsApp() {
    const phoneNumber = "221704963017";
    const message = "Bonjour OMAR Exclusive, j'aimerais avoir des informations sur vos parfums.";
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
}

// ========== NOTIFICATION ==========
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${type === 'success' ? '✅' : '❌'}</span>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ========== GESTION DU FORMULAIRE DE CONTACT ==========
function envoyerMessage(event) {
    event.preventDefault();
    const nom = document.getElementById('nom').value;
    const telephone = document.getElementById('telephone').value;
    const message = document.getElementById('message').value;
    const phoneNumber = "221704963017";
    const whatsappMessage = `Bonjour, je suis ${nom} (${telephone}). ${message}`;
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(whatsappMessage)}`, '_blank');

    document.getElementById('contactForm').reset();
}

// ========== FONCTIONS DU PANIER FLOTTANT ==========
function updateFloatingCart() {
    const floatingCount = document.getElementById('floating-cart-count');
    const floatingTotal = document.getElementById('floating-cart-total');
    
    if (floatingCount && floatingTotal) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        floatingCount.textContent = totalItems;
        floatingTotal.textContent = totalPrice > 0 ? `${totalPrice.toLocaleString()} FCFA` : '0 FCFA';
    }
}

// FONCTION UNIQUE DE MISE À JOUR DU COMPTEUR
function updateCartCount() {
    const cartCount = document.getElementById('cart-count');
    const floatingCount = document.getElementById('floating-cart-count');
    const cartToggleCount = document.getElementById('cart-toggle-count');
    
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    
    if (floatingCount) {
        floatingCount.textContent = totalItems;
    }
    
    if (cartToggleCount) {
        cartToggleCount.textContent = totalItems;
    }
    
    // Mettre à jour le total du panier flottant
    updateFloatingCart();
    
    // Mettre à jour l'aperçu du panier si sur l'accueil
    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/')) {
        displayCartPreview();
    }
}

// Afficher un aperçu du panier sur la page d'accueil
function displayCartPreview() {
    const previewContainer = document.getElementById('cart-preview-container');
    if (!previewContainer) return;
    
    if (cart.length === 0) {
        previewContainer.innerHTML = `
            <div class="empty-cart-message">
                <p>Votre panier est vide</p>
                <a href="parfums.html" class="shop-now-btn">Découvrir nos parfums</a>
            </div>
        `;
        return;
    }
    
    let html = '';
    let total = 0;
    
    const previewItems = cart.slice(0, 3);
    
    previewItems.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        html += `
            <div class="cart-preview-item">
                <div class="cart-preview-item-info">
                    <div class="cart-preview-item-icon">${item.icon || '🌸'}</div>
                    <div class="cart-preview-item-details">
                        <h4>${item.name}</h4>
                        <span>${item.category} - x${item.quantity}</span>
                    </div>
                </div>
                <div class="cart-preview-item-price">${itemTotal.toLocaleString()} FCFA</div>
            </div>
        `;
    });
    
    if (cart.length > 3) {
        html += `
            <div style="text-align: center; padding: 1rem; color: #1976D2;">
                +${cart.length - 3} autre(s) article(s)
            </div>
        `;
    }
    
    previewContainer.innerHTML = html;
}

// ========== INITIALISATION ==========
document.addEventListener('DOMContentLoaded', function() {
    // Gestion du menu hamburger
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    
    if (hamburger) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // Fermer le menu quand on clique sur un lien
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        });
    });
    
    // Afficher les articles du panier si sur panier.html
    if (window.location.pathname.includes('panier.html')) {
        displayCartItems();
    }
    
    // Mettre à jour le compteur du panier
    updateCartCount();
    
    // Marquer le lien actif
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });

    // Initialiser l'affichage des stocks
    setTimeout(() => {
        updateAllStocks();
    }, 100);
});
// ========== SYSTÈME DE PAIEMENT WAVE + WHATSAPP ==========

// Configuration
const WAVE_LIEN = "https://pay.wave.com/m/omar-exclusive"; // Remplacez par votre vrai lien Wave
const WHATSAPP_NUMERO = "221704963017"; // Votre numéro WhatsApp

// Fonction pour valider le formulaire de commande
function validerFormulaireCommande(nom, prenom, adresse) {
    if (!nom || nom.trim() === '') {
        showNotification('Veuillez entrer votre nom', 'error');
        return false;
    }
    if (!prenom || prenom.trim() === '') {
        showNotification('Veuillez entrer votre prénom', 'error');
        return false;
    }
    if (!adresse || adresse.trim() === '') {
        showNotification('Veuillez entrer votre adresse de livraison', 'error');
        return false;
    }
    return true;
}

// Fonction pour créer le message WhatsApp de confirmation
function creerMessageCommande(nom, prenom, adresse, telephone, cart, total, modePaiement = "Wave") {
    let message = "🔔 *NOUVELLE COMMANDE OMAR EXCLUSIVE* 🔔\n\n";
    message += "━━━━━━━━━━━━━━━━━━━━━\n\n";
    message += `👤 *CLIENT :*\n`;
    message += `Nom : ${nom}\n`;
    message += `Prénom : ${prenom}\n`;
    message += `📍 Adresse : ${adresse}\n`;
    message += `📞 Téléphone : ${telephone}\n\n`;
    message += "━━━━━━━━━━━━━━━━━━━━━\n\n";
    message += `🛍️ *DÉTAILS DE LA COMMANDE :*\n\n`;
    
    let totalCommande = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalCommande += itemTotal;
        message += `• ${item.name} x${item.quantity} : ${itemTotal.toLocaleString()} FCFA\n`;
    });
    
    message += "\n━━━━━━━━━━━━━━━━━━━━━\n";
    message += `💰 *SOUS-TOTAL :* ${totalCommande.toLocaleString()} FCFA\n`;
    
    const fraisLivraison = totalCommande >= 25000 ? 0 : 2000;
    message += `🚚 *LIVRAISON :* ${fraisLivraison === 0 ? 'GRATUITE' : fraisLivraison.toLocaleString() + ' FCFA'}\n`;
    message += `💎 *TOTAL :* ${(totalCommande + fraisLivraison).toLocaleString()} FCFA\n\n`;
    message += "━━━━━━━━━━━━━━━━━━━━━\n\n";
    message += `💳 *MODE DE PAIEMENT :* ${modePaiement}\n`;
    message += `✅ *STATUT :* En attente de confirmation Wave\n\n`;
    message += "━━━━━━━━━━━━━━━━━━━━━\n";
    message += "Merci de confirmer la réception du paiement Wave 🙏";
    
    return message;
}

// Fonction principale de validation de commande
function validerCommande() {
    // Vérifier que le panier n'est pas vide
    if (cart.length === 0) {
        showNotification('Votre panier est vide', 'error');
        return;
    }
    
    // Récupérer les infos du client (à adapter selon votre formulaire)
    const nom = document.getElementById('nom-client')?.value || '';
    const prenom = document.getElementById('prenom-client')?.value || '';
    const adresse = document.getElementById('adresse-client')?.value || '';
    const telephone = document.getElementById('telephone-client')?.value || '';
    
    // Valider les champs obligatoires
    if (!validerFormulaireCommande(nom, prenom, adresse)) {
        return;
    }
    
    // Ouvrir le lien Wave dans un nouvel onglet
    window.open(WAVE_LIEN, '_blank');
    
    // Calculer le total
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Créer et envoyer le message WhatsApp
    const message = creerMessageCommande(nom, prenom, adresse, telephone, cart, total, "Wave");
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodedMessage}`, '_blank');
    
    // Afficher une notification de confirmation
    showNotification('Commande envoyée ! Veuillez effectuer le paiement Wave', 'success');
    
    // Optionnel : Vider le panier après commande
    // cart = [];
    // localStorage.setItem('cart', JSON.stringify(cart));
    // updateCartCount();
}

// Version simplifiée si vous voulez juste un bouton rapide
function commanderWave() {
    if (cart.length === 0) {
        showNotification('Votre panier est vide', 'error');
        return;
    }
    
    // Dans une version simple, on demande les infos via prompt
    const nom = prompt("Votre nom :");
    const prenom = prompt("Votre prénom :");
    const adresse = prompt("Votre adresse de livraison :");
    const telephone = prompt("Votre numéro de téléphone :");
    
    if (!nom || !prenom || !adresse || !telephone) {
        showNotification('Tous les champs sont obligatoires', 'error');
        return;
    }
    
    // Ouvrir Wave
    window.open(WAVE_LIEN, '_blank');
    
    // Calculer le total
    let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Créer et envoyer le message WhatsApp
    const message = creerMessageCommande(nom, prenom, adresse, telephone, cart, total, "Wave");
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodedMessage}`, '_blank');
    
    showNotification('Commande envoyée ! Paiement Wave requis', 'success');
}