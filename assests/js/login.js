const SUPABASE_URL = "https://nfgodvulnekevobptqdf.supabase.co";
const SUPABASE_KEY = "sb_publishable_b03bT4vk-98gyUsEJIzUQA_8PnFRdbX";

document.getElementById("login").addEventListener("submit", async event => {
  event.preventDefault();
  const status = document.getElementById("status");
  status.textContent = "Signing in...";

  const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: document.getElementById("email").value,
      password: document.getElementById("password").value
    })
  });

  if (!response.ok) {
    status.textContent = "Wrong email or password.";
    return;
  }

  const data = await response.json();
  sessionStorage.setItem("token", data.access_token);
  location.href = "admin.html";
});