const foodItems = [
  {
    id: 1,
    name: "Margherita Pizza",
    category: "pizza",
    price: 249,
    description: "Classic cheese pizza with fresh basil and tomato sauce.",
    image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 2,
    name: "Crispy Veg Burger",
    category: "burger",
    price: 149,
    description: "Crispy patty, lettuce, tomato, and creamy house sauce.",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 3,
    name: "Paneer Butter Masala",
    category: "indian",
    price: 229,
    description: "Soft paneer cubes cooked in rich buttery tomato gravy.",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 4,
    name: "Chocolate Brownie",
    category: "dessert",
    price: 119,
    description: "Warm chocolate brownie served with a smooth finish.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 5,
    name: "Farmhouse Pizza",
    category: "pizza",
    price: 319,
    description: "Loaded with capsicum, onion, sweet corn, and olives.",
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=700&q=80"
  },
  {
    id: 6,
    name: "Masala Dosa",
    category: "indian",
    price: 129,
    description: "Crispy dosa filled with spiced potato masala.",
    image: "https://images.unsplash.com/photo-1694849789325-914b71ab4075?auto=format&fit=crop&w=700&q=80"
  }
];

const cart = new Map();
const foodGrid = document.querySelector("#foodGrid");
const cartItems = document.querySelector("#cartItems");
const subtotalEl = document.querySelector("#subtotal");
const deliveryEl = document.querySelector("#delivery");
const totalEl = document.querySelector("#total");
const filterButtons = document.querySelectorAll(".filter-btn");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const orderForm = document.querySelector("#order");
const successMessage = document.querySelector("#successMessage");

const formatPrice = (amount) => `₹${amount}`;

function renderFoodItems(category = "all") {
  const visibleItems = category === "all"
    ? foodItems
    : foodItems.filter((item) => item.category === category);

  foodGrid.innerHTML = visibleItems.map((item) => `
    <article class="food-card">
      <img src="${item.image}" alt="${item.name}">
      <div class="food-card-body">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="food-card-footer">
          <span class="price">${formatPrice(item.price)}</span>
          <button class="btn primary add-btn" type="button" data-id="${item.id}">Add</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  if (cart.size === 0) {
    cartItems.innerHTML = '<p class="empty-cart">Your cart is empty. Add food items from the menu.</p>';
  } else {
    cartItems.innerHTML = Array.from(cart.values()).map(({ item, quantity }) => `
      <div class="cart-item">
        <div>
          <h3>${item.name}</h3>
          <p>${formatPrice(item.price)} x ${quantity}</p>
        </div>
        <div class="quantity-controls">
          <button class="qty-btn" type="button" data-action="decrease" data-id="${item.id}">-</button>
          <strong>${quantity}</strong>
          <button class="qty-btn" type="button" data-action="increase" data-id="${item.id}">+</button>
        </div>
      </div>
    `).join("");
  }

  const subtotal = Array.from(cart.values()).reduce((sum, { item, quantity }) => {
    return sum + item.price * quantity;
  }, 0);
  const delivery = subtotal > 0 ? 40 : 0;
  const total = subtotal + delivery;

  subtotalEl.textContent = formatPrice(subtotal);
  deliveryEl.textContent = formatPrice(delivery);
  totalEl.textContent = formatPrice(total);
}

function addToCart(id) {
  const item = foodItems.find((food) => food.id === Number(id));
  const existingItem = cart.get(item.id);
  cart.set(item.id, {
    item,
    quantity: existingItem ? existingItem.quantity + 1 : 1
  });
  renderCart();
}

function updateQuantity(id, action) {
  const cartItem = cart.get(Number(id));
  if (!cartItem) return;

  if (action === "increase") {
    cartItem.quantity += 1;
  } else {
    cartItem.quantity -= 1;
  }

  if (cartItem.quantity <= 0) {
    cart.delete(Number(id));
  }

  renderCart();
}

function setError(input, message) {
  const errorEl = input.parentElement.querySelector(".error");
  errorEl.textContent = message;
}

function clearErrors() {
  orderForm.querySelectorAll(".error").forEach((error) => {
    error.textContent = "";
  });
}

function validateOrder() {
  const name = document.querySelector("#customerName");
  const mobile = document.querySelector("#mobile");
  const address = document.querySelector("#address");
  const payment = document.querySelector("#payment");
  let valid = true;

  clearErrors();

  if (cart.size === 0) {
    successMessage.textContent = "Please add at least one food item before placing the order.";
    valid = false;
  }

  if (name.value.trim().length < 3) {
    setError(name, "Name must be at least 3 characters.");
    valid = false;
  }

  if (!/^[6-9]\d{9}$/.test(mobile.value.trim())) {
    setError(mobile, "Enter a valid 10 digit mobile number.");
    valid = false;
  }

  if (address.value.trim().length < 10) {
    setError(address, "Enter a complete delivery address.");
    valid = false;
  }

  if (!payment.value) {
    setError(payment, "Select a payment method.");
    valid = false;
  }

  return valid;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    renderFoodItems(button.dataset.category);
  });
});

foodGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-btn");
  if (addButton) addToCart(addButton.dataset.id);
});

cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest(".qty-btn");
  if (quantityButton) {
    updateQuantity(quantityButton.dataset.id, quantityButton.dataset.action);
  }
});

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
});

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  successMessage.textContent = "";

  if (!validateOrder()) return;

  successMessage.textContent = "Order placed successfully! Your food will be delivered soon.";
  orderForm.reset();
  cart.clear();
  renderCart();
});

renderFoodItems();
renderCart();
