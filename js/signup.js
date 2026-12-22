/* Sign up page */
function signup() {
  return banner(bannerImg("auth"), "Create Account", "Sign up to request quotes and track your orders.") + `
  <div class="card form auth">
    <form onsubmit="doSignup(event);return false">
      <label>Full name<input name="name" required></label>
      <label>Phone<input name="phone" required></label>
      <label>Email<input name="email" type="email" required></label>
      ${pwField("pass", "Password", "", true)}
      <button class="btn full">Sign Up</button>
    </form>
    <p class="muted">Already have an account? <a href="login.html"><b>Login</b></a></p>
  </div>`;
}
function doSignup(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  if (L.users.some(u => u.email === f.get("email"))) { toast("This email is already registered"); return; }
  const u = { id: "u" + Date.now(), name: f.get("name"), phone: f.get("phone"), email: f.get("email"), pass: f.get("pass") };
  L.users.push(u);
  setUserSession(u.id);
  toast("Account created!");
  persist();
  go("shop.html");
}
window.PAGE = signup;
render();
