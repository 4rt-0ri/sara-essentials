const button = document.querySelector(".menu-btn");
const nav = document.querySelector("nav");

document.addEventListener("click", event => {
  if (button.contains(event.target)) {
    nav.classList.toggle("open");
  } else if (!nav.contains(event.target)) {
    nav.classList.remove("open");
  }
});
const onAdmin = document.querySelector("[data-tab]");

if (sessionStorage.getItem("token") && !onAdmin) {
  document.body.insertAdjacentHTML("beforeend",
    '<a class="back-admin" href="admin.html">← Back to Admin</a>');
}