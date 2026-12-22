/* Zyphora common: storage, helpers, header, footer, render */
const K_DRAFT = "zyphora_draft", K_LOCAL = "zyphora_local";
const BASE = JSON.parse(JSON.stringify(window.SITE_DATA));
function jload(k, fallback) { try { const v = JSON.parse(localStorage.getItem(k)); if (v) return v; } catch (e) {} return fallback; }
let D = jload(K_DRAFT, JSON.parse(JSON.stringify(BASE)));
if (!D.reviews) D.reviews = BASE.reviews || [];
if (!D.banners) D.banners = {};
let L = jload(K_LOCAL, { session: null, users: [], orders: [], messages: [], contacts: [], reviews: [] });
if (!L.reviews) L.reviews = [];
const LABELS = ["Quote requested", "Received", "Design approved", "Printing", "Quality check", "Shipped", "Delivered"];
const TURN = {
  urgent: ["Urgent", "5–8 business days", 0.3],
  express: ["Express", "10–15 business days", 0.15],
  standard: ["Standard", "20–30 business days", 0],
  economy: ["Economy", "40–60 business days", -0.1]
};
const $ = s => document.querySelector(s);
const E = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2200); }
function persist() {
  try { localStorage.setItem(K_LOCAL, JSON.stringify(L)); } catch (e) { toast("Browser storage is full. Use smaller images or publish the site."); }
  try { localStorage.setItem(K_DRAFT, JSON.stringify(D)); } catch (e) { toast("Browser storage is full. Use smaller images or publish the site."); }
  render();
}
function go(h) { location.href = h; }
const K_SESS = "zyphora_sessions", K_SEEN = "zyphora_seen";
let SESS = jload(K_SESS, { user: null, admin: false, exp: 0 });
if (!SESS.exp || Date.now() > SESS.exp) SESS = { user: null, admin: false, exp: 0 };
let SEEN = jload(K_SEEN, { orders: 0, chats: 0, contacts: 0, reviews: 0 });
function saveSess() { SESS.exp = Date.now() + 30 * 864e5; try { localStorage.setItem(K_SESS, JSON.stringify(SESS)); } catch (e) {} }
function setUserSession(id) { SESS.user = id; saveSess(); }
function setAdminSession() { SESS.admin = true; saveSess(); }
function logout() { SESS.user = null; saveSess(); go("index.html"); }
function adminLogout() { SESS.admin = false; saveSess(); go("index.html"); }
function me() { return SESS.user ? (L.users.find(u => u.id === SESS.user) || null) : null; }
/* Notifications: new orders, customer chat messages, contact messages and reviews */
function counts() { return { orders: L.orders.length, chats: L.messages.filter(m => m.from === "user").length, contacts: L.contacts.length, reviews: L.reviews.length }; }
function unread() { const c = counts(), o = {}; for (const k in c) o[k] = Math.max(0, c[k] - (SEEN[k] || 0)); return o; }
function markSeen(key) { SEEN[key] = counts()[key]; try { localStorage.setItem(K_SEEN, JSON.stringify(SEEN)); } catch (e) {} }
function isAdmin() { return !!SESS.admin; }
function catName(id) { return (D.categories.find(c => c.id === id) || { name: "-" }).name; }
function lowStock() { return D.products.filter(p => p.stock <= (D.lowLimit || 10)); }
function stat(l, v) { return `<div class="card stat"><strong>${v}</strong><span>${l}</span></div>`; }
function imgOrIcon(img, icon) {
  return img ? `<img src="${E(img)}" alt="" onerror="this.outerHTML='<span>${E(icon)}</span>'">` : `<span>${E(icon)}</span>`;
}
function bannerImg(key) { return (D.banners && D.banners[key]) || ""; }
function banner(img, title, text, extra) {
  return `<section class="banner" style="${img ? `background-image:url('${E(img)}')` : ""}">
    <div class="ov"><h1>${E(title)}</h1><p>${E(text)}</p>${extra || ""}</div></section>`;
}
/* Resizes an uploaded image and returns it as a data URL */
function readImage(file, maxW = 900) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve("");
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, maxW / im.width);
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.82));
      };
      im.onerror = reject;
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

function est(p, o, q) {
  const cm = v => o.u === "inch" ? v * 2.54 : o.u === "mm" ? v / 10 : v;
  const vol = cm(o.l) * cm(o.w) * cm(o.h);
  const size = 1 + Math.min(vol / 5000, 2);
  const colorM = 1 + 0.1 * (o.c - 1);
  const lamM = o.lam === "None" ? 1 : 1.08;
  const addM = 1 + 0.1 * o.addons.length;
  const turnM = 1 + TURN[o.t][2];
  const insideM = o.inside ? 1.1 : 1;
  return Math.round((p ? p.price : 0) * q * size * colorM * lamM * addM * turnM * insideM);
}

function catTile(c) {
  return `<a class="tile" href="shop.html?cat=${E(c.id)}"><div class="thumb">${imgOrIcon(c.img, c.icon)}</div>
    <div class="body"><h3>${E(c.name)}</h3><p class="muted">${E(c.desc)}</p></div></a>`;
}
function postTile(p) {
  return `<a class="tile" href="blog.html?id=${E(p.id)}"><div class="thumb">${imgOrIcon(p.img, "📝")}</div>
    <div class="body"><h3>${E(p.title)}</h3><p class="muted">${E(p.date)}</p></div></a>`;
}

function header() {
  const cur = location.pathname.split("/").pop() || "index.html";
  const m = me();
  const links = [["index.html", "Home"], ["shop.html", "Shop"], ["reviews.html", "Reviews"], ["blog.html", "Blog"], ["contact.html", "Contact"]];
  return `<div class="nav">
    <a class="logo" href="index.html">${E(D.brand)}</a>
    <nav class="menu">${links.map(([h, l]) => `<a href="${h}" class="${cur === h ? "on" : ""}">${l}</a>`).join("")}</nav>
    <div class="rt">
      <a class="btn sm" href="${m ? "shop.html" : "login.html"}">Order</a>
      ${m ? `<a href="account.html">My Account</a>` : `<a href="login.html">Login</a>`}
    </div></div>`;
}
function footer() {
  return `<div class="fgrid">
    <div><h3>${E(D.brand)}</h3><p class="muted">${E(D.tagline)}</p></div>
    <div><h4>Quick Links</h4><a href="shop.html">Shop</a><a href="reviews.html">Reviews</a><a href="blog.html">Blog</a><a href="contact.html">Contact</a></div>
    <div><h4>Contact</h4><p>📞 ${E(D.phone)}</p><p>✉️ ${E(D.email)}</p><p>🕒 ${E(D.hours)}</p></div>
  </div>
  <p class="copy">© 2026 ${E(D.brand)}. All rights reserved.</p>`;
}

function ordersView(my) {
  if (!my.length) return `<p class="muted">No orders yet. <a href="shop.html"><b>Browse the shop</b></a> to request a quote.</p>`;
  return my.map(o => `
    <div class="card ord">
      <div class="row between"><b>#${E(o.id)}</b><span class="badge">${LABELS[o.st]}</span></div>
      <p>${E(o.pname)} · ${E(o.size)} · ${E(o.type)}</p>
      <p class="muted">${E(o.date)} · Turnaround: ${TURN[o.turn][0]} (${TURN[o.turn][1]})</p>
      <div class="prices">${o.qs.map((q, i) => `<span>${q} pcs: PKR ${o.prices[i].toLocaleString()}</span>`).join("")}</div>
      <div class="track"><div style="width:${o.st / 6 * 100}%"></div></div>
      <div class="steps">${LABELS.map((l, i) => `<span class="${i <= o.st ? "done" : ""}">${l}</span>`).join("")}</div>
    </div>`).join("");
}
function chatView(m) {
  const msgs = L.messages.filter(x => x.uid === m.id);
  return `<div class="card"><div class="chatbox">${msgs.map(x => `<div class="msg m-${x.from}">${E(x.t)}</div>`).join("") || `<p class="muted">Write your question here. Our team will reply.</p>`}</div>
    <form class="row" onsubmit="sendMsg(event,'${m.id}','user');return false"><input name="t" placeholder="Type a message..." required style="flex:1"><button class="btn sm">Send</button></form></div>`;
}
function sendMsg(e, uid, from) {
  e.preventDefault();
  const t = new FormData(e.target).get("t").trim();
  if (!t) return;
  L.messages.push({ uid, from, t, time: Date.now() });
  persist();
}
function ordersTable(list) {
  if (!list.length) return `<p class="muted">No orders yet.</p>`;
  return `<div class="card tbl"><table>
    <tr><th>ID</th><th>Customer</th><th>Product</th><th>Size</th><th>Qty</th><th>Total</th><th>Status</th></tr>
    ${list.map(o => {
      const u = L.users.find(x => x.id === o.uid);
      return `<tr>
        <td>#${E(o.id)}</td>
        <td>${E(u ? u.name : "-")}<br><small class="muted">${E(u ? u.phone : "")}</small></td>
        <td>${E(o.pname)}</td><td>${E(o.size)}</td><td>${o.qs[0] || ""}</td>
        <td>PKR ${(o.total || 0).toLocaleString()}</td>
        <td><select onchange="setStage('${E(o.id)}',this.value)">${LABELS.map((l, i) => `<option value="${i}" ${i === o.st ? "selected" : ""}>${l}</option>`).join("")}</select></td>
      </tr>`;
    }).join("")}
  </table></div>`;
}

function render() {
  if (!window.PAGE) return;
  document.title = D.brand;
  $("#hdr").innerHTML = header();
  $("#ftr").innerHTML = footer();
  $("#app").innerHTML = window.PAGE();
}

/* Password field with Show / Hide button */
function pwField(name, label, value, req) {
  return `<label>${label}<div class="pw"><input type="password" name="${name}" value="${E(value || "")}" ${req ? "required" : ""}><button type="button" class="pw-btn" onclick="togglePw(this)">Show</button></div></label>`;
}
function togglePw(btn) {
  const inp = btn.parentElement.querySelector("input");
  const show = inp.type === "password";
  inp.type = show ? "text" : "password";
  btn.textContent = show ? "Hide" : "Show";
}

function stars(n) { n = Math.max(0, Math.min(5, +n || 0)); return `<span class="stars" aria-label="${n} out of 5">${"★".repeat(n)}${"☆".repeat(5 - n)}</span>`; }
function reviewCard(r) { return `<div class="card rv">${stars(r.rating)}<p>${E(r.text)}</p><b>${E(r.name)}</b> <span class="muted">${E(r.date)}</span></div>`; }
function shopUrl(cat, sort) {
  const p = [];
  if (cat) p.push("cat=" + encodeURIComponent(cat));
  if (sort) p.push("sort=" + encodeURIComponent(sort));
  return "shop.html" + (p.length ? "?" + p.join("&") : "");
}
