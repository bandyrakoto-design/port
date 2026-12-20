"use strict";

const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61578202302081";

// Renseigne le prix réel de chaque porte-clé avant publication (les photos sont ajoutées séparément).
const products = [
  { id: 1, name: "Porte-clé romantique", anime: "Kimi ni Todoke", price: "Prix à renseigner", photo: "assets/images/porte-cle-01.webp", isNew: true },
  { id: 2, name: "Porte-clé couple", anime: "Horimiya", price: "Prix à renseigner", photo: "assets/images/porte-cle-02.webp", isNew: true },
  { id: 3, name: "Porte-clé mélodie", anime: "Your Lie in April", price: "Prix à renseigner", photo: "assets/images/porte-cle-03.webp", isNew: true },
  { id: 4, name: "Porte-clé tendre", anime: "Fruits Basket", price: "Prix à renseigner", photo: "assets/images/porte-cle-04.webp", isNew: false },
  { id: 5, name: "Porte-clé sourire", anime: "Shikimori's Not Just a Cutie", price: "Prix à renseigner", photo: "assets/images/porte-cle-05.webp", isNew: false },
  { id: 6, name: "Porte-clé printemps", anime: "Blue Spring Ride", price: "Prix à renseigner", photo: "assets/images/porte-cle-06.webp", isNew: false },
  { id: 7, name: "Porte-clé passion", anime: "My Dress-Up Darling", price: "Prix à renseigner", photo: "assets/images/porte-cle-07.webp", isNew: false }
];

const catalogue = document.querySelector("#catalogue-products");
const newProducts = document.querySelector("#new-products");
const filters = document.querySelector("#category-filters");
const dialog = document.querySelector("#product-dialog");
let activeFilter = "Tous";
let activeSection = "";
let audioContext;
let audioEnabled = false;

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Voir ${product.name}, ${product.anime}`);
  card.innerHTML = `
    <div class="product-photo">
      <img src="${product.photo}" alt="Photo du ${product.name} inspiré de ${product.anime}" loading="lazy">
      <span class="photo-placeholder">PHOTO À AJOUTER</span>
    </div>
    <div class="product-info">
      <p class="product-category">${product.anime}</p>
      <h3 class="product-name">${product.name}</h3>
      <div class="product-bottom"><span class="product-price">${product.price}</span><span class="product-more">DÉTAILS ↗</span></div>
    </div>`;

  const image = card.querySelector("img");
  const placeholder = card.querySelector(".photo-placeholder");
  image.addEventListener("load", () => { placeholder.hidden = true; });
  image.addEventListener("error", () => { image.hidden = true; placeholder.hidden = false; });
  card.addEventListener("click", () => openProduct(product));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProduct(product);
    }
  });
  return card;
}

function renderProducts() {
  catalogue.replaceChildren();
  const visibleProducts = activeFilter === "Tous"
    ? products
    : products.filter((product) => product.anime === activeFilter);
  visibleProducts.forEach((product) => catalogue.append(createProductCard(product)));
  if (!visibleProducts.length) {
    const empty = document.createElement("p");
    empty.className = "catalogue-note";
    empty.textContent = "Aucun produit dans cette catégorie pour le moment.";
    catalogue.append(empty);
  }
}

function renderNewProducts() {
  newProducts.replaceChildren();
  products.filter((product) => product.isNew).forEach((product) => newProducts.append(createProductCard(product)));
}

function renderFilters() {
  const categories = ["Tous", ...new Set(products.map((product) => product.anime))];
  filters.replaceChildren();
  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-button";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === activeFilter));
    button.addEventListener("click", () => {
      activeFilter = category;
      renderFilters();
      renderProducts();
    });
    filters.append(button);
  });
}

function openProduct(product) {
  document.querySelector("#dialog-category").textContent = product.anime;
  document.querySelector("#dialog-title").textContent = product.name;
  document.querySelector("#dialog-price").textContent = product.price;
  const imageBox = document.querySelector("#dialog-image");
  imageBox.replaceChildren();
  const image = document.createElement("img");
  image.src = product.photo;
  image.alt = `Photo du ${product.name}`;
  image.addEventListener("error", () => {
    image.remove();
    const placeholder = document.createElement("span");
    placeholder.className = "photo-placeholder";
    placeholder.textContent = "PHOTO À AJOUTER";
    imageBox.append(placeholder);
  }, { once: true });
  imageBox.append(image);
  if (!image.complete || image.naturalWidth === 0) {
    const placeholder = document.createElement("span");
    placeholder.className = "photo-placeholder";
    placeholder.textContent = "PHOTO À AJOUTER";
    imageBox.append(placeholder);
  }
  dialog.showModal();
}

document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
document.querySelectorAll('a[href*="facebook.com"]').forEach((link) => { link.href = FACEBOOK_URL; });

// Introduction de quatre secondes, avec possibilité de la passer.
const intro = document.querySelector("#intro");
let introTimer;
function closeIntro() {
  window.clearTimeout(introTimer);
  intro.classList.add("done");
  document.body.classList.remove("locked");
}
document.body.classList.add("locked");
introTimer = window.setTimeout(closeIntro, 4000);
document.querySelector("#skip-intro").addEventListener("click", closeIntro);

// Petit effet sonore synthétisé : aucun fichier audio externe n'est nécessaire.
function playTransitionSound() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const now = audioContext.currentTime;
    [660, 880].forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, now + index * 0.055);
      gain.gain.setValueAtTime(0.0001, now + index * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.035, now + index * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.055 + 0.19);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(now + index * 0.055);
      oscillator.stop(now + index * 0.055 + 0.21);
    });
  } catch (error) {
    // Le site reste entièrement utilisable si l'audio n'est pas pris en charge.
  }
}

const transition = document.querySelector("#section-transition");
let transitionTimeout;
function showSectionTransition() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  transition.classList.remove("show");
  void transition.offsetWidth;
  transition.classList.add("show");
  window.clearTimeout(transitionTimeout);
  transitionTimeout = window.setTimeout(() => transition.classList.remove("show"), 850);
  if (audioEnabled) playTransitionSound();
}

// L'effet se déclenche une fois à chaque entrée dans une nouvelle section.
const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  const sectionName = visible.target.dataset.section;
  if (sectionName && sectionName !== activeSection) {
    if (activeSection) showSectionTransition();
    activeSection = sectionName;
  }
}, { threshold: [0.35, 0.6] });
document.querySelectorAll(".section-watch").forEach((section) => sectionObserver.observe(section));

// Les navigateurs autorisent l'audio après une première interaction de l'utilisateur.
document.addEventListener("pointerdown", () => { audioEnabled = true; }, { once: true });
document.addEventListener("keydown", () => { audioEnabled = true; }, { once: true });

const backToTop = document.querySelector("#back-to-top");
window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 500);
}, { passive: true });
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
document.querySelector("#year").textContent = new Date().getFullYear();

renderFilters();
renderProducts();
renderNewProducts();
