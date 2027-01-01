let reportText = "";

function showReport(sections) {
  const time = new Date().toLocaleString();
  const box = document.getElementById("report");
  box.replaceChildren();
  reportText = `SARA ESSENTIALS: SYSTEM REPORT\nGenerated: ${time}\n`;

  for (const [title, rows] of sections) {
    const table = document.createElement("table");
    table.className = "card";
    table.createCaption().textContent = title;
    reportText += `\n${title.toUpperCase()}\n${"-".repeat(40)}\n`;
    if (rows[0]?.length >= 3) table.classList.add("three");

    for (const row of rows) {
      const tr = table.insertRow();
      row.forEach(value => tr.insertCell().textContent = value);
      reportText += row.map(value => String(value).padEnd(22)).join(" ") + "\n";
    }
    box.append(table);
  }

  const stamp = document.createElement("p");
  stamp.textContent = `Last checked: ${time}`;
  box.append(stamp);
}

async function runReport() {
  const show = (id, text) => document.getElementById(id).textContent = text;
  const get = async table => {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*`, { headers });
    if (!r.ok) throw new Error(`${table}: error ${r.status}`);
    return r.json();
  };

  try {
    const items = await get("products");
    const [settings] = await get("settings");
        const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
    const reply = await fetch(`${SUPABASE_URL}/rest/v1/sales?sold_at=gte.${monthStart}&order=sold_at`, { headers });
    if (!reply.ok) throw new Error(`sales: error ${reply.status}`);
    const sales = await reply.json();
    const names = list => list.map(i => i.name).join(", ") || "None";
    const subOf = i => i.subcategory || "Not set";
    const noPhoto = items.filter(i => !i.image);
    const noType = items.filter(i => !i.subcategory);
    const badSale = items.filter(i => i.sale_price && i.sale_price >= i.price);

    const byType = {};
    for (const i of items) {
      const key = `${i.category}|${subOf(i)}`;
      byType[key] ||= [i.category, subOf(i), 0, 0];
      byType[key][i.available ? 2 : 3]++;
    }

    const list = (title, inStock) => {
      const group = items
        .filter(i => i.available === inStock)
        .sort((a, b) => a.category.localeCompare(b.category)
          || subOf(a).localeCompare(subOf(b))
          || a.name.localeCompare(b.name));
      return [`${title} (${group.length})`, [
        ["Category", "Subcategory", "Item name"],
        ...(group.length
          ? group.map(i => [i.category, subOf(i), i.name + (i.hidden ? " (hidden)" : "")])
          : [["-", "-", "None"]])
      ]];
    };

    show("h-db", "OK");
    show("h-phone", settings?.whatsapp ? "Saved" : "Missing");
    show("h-fix", new Set([...noPhoto, ...noType, ...badSale].map(i => i.id)).size);

    showReport([
      ["Status", [
        ["Database", "Reachable"],
        ["WhatsApp number", settings?.whatsapp ? "Saved" : "Missing"],
        ["Sale banner", settings?.banner || "None"]
      ]],
      ["Stock", [
        ["Total items", items.length],
        ["On sale", items.filter(i => i.sale_price).length],
        ["Sold out", items.filter(i => !i.available).length],
        ["Hidden", items.filter(i => i.hidden).length]
      ]],
      ["Needs attention", [
        ["No photo", names(noPhoto)],
        ["No type", noType.length],
        ["Sale not lower", names(badSale)]
      ]],
      ["Stock by type", [
        ["Category", "Subcategory", "In stock", "Out of stock"],
        ...Object.values(byType).sort((a, b) =>
          a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]))
      ]],

            ["Sales this month", [
        ["Date", "Category", "Subcategory", "Item name", "Qty", "KSh"],
        ...sales.map(s => [new Date(s.sold_at).toLocaleDateString(), s.category,
          s.subcategory || "Not set", s.name, s.quantity, s.unit_price * s.quantity]),
        ["Total", "", "", "", sales.reduce((n, s) => n + s.quantity, 0),
          sales.reduce((n, s) => n + s.unit_price * s.quantity, 0)]
      ]],
      
      list("In stock", true),
      list("Sold out", false)
    ]);
  } catch (error) {
    show("h-db", "Problem");
    show("h-phone", "?");
    show("h-fix", "?");
    showReport([["Status", [["Check failed", error.message]]]]);}}

    document.getElementById("run-report").onclick = runReport;
document.getElementById("save-report").onclick = () => {
  const oldTitle = document.title;
  document.title = `sara-report-${new Date().toISOString().slice(0, 10)}`; // suggested file name
  window.print();
  document.title = oldTitle;
};
runReport();