/* Home page */
function home() {
  const h = D.hero;
  return `
  <section class="hero">
    <div>
      <span class="tag">Custom Packaging</span>
      <h1>${E(h.title)}</h1>
      <p>${E(h.text)}</p>
      <div class="row"><a class="btn" href="shop.html">Shop Now</a><a class="btn alt" href="contact.html">Contact Us</a></div>
    </div>
    <div class="hero-img">${h.img ? `<img src="${E(h.img)}" alt="${E(h.title)}">` : `<div class="ph">📦</div>`}</div>
  </section>
  <div class="icons">${D.perks.map(p => `<div class="ic"><span>${p[0]}</span>${E(p[1])}</div>`).join("")}</div>
  <div class="sec"><h2>Popular Categories</h2><p>Boxes, cups, bags, stickers and more</p></div>
  <div class="grid">${D.categories.map(catTile).join("")}</div>
  <div class="sec"><h2>What Our Customers Say</h2><p>Live reviews from our customers</p></div>
  <div class="grid">${D.reviews.slice(0, 3).map(reviewCard).join("") || `<p class="muted">Reviews will appear here once approved.</p>`}</div>
  <div class="center"><a class="btn alt" href="reviews.html">See all reviews</a></div>`;
}
window.PAGE = home;
render();
