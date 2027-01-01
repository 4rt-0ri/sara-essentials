async function ownerHome() {
  const roleReply = await fetch(`${SUPABASE_URL}/rest/v1/rpc/my_role`, { method: "POST", headers });
  if (!roleReply.ok || await roleReply.json() !== "owner") return;
  document.body.classList.add("owner");

  const reply = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=id.desc`, { headers });
  if (!reply.ok) return;
  const items = await reply.json();

  const tasks = [
    ...items.filter(i => !i.available).map(i => `${i.name} is sold out`),
    ...items.filter(i => !i.image).map(i => `${i.name} needs a photo`),
    ...items.filter(i => i.hidden).map(i => `${i.name} is hidden`)
  ];
  document.getElementById("todo").replaceChildren(
    ...(tasks.length ? tasks.slice(0, 5) : ["All good today ✨"]).map(text => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    }));

  document.getElementById("latest").replaceChildren(
    ...items.filter(i => i.image).slice(0, 3).map(i => {
      const img = document.createElement("img");
      img.src = i.image;
      img.alt = i.name;
      return img;
    }));
}

document.getElementById("share").onclick = async () => {
  const url = new URL("index.html", location.href).href;
  try {
    if (navigator.share) await navigator.share({ title: "Sara Essentials", url });
    else {
      await navigator.clipboard.writeText(url);
      document.getElementById("status").textContent = "Shop link copied";
    }
  } catch {}  // she closed the share menu
};

document.querySelector('nav [data-tab="home"]').addEventListener("click", ownerHome);
ownerHome();