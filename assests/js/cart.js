let cart = {};
try { cart = JSON.parse(localStorage.getItem("cart")) || {}; } catch {}

document.body.insertAdjacentHTML("beforeend",
  '<button type="button" id="cart-btn"></button><dialog id="cart-box"></dialog>');
const cartBtn = document.getElementById("cart-btn");
const cartBox = document.getElementById("cart-box");

function saveCart() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  cartBtn.textContent = `🛒 Cart (${count})`;
}

function drawCart() {
  const items = products.filter(p => cart[p.id] && p.available);
  const price = p => p.salePrice ?? p.price;
  const total = items.reduce((sum, p) => sum + price(p) * cart[p.id], 0);
  const lines = items.map(p => `- ${cart[p.id]} x ${p.name} (KSh ${price(p)} each)`);
  const text = `Hi Sara, I'd like to order:\n${lines.join("\n")}\nTotal: KSh ${total}`;

  cartBox.innerHTML = `<h2>Your cart</h2>` + (items.length ? items.map(p => `
    <p>${p.name}<br>KSh ${price(p)}
      <button data-less="${p.id}">−</button> ${cart[p.id]} <button data-add="${p.id}">+</button></p>`).join("") +
    `<p><strong>Total: KSh ${total}</strong></p>
     <a class="order" target="_blank" href="https://wa.me/2547XXXXXXXX?text=${encodeURIComponent(text)}">Checkout on WhatsApp</a>
     <p><button data-clear>Clear cart</button></p>`
    : "<p>Your cart is empty.</p>") + `<button data-close>Close</button>`;
}

document.addEventListener("click", event => {
  const b = event.target.closest("button");
  if (!b) return;
  const { add, less } = b.dataset;
  if (add) cart[add] = (cart[add] || 0) + 1;
  if (less && --cart[less] <= 0) delete cart[less];
  if ("clear" in b.dataset) cart = {};
  if ("close" in b.dataset) cartBox.close();
  saveCart();
  if (b === cartBtn) { drawCart(); cartBox.showModal(); }
  else if (cartBox.open) drawCart();
});

saveCart();