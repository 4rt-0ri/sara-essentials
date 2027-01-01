const SUPABASE_URL = "https://nfgodvulnekevobptqdf.supabase.co"; // your Project URL
const SUPABASE_KEY = "sb_publishable_b03bT4vk-98gyUsEJIzUQA_8PnFRdbX";               // publishable key only


const token = sessionStorage.getItem("token");
const status = document.getElementById("status");

if (!token) location.href = "login.html";

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${token}`,
  "Content-Type": "application/json",
  Prefer: "return=representation"
};

const list = document.getElementById("list");

async function send(method, query, body) {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/products${query}`, {
    method, headers, body: body && JSON.stringify(body)
  });
  const rows = response.ok ? await response.json() : [];
  status.textContent = rows.length ? "Saved" : "Not saved. Sign in again.";
  if (rows.length) load();
  return rows.length > 0;
}

async function upload(file) {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = picture.width * scale;
  canvas.height = picture.height * scale;
  canvas.getContext("2d").drawImage(picture, 0, 0, canvas.width, canvas.height);
  const small = await new Promise(done => canvas.toBlob(done, "image/jpeg", 0.8));

  const name = `${Date.now()}.jpg`;
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/photos/${name}`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "image/jpeg" },
    body: small
  });
  if (!response.ok) {
    status.textContent = "Photo not uploaded.";
    console.log(await response.text());
    return null;
  }
  return `${SUPABASE_URL}/storage/v1/object/public/photos/${name}`;
}
async function load() {
  // 1. ask for the data
  const response = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=id`, { headers });

  // 2. then check the answer
  if (!response.ok) {
    if (response.status === 401) {
      sessionStorage.removeItem("token");
      location.href = "login.html";
      return;
    }
    const error = await response.text();
    status.textContent = `Error ${response.status}: ${error}`;
    console.log(error);
    return;
  }

  // 3. then use it
  const items = await response.json();
  list.innerHTML = "";

   document.getElementById("counts").innerHTML = `
    <p class="card"><strong>${items.length}</strong>Items</p>
    <p class="card"><strong>${items.filter(i => !i.available).length}</strong>Sold out</p>
    <p class="card"><strong>${items.filter(i => i.sale_price).length}</strong>On sale</p>`;
  
     for (const item of items) {
    const card = document.createElement("details");
    card.className = "card";
    card.innerHTML = `
      <summary></summary>
      <p>Name <input class="name"></p>
      <p>Category <span class="cat"></span></p>
            <p>Type <select class="type"></select></p>
      <p>Price <input class="price" type="number" min="0"></p>
      <p>Sale <input class="sale" type="number" min="0"></p>
      <p><label><input class="sold" type="checkbox"> Sold out</label>
         <label><input class="hide" type="checkbox"> Hidden</label></p>
               <p>New photo <input class="newphoto" type="file" accept="image/*"></p>
      <button class="save">Save</button>
      <button class="delete">Delete</button>`;

    const get = name => card.querySelector("." + name);
    const category = document.querySelector("#add select").cloneNode(true);
    category.value = item.category;
    get("cat").append(category);
        fillTypes(get("type"), item.category, item.subcategory);
    category.onchange = () => fillTypes(get("type"), category.value);

    card.querySelector("summary").textContent =
      `${item.name}${item.available ? "" : " (sold out)"}${item.hidden ? " (hidden)" : ""}`;
    get("name").value = item.name;
    get("price").value = item.price;
    get("sale").value = item.sale_price ?? "";
    get("sold").checked = !item.available;
    get("hide").checked = item.hidden;

        get("save").onclick = async () => {
      if (!get("name").value.trim() || get("price").value === "") {
        status.textContent = "Enter a name and price.";
        return;
      }
      const changes = {
        name: get("name").value.trim(),
        category: category.value,
                subcategory: get("type").value || null,
        price: Number(get("price").value),
        sale_price: get("sale").value === "" ? null : Number(get("sale").value),
        available: !get("sold").checked,
        hidden: get("hide").checked
      };
      const file = get("newphoto").files[0];
      if (file) {
        status.textContent = "Uploading photo...";
        changes.image = await upload(file);
        if (!changes.image) return;
      }
      send("PATCH", `?id=eq.${item.id}`, changes);
    };
    get("delete").onclick = () => {
      if (confirm(`Delete ${item.name}?`)) send("DELETE", `?id=eq.${item.id}`);
    };

        if (item.image) {
      const thumb = document.createElement("img");
      thumb.src = item.image;
      thumb.alt = "";
      thumb.className = "thumb";
      card.querySelector("summary").prepend(thumb);
    }
    list.append(card);
  }
  filterList();
}

document.getElementById("add").onsubmit = async event => {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form));
  data.price = Number(data.price);
    const file = data.photo;
  delete data.photo;
  if (file.size) {
    data.image = await upload(file);
    if (!data.image) return;
  }
  if (await send("POST", "", data)) form.reset();
};

load().finally(() => setTimeout(() =>
  document.getElementById("loader").classList.add("done"), 1200));
document.getElementById("logout").addEventListener("click", () => {
  sessionStorage.removeItem("token");
});

function openTab(name) {
  document.querySelectorAll("section").forEach(s => s.hidden = s.id !== name);
  document.querySelectorAll(".tabs button").forEach(b =>
    b.classList.toggle("active", b.dataset.tab === name));
  status.textContent = "";
}
document.querySelectorAll(".tabs button").forEach(b =>
  b.onclick = () => openTab(b.dataset.tab));
const tabs = document.querySelectorAll("nav [data-tab]");

function openTab(name) {
  document.querySelectorAll("section").forEach(s => s.hidden = s.id !== name);
  tabs.forEach(a => a.classList.toggle("active", a.dataset.tab === name));
  status.textContent = "";
}

tabs.forEach(a => a.onclick = event => {
  event.preventDefault();
  openTab(a.dataset.tab);
  document.querySelector("nav").classList.remove("open");
});
openTab("home");

function filterList() {
  const term = document.getElementById("search").value.toLowerCase();
  for (const card of list.children) {
    card.hidden = !card.querySelector("summary").textContent.toLowerCase().includes(term);
  }
}
document.getElementById("search").oninput = filterList;

const settingsForm = document.getElementById("shop-settings");
const phoneForm = document.getElementById("phone-form");
const settingsUrl = `${SUPABASE_URL}/rest/v1/settings?id=eq.1`;

fetch(settingsUrl, { headers }).then(r => r.ok ? r.json() : []).then(rows => {
  if (!rows.length) return;
  phoneForm.whatsapp.value = rows[0].whatsapp;
  settingsForm.banner.value = rows[0].banner;
});

async function saveSettings(changes) {
  const response = await fetch(settingsUrl, { method: "PATCH", headers, body: JSON.stringify(changes) });
  const rows = response.ok ? await response.json() : [];
  status.textContent = rows.length ? "Saved" : "Not saved. Only Sara can change this.";
}

settingsForm.onsubmit = event => {
  event.preventDefault();
  saveSettings({ banner: settingsForm.banner.value.trim() });
};

phoneForm.onsubmit = event => {
  event.preventDefault();
  const number = phoneForm.whatsapp.value.replace(/[\s+-]/g, "").replace(/^0/, "254");
  if (number && !/^254\d{9}$/.test(number)) { status.textContent = "Check the number."; return; }
  phoneForm.whatsapp.value = number;
  saveSettings({ whatsapp: number });
};

const hour = new Date().getHours();
document.getElementById("greeting").textContent =
  `Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, Sara`;
document.querySelectorAll("[data-go]").forEach(b =>
  b.onclick = () => openTab(b.dataset.go));

  // fills the Type box on the Add item form
const newForm = document.getElementById("add");
const refreshTypes = () => fillTypes(newForm.subcategory, newForm.category.value);
newForm.category.addEventListener("change", refreshTypes);
newForm.addEventListener("reset", () => setTimeout(refreshTypes));
refreshTypes();


const profileForm = document.getElementById("profile-form");
const userUrl = `${SUPABASE_URL}/auth/v1/user`;
let picture = "";

function showProfile(info = {}) {
  picture = info.picture || "";
  profileForm.nickname.value = info.nickname || "";
  profileForm.start.value = info.start || "home";
  const photo = picture || "Images/logo.png";
  document.getElementById("avatar").src = photo;
  document.querySelector(".welcome img").src = photo;
    document.getElementById("nav-avatar").src = photo;
  document.getElementById("nav-name").textContent = info.nickname || "Sara";
  const greeting = document.getElementById("greeting");
  greeting.textContent = `${greeting.textContent.split(",")[0]}, ${info.nickname || "Sara"}`;
}

fetch(userUrl, { headers }).then(r => r.ok ? r.json() : null).then(user => {
  if (!user) return;
  showProfile(user.user_metadata);
  openTab(user.user_metadata.start || "home");
});

profileForm.onsubmit = async event => {
  event.preventDefault();
  const file = profileForm.picture.files[0];
  const url = file ? await upload(file) : picture;
  if (file && !url) return;
  const data = { nickname: profileForm.nickname.value.trim(), picture: url, start: profileForm.start.value };
  const response = await fetch(userUrl, { method: "PUT", headers, body: JSON.stringify({ data }) });
  if (response.ok) showProfile(data);
  status.textContent = response.ok ? "Profile saved" : "Not saved. Sign in again.";
};
const passwordForm = document.getElementById("change-password");

passwordForm.onsubmit = async event => {
  event.preventDefault();
  const { password, again } = Object.fromEntries(new FormData(passwordForm));
  if (password !== again) { status.textContent = "The passwords don't match."; return; }

  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers,
    body: JSON.stringify({ password })
  });
  status.textContent = response.ok ? "Password changed" : "Password not changed.";
  if (response.ok) passwordForm.reset();
  else console.log(await response.text());
};

fetch(`${SUPABASE_URL}/rest/v1/rpc/my_role`, { method: "POST", headers })
  .then(r => r.ok ? r.json() : null)
  .then(role => {
    if (role !== "sysadmin") return;
    document.body.classList.add("support");
    document.querySelector('[data-go="products"]').lastChild.textContent = "View products";
  });