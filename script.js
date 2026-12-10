// Add your contact details between the quotes. Buttons stay hidden while empty.
const EMAIL = "";      // example format: "name@domain.com"
const LINKEDIN = "";   // paste your full LinkedIn profile link

document.documentElement.classList.add("js");

const menu = document.getElementById("menu");
const nav = document.getElementById("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.tagName === "A") setMenu(false); });

function show(id, href) {
  const link = document.getElementById(id);
  link.href = href;
  link.hidden = false;
}
if (EMAIL) show("email", "mailto:" + EMAIL);
if (LINKEDIN) show("linkedin", LINKEDIN);

document.getElementById("year").textContent = new Date().getFullYear();
