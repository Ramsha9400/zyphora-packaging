/* Login page */
function login() {
  return banner(bannerImg("auth"), "Login", "Log in to track your orders and chat with us.") + `
  <div class="card form auth">
    <form onsubmit="doLogin(event);return false">
      <label>Email<input name="email" type="email" required></label>
      ${pwField("pass", "Password", "", true)}
      <button class="btn full">Login</button>
    </form>
    <p class="muted">No account yet? <a href="signup.html"><b>Sign up</b></a></p>
    <p class="muted"><a href="admin.html">Admin login</a></p>
  </div>`;
}
function doLogin(e) {
  e.preventDefault();
  const f = new FormData(e.target);
  const u = L.users.find(x => x.email === f.get("email") && x.pass === f.get("pass"));
  if (!u) { toast("Wrong email or password"); return; }
  setUserSession(u.id);
  persist();
  go("account.html");
}

if (me()) go("account.html");
window.PAGE = login;
render();
