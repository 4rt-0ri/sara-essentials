const INFO = {
  all: ["All Products", "Timeless jewellery to flex every day"],
  earrings: ["Earrings", "Little details that frame your face"],
  rings: ["Rings", "Something for every finger"],
  necklaces: ["Necklaces", "Layer it or wear it alone"],
  bracelets: ["Bracelets", "Stack them your way"],
  elegant: ["Elegant Bracelets", "Sleek and polished"],
  charm: ["Charm Bracelets", "A little story on your wrist"]
};

const pageHead = document.createElement("div");
const pageExtras = document.createElement("div");
document.getElementById("products").before(pageHead);
document.getElementById("products").after(pageExtras);

function extras(category) {
  const [title, line] = INFO[category] || INFO.all;
  pageHead.innerHTML = `<h1>${title}</h1><p>${line}</p><div class="divider">✦</div>`;

  const own = category === "bracelets" ? ["elegant", "charm"] : [category];
  const others = category === "all" ? [] :
    products.filter(p => p.available && !own.includes(p.category)).slice(0, 3);

  const also = others.length ? `
    <h2>You may also like</h2>
    <div class="row">${others.map(p => `
      <div class="card">
        ${p.image ? `<img class="photo" src="${p.image}" alt="${p.name}">` : ""}
        <p>${p.name}</p>
        <p><strong>KSh ${p.salePrice ?? p.price}</strong></p>
        <a class="order" href="shop.html?category=${p.category}&type=${p.subcategory || "all"}">View product</a>
      </div>`).join("")}
    </div>` : "";

  const html = `
    <h2>How to order</h2>
    <div class="row steps">
      <p>1. Choose an item</p><p>2. Send the WhatsApp message</p>
      <p>3. We confirm</p><p>4. Pay</p>
    </div>${also}`;
  if (pageExtras.innerHTML !== html) pageExtras.innerHTML = html;
}