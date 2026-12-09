const productGrid = document.querySelector("#product-grid");
const cartCount = document.querySelector("#cart-count");
const cartContent = document.querySelector("#cart-content");
const confirmationModal = document.querySelector("#confirmation-modal");
const confirmationItems = document.querySelector("#confirmation-items");
const newOrderButton = document.querySelector("#new-order-button");

const fallbackProducts = [
  { image: { thumbnail: "./assets/images/image-waffle-thumbnail.jpg", mobile: "./assets/images/image-waffle-mobile.jpg", tablet: "./assets/images/image-waffle-tablet.jpg", desktop: "./assets/images/image-waffle-desktop.jpg" }, name: "Waffle with Berries", category: "Waffle", price: 6.50 },
  { image: { thumbnail: "./assets/images/image-creme-brulee-thumbnail.jpg", mobile: "./assets/images/image-creme-brulee-mobile.jpg", tablet: "./assets/images/image-creme-brulee-tablet.jpg", desktop: "./assets/images/image-creme-brulee-desktop.jpg" }, name: "Vanilla Bean Crème Brûlée", category: "Crème Brûlée", price: 7.00 },
  { image: { thumbnail: "./assets/images/image-macaron-thumbnail.jpg", mobile: "./assets/images/image-macaron-mobile.jpg", tablet: "./assets/images/image-macaron-tablet.jpg", desktop: "./assets/images/image-macaron-desktop.jpg" }, name: "Macaron Mix of Five", category: "Macaron", price: 8.00 },
  { image: { thumbnail: "./assets/images/image-tiramisu-thumbnail.jpg", mobile: "./assets/images/image-tiramisu-mobile.jpg", tablet: "./assets/images/image-tiramisu-tablet.jpg", desktop: "./assets/images/image-tiramisu-desktop.jpg" }, name: "Classic Tiramisu", category: "Tiramisu", price: 5.50 },
  { image: { thumbnail: "./assets/images/image-baklava-thumbnail.jpg", mobile: "./assets/images/image-baklava-mobile.jpg", tablet: "./assets/images/image-baklava-tablet.jpg", desktop: "./assets/images/image-baklava-desktop.jpg" }, name: "Pistachio Baklava", category: "Baklava", price: 4.00 },
  { image: { thumbnail: "./assets/images/image-meringue-thumbnail.jpg", mobile: "./assets/images/image-meringue-mobile.jpg", tablet: "./assets/images/image-meringue-tablet.jpg", desktop: "./assets/images/image-meringue-desktop.jpg" }, name: "Lemon Meringue Pie", category: "Pie", price: 5.00 },
  { image: { thumbnail: "./assets/images/image-cake-thumbnail.jpg", mobile: "./assets/images/image-cake-mobile.jpg", tablet: "./assets/images/image-cake-tablet.jpg", desktop: "./assets/images/image-cake-desktop.jpg" }, name: "Red Velvet Cake", category: "Cake", price: 4.50 },
  { image: { thumbnail: "./assets/images/image-brownie-thumbnail.jpg", mobile: "./assets/images/image-brownie-mobile.jpg", tablet: "./assets/images/image-brownie-tablet.jpg", desktop: "./assets/images/image-brownie-desktop.jpg" }, name: "Salted Caramel Brownie", category: "Brownie", price: 4.50 },
  { image: { thumbnail: "./assets/images/image-panna-cotta-thumbnail.jpg", mobile: "./assets/images/image-panna-cotta-mobile.jpg", tablet: "./assets/images/image-panna-cotta-tablet.jpg", desktop: "./assets/images/image-panna-cotta-desktop.jpg" }, name: "Vanilla Panna Cotta", category: "Panna Cotta", price: 6.50 }
];

let products = [];
const cart = new Map();

const formatPrice = (price) => `$${price.toFixed(2)}`;

async function loadProducts() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error("Could not load products");
    products = await response.json();
  } catch (error) {
    products = fallbackProducts;
  }
  renderProducts();
  renderCart();
}

function renderProducts() {
  productGrid.innerHTML = products.map((product, index) => {
    const quantity = cart.get(index)?.quantity || 0;
    const isSelected = quantity > 0;

    return `
      <article class="product-card${isSelected ? " is-selected" : ""}" data-index="${index}">
        <div class="product-image-wrap">
          <picture>
            <source media="(max-width: 560px)" srcset="${product.image.mobile}">
            <source media="(max-width: 900px)" srcset="${product.image.tablet}">
            <img class="product-image" src="${product.image.desktop}" alt="${product.name}">
          </picture>
          ${isSelected ? `
            <div class="quantity-control" aria-label="Quantity for ${product.name}">
              <button type="button" class="decrease-button" data-action="decrease" data-index="${index}" aria-label="Decrease ${product.name} quantity">
                <img src="./assets/images/icon-decrement-quantity.svg" alt="">
              </button>
              <span aria-live="polite">${quantity}</span>
              <button type="button" class="increase-button" data-action="increase" data-index="${index}" aria-label="Increase ${product.name} quantity">
                <img src="./assets/images/icon-increment-quantity.svg" alt="">
              </button>
            </div>
          ` : `
            <button type="button" class="cart-button" data-action="add" data-index="${index}" aria-label="Add ${product.name} to cart">
              <img src="./assets/images/icon-add-to-cart.svg" alt="">
              <span>Add to Cart</span>
            </button>
          `}
        </div>
        <span class="product-category">${product.category}</span>
        <strong class="product-name">${product.name}</strong>
        <span class="product-price">${formatPrice(product.price)}</span>
      </article>
    `;
  }).join("");
}

function renderCart() {
  const entries = [...cart.entries()];
  const totalQuantity = entries.reduce((sum, [, item]) => sum + item.quantity, 0);
  const orderTotal = entries.reduce((sum, [index, item]) => {
    return sum + products[index].price * item.quantity;
  }, 0);

  cartCount.textContent = totalQuantity;

  if (entries.length === 0) {
    cartContent.innerHTML = `
      <div class="empty-cart">
        <img src="./assets/images/illustration-empty-cart.svg" alt="">
        <p>Your added items will appear here</p>
      </div>
    `;
    return;
  }

  cartContent.innerHTML = `
    <ul class="cart-items">
      ${entries.map(([index, item]) => {
        const product = products[index];
        const lineTotal = product.price * item.quantity;
        return `
          <li class="cart-item">
            <div>
              <span class="cart-item-name">${product.name}</span>
              <div class="cart-item-details">
                <span class="cart-item-quantity">${item.quantity}x</span>
                <span class="cart-item-unit">@ ${formatPrice(product.price)}</span>
                <span class="cart-item-total">${formatPrice(lineTotal)}</span>
              </div>
            </div>
            <button type="button" class="remove-button" data-action="remove" data-index="${index}" aria-label="Remove ${product.name}">
              <img src="./assets/images/icon-remove-item.svg" alt="">
            </button>
          </li>
        `;
      }).join("")}
    </ul>
    <div class="order-summary">
      <div class="order-total">
        <span>Order Total</span>
        <strong>${formatPrice(orderTotal)}</strong>
      </div>
      <div class="carbon-neutral">
        <img src="./assets/images/icon-carbon-neutral.svg" alt="">
        <span>This is a <strong>carbon-neutral</strong> delivery</span>
      </div>
      <button type="button" class="primary-button" id="confirm-order-button">Confirm Order</button>
    </div>
  `;
}

function updateQuantity(index, change) {
  const current = cart.get(index);
  const quantity = (current?.quantity || 0) + change;

  if (quantity <= 0) {
    cart.delete(index);
  } else {
    cart.set(index, { quantity });
  }

  renderProducts();
  renderCart();
}

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const index = Number(button.dataset.index);
  const action = button.dataset.action;

  if (action === "add") updateQuantity(index, 1);
  if (action === "increase") updateQuantity(index, 1);
  if (action === "decrease") updateQuantity(index, -1);
});

cartContent.addEventListener("click", (event) => {
  const removeButton = event.target.closest("button[data-action='remove']");
  if (removeButton) {
    cart.delete(Number(removeButton.dataset.index));
    renderProducts();
    renderCart();
    return;
  }

  if (event.target.closest("#confirm-order-button")) {
    openConfirmation();
  }
});

function openConfirmation() {
  const entries = [...cart.entries()];
  let total = 0;

  confirmationItems.innerHTML = `
    ${entries.map(([index, item]) => {
      const product = products[index];
      const lineTotal = product.price * item.quantity;
      total += lineTotal;
      return `
        <div class="confirmation-row">
          <img src="${product.image.thumbnail}" alt="">
          <div>
            <span class="confirmation-product-name">${product.name}</span>
            <div class="confirmation-product-details">
              <strong>${item.quantity}x</strong>
              <span>@ ${formatPrice(product.price)}</span>
            </div>
          </div>
          <span class="confirmation-row-total">${formatPrice(lineTotal)}</span>
        </div>
      `;
    }).join("")}
    <div class="confirmation-grand-total">
      <span>Order Total</span>
      <strong>${formatPrice(total)}</strong>
    </div>
  `;

  confirmationModal.showModal();
}

newOrderButton.addEventListener("click", () => {
  cart.clear();
  confirmationModal.close();
  renderProducts();
  renderCart();
});

confirmationModal.addEventListener("click", (event) => {
  if (event.target === confirmationModal) confirmationModal.close();
});

loadProducts();
