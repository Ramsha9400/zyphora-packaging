/* Admin panel: dashboard, inventory, categories, products, blog, orders, chats, settings */
let adminTab = "dash", chatUid = null, editing = null;
const ATABS = [["dash", "📊 Dashboard"], ["inv", "📦 Inventory"], ["cats", "🗂️ Categories"], ["prods", "🛍️ Products"], ["blog", "📝 Blog"], ["reviews", "⭐ Reviews"], ["orders", "🧾 Orders"], ["chats", "💬 Chats"], ["set", "⚙️ Settings"]];

function adminLogin() {
  return `<div class="card form"><h2>Admin Login</h2>
    <form onsubmit="doAdminLogin(event);return false">
      <label>Email<input name="email" type="email" required></label>
      ${pwField("pass", "Password", "", true)}
      <button class="btn full">Login</button>
    </form></div>`;
}
function doAdminLogin(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  if (f.get("email") === D.admin.email && f.get("pass") === D.admin.pass) {
    setAdminSession(); go("admin.html");
  } else toast("Wrong admin email or password");
}
function adminRoute() {
  const p = location.hash.slice(1).split("/");
  const tab = p[0] || "dash";
  if (tab !== adminTab) editing = null;
  adminTab = tab;
  chatUid = tab === "chats" ? (p[1] || null) : null;
}
function admin() {
  if (!isAdmin()) return adminLogin();
  const views = { dash: aDash, inv: aInv, cats: aCats, prods: aProds, blog: aBlog, reviews: aReviews, orders: aOrders, chats: aChats, set: aSet };
  const u = unread();
  const nb = { orders: u.orders, chats: u.chats + u.contacts, reviews: u.reviews };
  const badge = k => `<span class="nbadge" id="nb-${k}" style="display:${nb[k] ? "inline-block" : "none"}">${nb[k] || ""}</span>`;
  const links = ATABS.map(([k, l]) => `<a href="#${k}" class="${k === adminTab ? "on" : ""}">${l} ${badge(k)}</a>`).join("");
  const total = u.orders + u.chats + u.contacts + u.reviews;
  const alert = total ? `<div class="alert">🔴 ${u.orders} new order(s) · ${u.chats + u.contacts} new message(s) · ${u.reviews} new review(s)</div>` : "";
  return `<div class="admin">
    <aside class="side">
      ${links}
      <a href="#" class="pub" onclick="downloadData();return false;">⬇️ Publish Website</a>
      <a href="index.html" class="out" onclick="adminLogout()">🚪 Logout</a>
    </aside>
    <section class="acontent">${alert}${(views[adminTab] || aDash)()}</section>
  </div>`;
}

/* helpers used by forms */
function startEdit(type, id) { editing = { type, id: String(id) }; render(); window.scrollTo(0, 0); }
function cancelEdit() { editing = null; render(); }
function imgField(current) {
  return `<label>Image <span class="muted">(optional, resized automatically)</span><input type="file" name="image" accept="image/*"></label>
    ${current ? `<img class="preview" src="${E(current)}" alt="">` : ""}`;
}
function thumb(img, icon) { return img ? `<img class="mini" src="${E(img)}" alt="">` : `<span class="mini-ic">${E(icon)}</span>`; }
function actions(type, id, delFn) {
  return `<button class="btn sm" onclick="startEdit('${type}','${E(id)}')">Edit</button>
    <button class="btn sm danger" onclick="${delFn}('${E(id)}')">Delete</button>`;
}

/* ---------- Dashboard ---------- */
function aDash() {
  const low = lowStock();
  const rev = L.orders.reduce((s, o) => s + (o.st > 0 ? o.total : 0), 0);
  return `<h2>Dashboard <span class="live">● Live</span></h2>
  <div class="stats">${stat("Products", D.products.length)}${stat("Categories", D.categories.length)}${stat("Blog posts", D.posts.length)}${stat("Orders", L.orders.length)}${stat("Pending quotes", L.orders.filter(o => o.st === 0).length)}${stat("Revenue (PKR)", rev.toLocaleString())}${stat("Customers", L.users.length)}${stat("Low stock", low.length)}</div>
  ${low.length ? `<div class="warn">⚠️ Low stock: ${low.map(p => E(p.name)).join(", ")}</div>` : ""}
  <h3>Recent orders</h3>${ordersTable(L.orders.slice(0, 5))}`;
}

/* ---------- Inventory ---------- */
function aInv() {
  const Lm = D.lowLimit || 10;
  return `<h2>Inventory</h2><p class="muted">A warning shows when stock is ${Lm} or less.</p>
  <div class="card tbl"><table>
    <tr><th>Product</th><th>Category</th><th>Stock</th><th>Status</th><th>Update</th></tr>
    ${D.products.map(p => `<tr>
      <td>${E(p.icon)} ${E(p.name)}</td><td>${E(catName(p.cat))}</td><td>${p.stock}</td>
      <td>${p.stock <= Lm ? `<span class="badge low">Low stock</span>` : `<span class="badge">OK</span>`}</td>
      <td><form class="inline" onsubmit="setStock(event,'${E(p.id)}');return false"><input type="number" name="s" value="${p.stock}" min="0"><button class="btn sm">Save</button></form></td>
    </tr>`).join("")}
  </table></div>`;
}
function setStock(e, id) {
  const p = D.products.find(x => String(x.id) === String(id));
  p.stock = +new FormData(e.target).get("s");
  toast("Stock updated");
  persist();
}

/* ---------- Categories (add, edit, delete, image) ---------- */
function aCats() {
  const c = editing && editing.type === "cat" ? D.categories.find(x => String(x.id) === editing.id) : null;
  return `<h2>Categories</h2>
  <div class="card form wide">
    <h3>${c ? "Edit category" : "Add a new category"}</h3>
    <form onsubmit="saveCat(event);return false">
      <div class="g2">
        <label>Name<input name="name" value="${E(c ? c.name : "")}" required></label>
        <label>Icon (emoji)<input name="icon" value="${E(c ? c.icon : "📦")}"></label>
      </div>
      <label>Description<input name="desc" value="${E(c ? c.desc : "")}"></label>
      ${imgField(c ? c.img : "")}
      <div class="row">
        <button class="btn">${c ? "Save changes" : "Add category"}</button>
        ${c ? `<button type="button" class="btn alt" onclick="cancelEdit()">Cancel</button>` : ""}
      </div>
    </form>
  </div>
  <div class="card tbl"><table>
    <tr><th>Image</th><th>Name</th><th>Description</th><th>Actions</th></tr>
    ${D.categories.map(x => `<tr><td>${thumb(x.img, x.icon)}</td><td>${E(x.name)}</td><td>${E(x.desc)}</td>
      <td class="acts">${actions("cat", x.id, "delCat")}</td></tr>`).join("")}
  </table></div>`;
}
async function saveCat(e) {
  const f = new FormData(e.target);
  const file = f.get("image");
  const img = file && file.size ? await readImage(file) : null;
  const c = editing && editing.type === "cat" ? D.categories.find(x => String(x.id) === editing.id) : null;
  const data = { name: f.get("name"), icon: f.get("icon") || "📦", desc: f.get("desc") || "" };
  if (c) { Object.assign(c, data); if (img) c.img = img; }
  else D.categories.push({ id: "c" + Date.now(), ...data, img: img || "" });
  editing = null;
  toast(c ? "Category updated" : "Category added");
  persist();
}
function delCat(id) {
  if (!confirm("Delete this category and its products?")) return;
  D.categories = D.categories.filter(c => String(c.id) !== String(id));
  D.products = D.products.filter(p => String(p.cat) !== String(id));
  toast("Category deleted");
  persist();
}

/* ---------- Products (add, edit, delete, image) ---------- */
function aProds() {
  const p = editing && editing.type === "prod" ? D.products.find(x => String(x.id) === editing.id) : null;
  return `<h2>Products</h2>
  <div class="card form wide">
    <h3>${p ? "Edit product" : "Add a new product"}</h3>
    <form onsubmit="saveProd(event);return false">
      <div class="g2">
        <label>Name<input name="name" value="${E(p ? p.name : "")}" required></label>
        <label>Category<select name="cat">${D.categories.map(c => `<option value="${E(c.id)}" ${p && p.cat === c.id ? "selected" : ""}>${E(c.name)}</option>`).join("")}</select></label>
      </div>
      <div class="g3">
        <label>Price (PKR per piece)<input type="number" name="price" value="${p ? p.price : 100}" min="0"></label>
        <label>Stock<input type="number" name="stock" value="${p ? p.stock : 100}" min="0"></label>
        <label>Minimum quantity<input type="number" name="min" value="${p ? p.min : 50}" min="1"></label>
      </div>
      <div class="g2">
        <label>Icon (emoji)<input name="icon" value="${E(p ? p.icon : "📦")}"></label>
        <div></div>
      </div>
      ${imgField(p ? p.img : "")}
      <div class="row">
        <button class="btn">${p ? "Save changes" : "Add product"}</button>
        ${p ? `<button type="button" class="btn alt" onclick="cancelEdit()">Cancel</button>` : ""}
      </div>
    </form>
  </div>
  <div class="card tbl"><table>
    <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
    ${D.products.map(x => `<tr><td>${thumb(x.img, x.icon)}</td><td>${E(x.name)}</td><td>${E(catName(x.cat))}</td>
      <td>PKR ${x.price}</td><td>${x.stock}</td><td class="acts">${actions("prod", x.id, "delProd")}</td></tr>`).join("")}
  </table></div>`;
}
async function saveProd(e) {
  const f = new FormData(e.target);
  const file = f.get("image");
  const img = file && file.size ? await readImage(file) : null;
  const p = editing && editing.type === "prod" ? D.products.find(x => String(x.id) === editing.id) : null;
  const data = { name: f.get("name"), cat: f.get("cat"), price: +f.get("price") || 0, stock: +f.get("stock") || 0, min: +f.get("min") || 1, icon: f.get("icon") || "📦" };
  if (p) { Object.assign(p, data); if (img) p.img = img; }
  else D.products.push({ id: Date.now(), ...data, img: img || "" });
  editing = null;
  toast(p ? "Product updated" : "Product added");
  persist();
}
function delProd(id) {
  if (!confirm("Delete this product?")) return;
  D.products = D.products.filter(p => String(p.id) !== String(id));
  toast("Product deleted");
  persist();
}

/* ---------- Blog (add, edit, delete, image) ---------- */
function aBlog() {
  const p = editing && editing.type === "post" ? D.posts.find(x => String(x.id) === editing.id) : null;
  return `<h2>Blog</h2>
  <div class="card form wide">
    <h3>${p ? "Edit post" : "Write a new post"}</h3>
    <form onsubmit="savePost(event);return false">
      <label>Title<input name="title" value="${E(p ? p.title : "")}" required></label>
      <label>Text<textarea name="text" rows="5" required>${E(p ? p.text : "")}</textarea></label>
      <label>Date<input type="date" name="date" value="${E(p ? p.date : new Date().toISOString().slice(0, 10))}"></label>
      ${imgField(p ? p.img : "")}
      <div class="row">
        <button class="btn">${p ? "Save changes" : "Publish post"}</button>
        ${p ? `<button type="button" class="btn alt" onclick="cancelEdit()">Cancel</button>` : ""}
      </div>
    </form>
  </div>
  <div class="card tbl"><table>
    <tr><th>Image</th><th>Title</th><th>Date</th><th>Actions</th></tr>
    ${D.posts.map(x => `<tr><td>${thumb(x.img, "📝")}</td><td>${E(x.title)}</td><td>${E(x.date)}</td>
      <td class="acts">${actions("post", x.id, "delPost")}</td></tr>`).join("")}
  </table></div>`;
}
async function savePost(e) {
  const f = new FormData(e.target);
  const file = f.get("image");
  const img = file && file.size ? await readImage(file) : null;
  const p = editing && editing.type === "post" ? D.posts.find(x => String(x.id) === editing.id) : null;
  const data = { title: f.get("title"), text: f.get("text"), date: f.get("date") };
  if (p) { Object.assign(p, data); if (img) p.img = img; }
  else D.posts.unshift({ id: Date.now(), ...data, img: img || "" });
  editing = null;
  toast(p ? "Post updated" : "Post published");
  persist();
}
function delPost(id) {
  if (!confirm("Delete this post?")) return;
  D.posts = D.posts.filter(p => String(p.id) !== String(id));
  toast("Post deleted");
  persist();
}

/* ---------- Orders ---------- */
function aOrders() { return `<h2>Orders</h2>` + ordersTable(L.orders); }
function setStage(id, v) {
  const o = L.orders.find(x => x.id === id);
  if (o) { o.st = +v; toast("Status updated"); persist(); }
}

/* ---------- Chats ---------- */
function aChats() {
  const uids = [...new Set(L.messages.map(m => m.uid))];
  const thread = L.messages.filter(m => m.uid === chatUid);
  return `<h2>Customer Chats</h2>
  <div class="chatwrap">
    <div class="card cl">${uids.length ? uids.map(u => {
      const x = L.users.find(y => y.id === u);
      return `<a href="#chats/${u}" class="${u === chatUid ? "on" : ""}">${E(x ? x.name : "Customer")}</a>`;
    }).join("") : `<p class="muted">No chats yet.</p>`}</div>
    <div class="card">${chatUid ? `<div class="chatbox">${thread.map(x => `<div class="msg m-${x.from}">${E(x.t)}</div>`).join("")}</div>
      <form class="row" onsubmit="sendMsg(event,'${chatUid}','admin');return false"><input name="t" placeholder="Type a reply..." required style="flex:1"><button class="btn sm">Send</button></form>`
      : `<p class="muted">Select a customer to view the chat.</p>`}</div>
  </div>
  <h3 style="margin-top:24px">Contact messages</h3>
  ${L.contacts.map(c => `<div class="card" style="margin-bottom:10px"><b>${E(c.name)}</b> (${E(c.email)}) <span class="muted">${E(c.date)}</span><p>${E(c.msg)}</p></div>`).join("") || `<p class="muted">No messages yet.</p>`}`;
}

/* ---------- Settings: brand, hero, banners, admin login, publish ---------- */
function aSet() {
  const b = D.banners || {};
  const bRow = (k, label) => `<div class="brow">${b[k] ? `<img class="mini wide" src="${E(b[k])}" alt="">` : `<span class="muted">No image</span>`}
    <label>${label}<input type="file" name="${k}" accept="image/*"></label></div>`;
  return `<h2>Settings</h2>
  <form class="card form wide" onsubmit="saveSettings(event);return false">
    <h3>Brand and contact</h3>
    <div class="g2">
      <label>Brand name<input name="brand" value="${E(D.brand)}" required></label>
      <label>Tagline<input name="tagline" value="${E(D.tagline)}"></label>
    </div>
    <div class="g2">
      <label>Phone<input name="phone" value="${E(D.phone)}"></label>
      <label>Email<input name="email" value="${E(D.email)}"></label>
    </div>
    <label>Low stock limit<input type="number" name="low" value="${D.lowLimit || 10}" min="0"></label>
    <h3>Home page hero</h3>
    <label>Title<input name="htitle" value="${E(D.hero.title)}"></label>
    <label>Text<textarea name="htext" rows="3">${E(D.hero.text)}</textarea></label>
    <div class="brow">${D.hero.img ? `<img class="mini wide" src="${E(D.hero.img)}" alt="">` : ""}
      <label>Hero image<input type="file" name="hero" accept="image/*"></label></div>
    <h3>Page banners</h3>
    ${bRow("shop", "Shop banner")}
    ${bRow("blog", "Blog banner")}
    ${bRow("contact", "Contact banner")}
    ${bRow("reviews", "Reviews banner")}
    ${bRow("account", "My Account banner")}
    ${bRow("auth", "Login and Sign Up banner")}
    <h3>Admin login</h3>
    <div class="g2">
      <label>Admin email<input name="aemail" value="${E(D.admin.email)}"></label>
      ${pwField("apass", "Admin password", D.admin.pass, false)}
    </div>
    <button class="btn">Save settings</button>
  </form>
  <div class="card form wide">
    <h3>Publish</h3>
    <p class="muted">Click the button to download <b>data.js</b>. It includes all uploaded images. Replace <b>js/data.js</b> in your project and deploy the site again.</p>
    <button class="btn dark" onclick="downloadData()">⬇️ Publish Website (data.js)</button>
    <p class="muted" style="margin-top:12px"><a href="#" onclick="resetDraft();return false;">Reset local changes</a></p>
  </div>`;
}
async function saveSettings(e) {
  const f = new FormData(e.target);
  D.brand = f.get("brand") || D.brand;
  D.tagline = f.get("tagline") || "";
  D.phone = f.get("phone") || "";
  D.email = f.get("email") || "";
  D.hero.title = f.get("htitle") || D.hero.title;
  D.hero.text = f.get("htext") || "";
  D.lowLimit = +f.get("low") || 0;
  D.admin.email = f.get("aemail") || D.admin.email;
  D.admin.pass = f.get("apass") || D.admin.pass;
  const heroFile = f.get("hero");
  if (heroFile && heroFile.size) D.hero.img = await readImage(heroFile, 1400);
  D.banners = D.banners || {};
  for (const k of ["shop", "blog", "contact", "reviews", "account", "auth"]) {
    const file = f.get(k);
    if (file && file.size) D.banners[k] = await readImage(file, 1600);
  }
  toast("Settings saved");
  persist();
}
function downloadData() {
  const code = "/* Zyphora site content. Generated by the admin panel (Publish Website). */\nwindow.SITE_DATA = " + JSON.stringify(D, null, 2) + ";\n";
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
  a.download = "data.js";
  document.body.appendChild(a); a.click(); a.remove();
  toast("data.js downloaded. Replace js/data.js in your project.");
}
function resetDraft() {
  if (!confirm("Discard local changes and reload the original content?")) return;
  localStorage.removeItem(K_DRAFT);
  D = JSON.parse(JSON.stringify(BASE));
  toast("Local changes reset");
  persist();
}

/* ---------- Reviews (approve / reject) ---------- */
function aReviews() {
  const row = r => {
    const u = L.users.find(x => x.id === r.uid);
    const cls = r.status === "approved" ? "ok" : r.status === "rejected" ? "low" : "";
    return `<tr><td>${E(u ? u.name : r.name)}</td><td>${stars(r.rating)}</td><td>${E(r.text)}</td>
      <td><span class="badge ${cls}">${E(r.status)}</span>${r.reason ? `<br><small class="muted">${E(r.reason)}</small>` : ""}</td>
      <td class="acts">${r.status !== "approved" ? `<button class="btn sm" onclick="approveReview('${E(r.id)}')">Approve</button> ` : ""}${r.status !== "rejected" ? `<button class="btn sm danger" onclick="rejectReview('${E(r.id)}')">Reject</button>` : ""}</td></tr>`;
  };
  return `<h2>Reviews</h2>
  <p class="muted">Only approved reviews are shown on the home and reviews pages (after you Publish). Rejected reviews are shown to the customer with your reason.</p>
  <div class="card tbl"><table>
    <tr><th>Customer</th><th>Rating</th><th>Review</th><th>Status</th><th>Actions</th></tr>
    ${L.reviews.map(row).join("") || `<tr><td colspan="5" class="muted">No reviews yet.</td></tr>`}
  </table></div>`;
}
function approveReview(id) {
  const r = L.reviews.find(x => x.id === id); if (!r) return;
  r.status = "approved"; r.reason = "";
  if (!D.reviews.some(x => x.id === id)) D.reviews.unshift({ id: r.id, name: r.name, rating: r.rating, text: r.text, date: r.date });
  toast("Review approved. Publish the website to show it live.");
  persist();
}
function rejectReview(id) {
  const r = L.reviews.find(x => x.id === id); if (!r) return;
  const reason = prompt("Reason for rejection (the customer will see this):", r.reason || "");
  if (reason === null) return;
  r.status = "rejected"; r.reason = reason.trim() || "Not approved by admin";
  D.reviews = D.reviews.filter(x => x.id !== id);
  toast("Review rejected");
  persist();
}

/* ---------- Page glue ---------- */
window.PAGE = () => {
  adminRoute();
  if (isAdmin()) {
    if (adminTab === "orders") markSeen("orders");
    if (adminTab === "chats") { markSeen("chats"); markSeen("contacts"); }
    if (adminTab === "reviews") markSeen("reviews");
  }
  return admin();
};
window.addEventListener("hashchange", render);

/* Live check every 3 seconds: new order, message, contact or review shows a red badge and a notice */
let lastCounts = JSON.stringify(counts());
function updateBadges() {
  const u = unread();
  const nb = { orders: u.orders, chats: u.chats + u.contacts, reviews: u.reviews };
  for (const k in nb) {
    const el = document.getElementById("nb-" + k);
    if (el) { el.textContent = nb[k] || ""; el.style.display = nb[k] ? "inline-block" : "none"; }
  }
}
setInterval(() => {
  if (!isAdmin()) return;
  L = jload(K_LOCAL, L);
  if (!L.reviews) L.reviews = [];
  const now = JSON.stringify(counts());
  if (now === lastCounts) return;
  lastCounts = now;
  if (adminTab === "orders") markSeen("orders");
  if (adminTab === "chats") { markSeen("chats"); markSeen("contacts"); }
  if (adminTab === "reviews") markSeen("reviews");
  const u = unread();
  const n = u.orders + u.chats + u.contacts + u.reviews;
  if (n > 0) toast(`New: ${u.orders} order(s), ${u.chats + u.contacts} message(s), ${u.reviews} review(s)`);
  if (!editing && ["dash", "orders", "chats", "reviews"].includes(adminTab)) render();
  else updateBadges();
}, 3000);
render();
