/* Shop page: category listing and quote (inquiry) form */
function shop(cid, sort) {
  const c = D.categories.find(x => x.id === cid);
  let prods = D.products.filter(p => !cid || p.cat === cid);
  if (sort === "price-asc") prods = [...prods].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") prods = [...prods].sort((a, b) => b.price - a.price);
  if (sort === "name") prods = [...prods].sort((a, b) => a.name.localeCompare(b.name));
  const first = prods[0] ? prods[0].id : 0;
  const top = c
    ? banner(c.img || bannerImg("shop"), c.name, c.desc, `<a class="btn" href="shop.html?p=${first}">Get a Quote</a>`)
    : banner(bannerImg("shop"), "Shop", "Browse every category and request a quote for your packaging.");
  const sorts = [["", "Default"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Name A–Z"]];
  return top + `
  <div class="toolbar card">
    <label>Category<select onchange="go(this.value)">
      <option value="${shopUrl("", sort)}" ${!cid ? "selected" : ""}>All categories</option>
      ${D.categories.map(x => `<option value="${shopUrl(x.id, sort)}" ${cid === x.id ? "selected" : ""}>${E(x.name)}</option>`).join("")}
    </select></label>
    <label>Sort by<select onchange="go(this.value)">
      ${sorts.map(([v, l]) => `<option value="${shopUrl(cid, v)}" ${(sort || "") === v ? "selected" : ""}>${l}</option>`).join("")}
    </select></label>
    <p class="muted count">${prods.length} product(s)</p>
  </div>
  <div class="grid">${prods.map(p => `
    <div class="pcard">
      <div class="pimg">${imgOrIcon(p.img, p.icon)}</div>
      <div class="pbody">
        <span class="pill">${E(catName(p.cat))}</span>
        <h3>${E(p.name)}</h3>
        <p class="muted">${E(p.desc || "")}</p>
        <div class="pmeta"><span class="price">PKR ${p.price} / pc</span><span class="muted">Min ${p.min} pcs</span></div>
        <a class="btn full" href="shop.html?p=${p.id}">Get a Quote</a>
      </div>
    </div>`).join("") || `<p class="muted">No products found.</p>`}</div>`;
}

function inquiry(pid) {
  if (!me()) return banner(bannerImg("shop"), "Get a Quote", "Please log in first to request a quote.") + `
    <div class="card form"><p>You need an account to request a quote.</p>
    <div class="row"><a class="btn" href="login.html">Login</a><a class="btn alt" href="signup.html">Sign Up</a></div></div>`;
  const sel = Number(pid) || (D.products[0] || {}).id;
  return banner(bannerImg("shop"), "Free Instant Quote", "Fill in the details and we will send pricing within 24 hours.") + `
  <form class="card form wide" onsubmit="submitQuote(event);return false">
    <h3>Product</h3>
    <div class="g2">
      <label>Product<select name="pid">${D.products.map(x => `<option value="${x.id}" ${x.id === sel ? "selected" : ""}>${E(x.name)}</option>`).join("")}</select></label>
      <label>Stock<select name="stock"><option>Art Card 300gsm</option><option>Kraft Paper</option><option>Glossy Paper</option><option>Corrugated</option></select></label>
    </div>
    <h3>Box size</h3>
    <div class="g3">
      <label>Length<input type="number" name="l" value="10" min="1" step="any"></label>
      <label>Width<input type="number" name="w" value="10" min="1" step="any"></label>
      <label>Height<input type="number" name="h" value="5" min="1" step="any"></label>
    </div>
    <div class="g2">
      <label>Unit<select name="u"><option>cm</option><option>inch</option><option>mm</option></select></label>
      <label>Product type<select name="type"><option>Standard</option><option>Custom shape</option><option>Die cut</option></select></label>
    </div>
    <h3>Printing</h3>
    <div class="g2">
      <label>Printing colours<select name="colors"><option value="1">1 colour</option><option value="2">2 colours</option><option value="3">3 colours</option><option value="4" selected>4 colours</option></select></label>
      <label class="chk"><input type="checkbox" name="inside"> Print the inside too (adds to cost)</label>
    </div>
    <label>Lamination<select name="lam"><option>None</option><option>Matte</option><option>Gloss</option><option>Soft-touch</option><option>Varnish</option><option>Other</option></select></label>
    <h3>Add-ons</h3>
    <div class="g2">${["Foil stamping / metallic", "Emboss / deboss", "Spot UV / spot gloss", "Window cutouts", "Inserts"]
      .map(a => `<label class="chk"><input type="checkbox" name="addons" value="${a}"> ${a}</label>`).join("")}</div>
    <h3>Quantity (price breaks)</h3>
    <div class="g3">
      <label>Quantity 1<input type="number" name="q" value="100"></label>
      <label>Quantity 2<input type="number" name="q" value="500"></label>
      <label>Quantity 3<input type="number" name="q" value="1000"></label>
    </div>
    <h3>Turnaround</h3>
    <div class="g2">${Object.entries(TURN).map(([k, v], i) => `<label class="chk"><input type="radio" name="turn" value="${k}" ${i === 2 ? "checked" : ""}> <b>${v[0]}</b> — ${v[1]}</label>`).join("")}</div>
    <h3>Design</h3>
    <label>Upload your design (optional)<input type="file" name="design" accept="image/*,.pdf"></label>
    <label>Notes<textarea name="notes" rows="3" placeholder="Logo, text or any special instructions..."></textarea></label>
    <button class="btn full">Get Quote</button>
  </form>`;
}

function submitQuote(e) {
  e.preventDefault();
  const m = me(); if (!m) return;
  const f = new FormData(e.target);
  const p = D.products.find(x => String(x.id) === String(f.get("pid")));
  const o = { l: +f.get("l"), w: +f.get("w"), h: +f.get("h"), u: f.get("u"), c: +f.get("colors"), inside: !!f.get("inside"), lam: f.get("lam"), addons: f.getAll("addons"), t: f.get("turn") };
  const qs = f.getAll("q").map(Number).filter(Boolean);
  const prices = qs.map(q => est(p, o, q));
  const design = f.get("design");
  L.orders.unshift({
    id: "ZP" + Date.now().toString().slice(-6), uid: m.id, pname: p ? p.name : "-",
    type: f.get("type"), size: `${o.l}×${o.w}×${o.h} ${o.u}`, turn: o.t,
    notes: f.get("notes"), design: design && design.name ? design.name : "",
    qs, prices, total: prices[0] || 0, st: 0, date: new Date().toLocaleDateString()
  });
  toast("Quote request sent!");
  persist();
  go("account.html#orders");
}

window.PAGE = () => {
  const q = new URLSearchParams(location.search);
  return q.get("p") !== null ? inquiry(q.get("p")) : shop(q.get("cat"), q.get("sort"));
};
render();
