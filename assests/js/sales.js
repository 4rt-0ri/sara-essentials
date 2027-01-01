const saleForm = document.getElementById("sale-form");
const api = `${SUPABASE_URL}/rest/v1`;
let lastSale;

async function loadSales() {
  const month = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
  const r = await fetch(`${api}/sales?sold_at=gte.${month}&order=id.desc`, { headers });
  if (!r.ok) return;
  const sales = await r.json();
  lastSale = sales[0];
  const total = list => list.reduce((sum, s) => sum + s.unit_price * s.quantity, 0);
  const today = sales.filter(s => new Date(s.sold_at).toDateString() === new Date().toDateString());
  document.getElementById("totals").textContent =
    `Today: KSh ${total(today)} · This month: KSh ${total(sales)}`;
}

async function loadChoices() {
  const r = await fetch(`${api}/products?select=id,name&available=is.true&order=name`, { headers });
  if (!r.ok) return;
  saleForm.product.replaceChildren(new Option("Item sold", ""),
    ...(await r.json()).map(p => new Option(p.name, p.id)));
}

saleForm.onsubmit = async event => {
  event.preventDefault();
  const r = await fetch(`${api}/rpc/record_sale`, { method: "POST", headers,
    body: JSON.stringify({ product: Number(saleForm.product.value), qty: Number(saleForm.qty.value) }) });
  status.textContent = r.ok ? "Sale recorded" : "Sale not recorded.";
  if (r.ok) { saleForm.reset(); loadSales(); }
};

document.getElementById("undo").onclick = async () => {
  if (!lastSale || !confirm(`Remove ${lastSale.quantity} x ${lastSale.name}?`)) return;
  await fetch(`${api}/sales?id=eq.${lastSale.id}`, { method: "DELETE", headers });
  loadSales();
};

document.querySelector('nav [data-tab="home"]').addEventListener("click", () => { loadChoices(); loadSales(); });
loadChoices();
loadSales();