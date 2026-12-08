/* ===== SS Biryani Zone — script ===== */

// ---- Menu data (dishes from the restaurant's Google listing & reviews) ----
const MENU = [
  { name: "Mutton Biryani", cat: "biryani", emoji: "🍖", veg: false, popular: true,
    desc: "Tender mutton slow-cooked dum-style with fragrant basmati and whole spices." },
  { name: "Zafrani Biryani", cat: "biryani", emoji: "🌼", veg: false, popular: true,
    desc: "Saffron-infused rich biryani with a royal aroma. A house favourite." },
  { name: "SS Hyderabad Biryani", cat: "biryani", emoji: "🍛", veg: false, popular: false,
    desc: "Our take on the classic Hyderabadi-style biryani." },
  { name: "Pot Biryani", cat: "biryani", emoji: "🏺", veg: false, popular: false,
    desc: "Biryani sealed and served in a clay pot to lock in the flavour." },
  { name: "Chicken Mandi Biryani", cat: "biryani", emoji: "🍗", veg: false, popular: false,
    desc: "Arabian-style mandi rice with juicy chicken. Great for sharing." },
  { name: "Chicken Biryani with Side Sauces", cat: "biryani", emoji: "🥘", veg: false, popular: false,
    desc: "Classic chicken biryani served with raita and gravy." },
  { name: "Tandoori Chicken", cat: "starters", emoji: "🔥", veg: false, popular: false,
    desc: "Marinated chicken charred in the tandoor." },
  { name: "Chicken Tikka", cat: "starters", emoji: "🍢", veg: false, popular: false,
    desc: "Boneless chicken chunks, spiced and grilled." },
  { name: "Chicken Majestic", cat: "starters", emoji: "🌶️", veg: false, popular: false,
    desc: "Hyderabad-style fried chicken strips tossed with curry leaves and yogurt." },
  { name: "Kebabs", cat: "starters", emoji: "🥩", veg: false, popular: true,
    desc: "Crispy, juicy kebabs. A must-try according to our diners." },
  { name: "Egg Noodles", cat: "chinese", emoji: "🍜", veg: false, popular: true,
    desc: "Wok-tossed noodles with egg and veggies, Indo-Chinese style." },
];

// ---- Helpers ----
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

function toast(msg) {
  let t = $(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2200);
}

// ---- Render menu ----
function renderMenu(filter = "all") {
  const grid = $("#menuGrid");
  const items = MENU.filter(m => filter === "all" || m.cat === filter);
  grid.innerHTML = items.map((m, i) => `
    <article class="menu-card" style="animation-delay:${i * 50}ms">
      <div class="emoji" aria-hidden="true">${m.emoji}</div>
      <h3>${m.name}</h3>
      <p>${m.desc}</p>
      <div class="menu-meta">
        <span class="veg-tag ${m.veg ? "veg" : "nonveg"}">${m.veg ? "VEG" : "NON-VEG"}</span>
        ${m.popular ? '<span class="popular">★ Popular</span>' : ""}
        <button class="add-btn" data-item="${m.name}">+ Add</button>
      </div>
    </article>`).join("");
}

// ---- Init ----
document.addEventListener("DOMContentLoaded", () => {
  renderMenu();
  $("#year").textContent = new Date().getFullYear();
  const d = new Date(); $("#date").min = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

  // Filters
  $("#filters").addEventListener("click", e => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    $$(".filter").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderMenu(btn.dataset.filter);
  });

  // "+ Add" puts item into the order form
  $("#menuGrid").addEventListener("click", e => {
    const btn = e.target.closest(".add-btn");
    if (!btn) return;
    const msg = $("#message");
    const item = btn.dataset.item;
    msg.value = msg.value.trim() ? `${msg.value.trim()}, 1 ${item}` : `1 ${item}`;
    btn.classList.add("added");
    btn.textContent = "✓ Added";
    setTimeout(() => { btn.classList.remove("added"); btn.textContent = "+ Add"; }, 1500);
    toast(`${item} added to your order`);
  });

  // Mobile nav
  const toggle = $("#navToggle"), links = $("#navLinks");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
  });
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open"); toggle.classList.remove("open");
    toggle.setAttribute("aria-expanded", false);
  }));

  // Navbar background + active link on scroll
  const navbar = $("#navbar");
  const sections = $$("section[id]");
  const onScroll = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
    let current = "home";
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
    $$(".nav-links a:not(.btn)").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Scroll reveal (fades sections in as they enter the screen)
  const reveal = () => $$(".reveal:not(.visible)").forEach(el => {
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) el.classList.add("visible");
  });
  window.addEventListener("scroll", reveal, { passive: true });
  window.addEventListener("resize", reveal);
  reveal();

  // Reservation / pre-order form (validated, shows on-page confirmation)
  const form = $("#orderForm"), success = $("#successBox");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = $("#name"), err = $("#formError");
    name.classList.remove("invalid"); err.textContent = "";
    if (!name.value.trim()) {
      name.classList.add("invalid");
      err.textContent = "Please enter your name.";
      name.focus();
      return;
    }
    const people = $("#people").value;
    if (people && Number(people) < 1) { err.textContent = "Quantity must be at least 1."; return; }
    const ref = "SS" + Date.now().toString().slice(-5);
    $("#summary").textContent = [
      `Reference: ${ref}`,
      `Name: ${name.value.trim()}`,
      `Request: ${$("#type").value}`,
      `Guests / quantity: ${people || "-"}`,
      `Date: ${$("#date").value || "Today"}`,
      `Preferred time: ${$("#time").value || "As soon as possible"}`,
      `Details: ${$("#message").value.trim() || "-"}`,
    ].join("\n");
    form.hidden = true; success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "center" });
    toast("Request received!");
  });
  // "Plan my party" pre-fills the form
  $("#planParty").addEventListener("click", () => {
    form.hidden = false; success.hidden = true;
    $("#type").value = "Host a birthday party";
    $("#people").value = 10;
    $("#message").placeholder = "e.g. Birthday for 12 friends, 2 biryani pots, starters platter, cake cutting at 8 PM";
    $("#contact").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => $("#name").focus({ preventScroll: true }), 700);
    toast("Party request started. Add your details!");
  });

  $("#newReq").addEventListener("click", () => {
    form.reset(); success.hidden = true; form.hidden = false;
  });
});
