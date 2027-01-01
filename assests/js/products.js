const phone = "2547XXXXXXXX"; // put your test number here

const SUPABASE_URL = "https://nfgodvulnekevobptqdf.supabase.co"; // your Project URL
const SUPABASE_KEY = "sb_publishable_b03bT4vk-98gyUsEJIzUQA_8PnFRdbX";               // publishable key only

let products = [];

const box = document.getElementById("products");

function show(category) {
  box.innerHTML = "";

    if (category === "bracelets") {
    box.innerHTML = `
      <a class="card choice" href="shop.html?category=elegant">Elegant Bracelets</a>
      <a class="card choice" href="shop.html?category=charm">Charm Bracelets</a>`;
    return;
  }
   const type = new URLSearchParams(location.search).get("type");
    if (TYPES[category] && !type) {
    box.innerHTML = [...TYPES[category], "all"].map(t =>
           `<a class="card choice" href="shop.html?category=${category}&type=${t}">${t === "all" ? "View all" : t}</a>`
    ).join("");
    return;
  }
  const list = products.filter(p =>
    (category === "all" || p.category === category) &&
    (!type || type === "all" || p.subcategory === type));
      if (list.length === 0) {
    box.innerHTML = "<p>New stock coming soon</p>";
    return;
  }
  list.forEach(item => {
    const priceText = item.salePrice
      ? `<s>KSh ${item.price}</s> KSh ${item.salePrice}`
      : `KSh ${item.price}`;
    const photo = item.image
      ? `<img class="photo" src="${item.image}" alt="${item.name}">`
      : "";
        const message = `Hi Sara, I'd like to order the ${item.name} at KSh ${item.salePrice ?? item.price}.`;
    const link = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    const button = !item.available
      ? "<strong>Sold out</strong>"
      : category === "all"
        ? `<a class="order" href="shop.html?category=${item.category}">View product</a>`
               : `<button type="button" class="order" data-add="${item.id}">Add to cart</button>`;

    box.innerHTML += `
      <div class="card">
        ${photo}
        <p>${item.name}</p>
        <p><strong>${priceText}</strong></p>
               ${button}
      </div>`;
  });
}

const chosen = new URLSearchParams(location.search).get("category");
async function load() {

  const response = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=id`, {
    headers: { apikey: SUPABASE_KEY }
  });

  if (!response.ok) {
    box.innerHTML = "<p>Could not load products. Please try again.</p>";
    console.log(await response.text());
    return;
  }

  const rows = await response.json();
  products = rows.map(row => ({ ...row, salePrice: row.sale_price }));
  show(chosen || "all");
    extras(chosen || "all");
}

load();
setInterval(load, 10000); // checks for changes every 10 seconds
   