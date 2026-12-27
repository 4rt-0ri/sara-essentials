(() => {
  const url = "https://nfgodvulnekevobptqdf.supabase.co/rest/v1/settings?id=eq.1";
  const key = "sb_publishable_b03bT4vk-98gyUsEJIzUQA_8PnFRdbX";
  let number = "";

  const banner = document.createElement("div");
  banner.className = "banner";
  banner.hidden = true;
  document.body.prepend(banner);

  async function refresh() {
    const response = await fetch(url, { headers: { apikey: key } });
    if (!response.ok) return;
    const [settings] = await response.json();
    number = settings.whatsapp;
    banner.textContent = settings.banner;
    banner.hidden = !settings.banner;
  }

  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="https://wa.me/"]');
    if (link && number) link.href = link.href.replace(/wa\.me\/[^?]*/, `wa.me/${number}`);
  });

  refresh();
  setInterval(refresh, 10000);
})();