/* Contact page */
function contact() {
  return banner(bannerImg("contact"), "Contact Us", "Questions or a custom order? Send us a message.") + `
  <div class="g2">
    <div class="card"><h3>${E(D.brand)} Office</h3>
      <p>📍 ${E(D.address)}</p><p>📞 ${E(D.phone)}</p><p>✉️ ${E(D.email)}</p><p>🕒 ${E(D.hours)}</p></div>
    <form class="card" onsubmit="sendContact(event);return false">
      <label>Name<input name="name" required></label>
      <label>Email<input name="email" type="email" required></label>
      <label>Message<textarea name="msg" rows="4" required></textarea></label>
      <button class="btn full">Send Message</button>
    </form>
  </div>`;
}
function sendContact(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  L.contacts.unshift({ name: f.get("name"), email: f.get("email"), msg: f.get("msg"), date: new Date().toLocaleString() });
  e.target.reset();
  toast("Message sent!");
  persist();
}
window.PAGE = contact;
render();
