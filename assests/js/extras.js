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

  // 1. pick the suggestions
  const own = category === "bracelets" ? ["elegant", "charm"] : [category];
  const others = category === "all" ? [] :
    products.filter(p => p.available && !own.includes(p.category)).slice(0, 3);

  // 2. create "also"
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

  // 3. then use it
  const html = `
    <h2>How to order</h2>
      
       <div class="stairs" tabindex="0">
      <div><b>1</b>Choose an item</div>
      <div><b>2</b>Send the WhatsApp message</div>
      <div><b>3</b>We confirm your order</div>
      <div><b>4</b>Pay and enjoy</div>
    </div>${also}`;

  if (pageExtras.lastHtml !== html) {
    pageExtras.innerHTML = html;
    pageExtras.lastHtml = html;
  }
}

["mouseover", "click"].forEach(type => pageExtras.addEventListener(type, event => {
  const arrow = event.target.closest("[data-stairs]");
  if (!arrow) return;
  pageExtras.querySelector(".stairs")
    .classList.toggle("raised", arrow.dataset.stairs === "up");
}));