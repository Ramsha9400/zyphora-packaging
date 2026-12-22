/* Customer account: overview, orders and tracking, reviews, chat */
let panelTab = "overview";
function reviewsTab(m) {
  const mine = L.reviews.filter(r => r.uid === m.id);
  const badgeCls = s => s === "approved" ? "ok" : s === "rejected" ? "low" : "";
  return `<div class="card form wide"><h3>Write a review</h3>
    <form onsubmit="submitReview(event);return false">
      <label>Rating<select name="rating">
        <option value="5">★★★★★ (5)</option><option value="4">★★★★ (4)</option><option value="3">★★★ (3)</option><option value="2">★★ (2)</option><option value="1">★ (1)</option>
      </select></label>
      <label>Your review<textarea name="text" rows="3" required placeholder="Tell us about your experience..."></textarea></label>
      <button class="btn">Submit review</button>
    </form>
    <p class="muted">Your review is published on the site after the admin approves it.</p></div>
    ${mine.map(r => `<div class="card ord">
      <div class="row between">${stars(r.rating)}<span class="badge ${badgeCls(r.status)}">${E(r.status)}</span></div>
      <p>${E(r.text)}</p><p class="muted">${E(r.date)}</p>
      ${r.status === "rejected" ? `<p class="reason">Rejected: ${E(r.reason)}</p>` : ""}
      ${r.status === "pending" ? `<p class="muted">Waiting for admin approval.</p>` : ""}
    </div>`).join("") || `<p class="muted">You have not written any reviews yet.</p>`}`;
}
function submitReview(e) {
  const m = me(); if (!m) return;
  const f = new FormData(e.target);
  L.reviews.unshift({ id: "R" + Date.now(), uid: m.id, name: m.name, rating: +f.get("rating"), text: f.get("text").trim(), status: "pending", reason: "", date: new Date().toLocaleDateString() });
  toast("Review sent for approval");
  persist();
}
function panel() {
  const m = me(); if (!m) return "";
  const my = L.orders.filter(o => o.uid === m.id);
  const tabs = [["overview", "🏠 Overview"], ["orders", "📦 Orders & Tracking"], ["reviews", "⭐ My Reviews"], ["chat", "💬 Chat"], ["account", "👤 Account"]];
  let body;
  if (panelTab === "orders") body = ordersView(my);
  else if (panelTab === "reviews") body = reviewsTab(m);
  else if (panelTab === "chat") body = chatView(m);
  else if (panelTab === "account") body = `<div class="card form"><h3>${E(m.name)}</h3><p>${E(m.email)}</p><p>${E(m.phone)}</p><button class="btn dark" onclick="logout()">Logout</button></div>`;
  else body = `<h2>Welcome, ${E(m.name)}!</h2>
    <div class="stats">${stat("Total orders", my.length)}${stat("In progress", my.filter(o => o.st >= 1 && o.st <= 5).length)}${stat("Delivered", my.filter(o => o.st === 6).length)}</div>
    <div class="row"><a class="btn" href="shop.html">New Quote</a><a class="btn alt" href="contact.html">Contact Us</a></div>`;
  return banner(bannerImg("account"), "My Account", "Track your orders, reviews and chat with our team") + `
    <div class="chips">${tabs.map(([k, l]) => `<a href="account.html#${k}" class="${k === panelTab ? "on" : ""}">${l}</a>`).join("")}</div>${body}`;
}
window.PAGE = () => {
  if (!me()) { go("login.html"); return ""; }
  panelTab = location.hash.slice(1) || "overview";
  return panel();
};
window.addEventListener("hashchange", render);
render();
