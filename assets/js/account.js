/* Account: sign in / register / password reset, dashboard with orders, bonus points (history + convert to credit)
   and store credit. This is a front-end mock-up: real authentication, password storage and balances live on the
   server. Passwords typed here are never stored. */
(function () {
  const BD = window.BD, { $, esc, money, account } = BD;
  const PTS_PER_DOLLAR = 100; // 100 points = $1 store credit
  const root = $('#acct');
  let view = BD.params().get('view') || 'signin';
  const next = BD.params().get('next');

  const note = '<div class="notice">Preview build: accounts are stored in this browser only, and passwords are never saved. Real sign‑in, password reset emails, and existing customer balances move across from the current system.</div>';

  function authForms() {
    $('#title').textContent = view === 'register' ? 'Create an account' : view === 'reset' ? 'Reset your password' : 'Sign in';
    const tabs = `<div class="seg" style="display:flex;max-width:360px">${[['signin', 'Sign in'], ['register', 'Register']].map(([k, l]) => `<button data-v="${k}" class="${view === k ? 'on' : ''}" style="flex:1">${l}</button>`).join('')}</div>`;
    let form;
    if (view === 'reset') form = `<form id="f" class="form" style="grid-template-columns:1fr">
        <label class="field">Email or username<input name="id" required autocomplete="username"></label>
        <button class="btn" style="justify-self:start">Email me a reset link</button>
        <button type="button" class="link-btn" data-v="signin" style="justify-self:start">← Back to sign in</button></form>`;
    else if (view === 'register') form = `<form id="f" class="form">
        <label class="field">Full name<input name="name" required autocomplete="name"></label>
        <label class="field">Username<input name="user" required autocomplete="username" pattern="[A-Za-z0-9_.-]{3,}"></label>
        <label class="field">Email<input name="email" type="email" required autocomplete="email"></label>
        <label class="field">Password<input name="pw" type="password" required minlength="8" autocomplete="new-password"></label>
        <label class="check" style="grid-column:1/-1;width:auto"><input type="checkbox" name="news" checked style="accent-color:#17151a"><span class="lbl">Email me about new stock, pre‑orders and exclusive deals</span></label>
        <button class="btn" style="justify-self:start">Create account</button></form>`;
    else form = `<form id="f" class="form" style="grid-template-columns:1fr">
        <label class="field">Email or username<input name="id" required autocomplete="username"></label>
        <label class="field">Password<input name="pw" type="password" required autocomplete="current-password"></label>
        <label class="check" style="width:auto"><input type="checkbox" name="remember" checked style="accent-color:#17151a"><span class="lbl">Keep me signed in for 4 weeks</span></label>
        <div class="row"><button class="btn">Sign in</button><button type="button" class="link-btn" data-v="reset">Forgot password?</button></div></form>`;
    root.innerHTML = `<div class="duo">
      <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:16px">${view !== 'reset' ? tabs : ''}${form}</div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="card" style="padding:24px;display:flex;flex-direction:column;gap:8px"><span class="eyebrow">Why sign up</span>
          <div class="hl">Earn bonus points on eligible purchases — automatically</div>
          <div class="hl">Turn points into store credit that never expires</div>
          <div class="hl">Track orders, pre‑orders and trade‑ins in one place</div>
          <div class="hl">Faster checkout with saved details</div></div>
        ${note}
      </div></div>`;
    root.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; render(); });
    $('#f').onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      if (view === 'reset') { e.target.innerHTML = '<p style="margin:0;font-weight:700;color:#2f7d4f">If that account exists, a reset link is on its way. Check your email.</p>'; return; }
      const existing = BD.store.get('profile', null);
      const name = view === 'register' ? d.name : existing?.name || d.id.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const a = existing && view !== 'register' ? existing : {
        name, user: d.user || d.id, email: d.email || (d.id.includes('@') ? d.id : ''), points: 250, credit: 0,
        orders: [], history: [{ date: new Date().toISOString(), text: 'Welcome bonus', pts: 250 }], news: !!d.news,
      };
      a.until = Date.now() + (d.remember || view === 'register' ? 28 : 1) * 864e5;
      account.save(a); BD.store.set('profile', a);
      if (next) location.href = next; else { BD.renderChrome(); render(); }
    };
  }

  function dashboard(a) {
    $('#title').textContent = 'Kia ora, ' + a.name.split(' ')[0];
    const convertable = Math.floor((a.points || 0) / PTS_PER_DOLLAR) * PTS_PER_DOLLAR;
    const ship = { standard: 'NZ courier', rural: 'Rural courier', cards: 'Card post', 'collect-botany': 'Collect · Botany', 'collect-bbay': 'Collect · Blockhouse Bay' };
    root.innerHTML = `<div style="display:flex;flex-direction:column;gap:16px">
      <div class="duo" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))">
        <div class="dark" style="gap:6px"><span class="eyebrow">Bonus points</span><b style="font-size:40px;font-weight:900;letter-spacing:-.03em">${a.points || 0}</b><span style="color:#b3adb8;font-size:13px">${PTS_PER_DOLLAR} points = $1.00 store credit</span>
          <button class="btn btn-sm" id="convert" style="align-self:flex-start;background:#e8501f;margin-top:6px" ${convertable ? '' : 'disabled'}>Convert ${convertable} pts → ${money(convertable / PTS_PER_DOLLAR)} credit</button></div>
        <div class="card" style="padding:28px;display:flex;flex-direction:column;gap:6px"><span class="eyebrow">Store credit</span><b style="font-size:40px;font-weight:900;letter-spacing:-.03em;color:#2f7d4f">${money(a.credit || 0)}</b><span class="muted" style="font-size:13px">Never expires. Use it at checkout, online or in store.</span></div>
        <div class="card" style="padding:28px;display:flex;flex-direction:column;gap:6px"><span class="eyebrow">Profile</span><b style="font-size:17px">${esc(a.name)}</b><span class="muted" style="font-size:13px">@${esc(a.user)} · ${esc(a.email || 'no email')}</span>
          <label class="check" style="width:auto;padding-left:0"><input type="checkbox" id="news" ${a.news ? 'checked' : ''} style="accent-color:#17151a"><span class="lbl" style="font-size:12px">New stock & deals emails</span></label>
          <button class="link-btn" id="out" style="align-self:flex-start">Sign out</button></div>
      </div>
      <div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px"><b class="h3">Order history</b>
        ${(a.orders || []).length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Delivery</th><th>Total</th><th>Points</th><th>Status</th></tr></thead><tbody>
          ${a.orders.map(o => `<tr><td class="mono"><b>${o.no}</b></td><td>${BD.fmtDate(new Date(o.date), { day: 'numeric', month: 'short', year: 'numeric' })}</td>
            <td>${o.lines.map(l => `${l.qty} × ${esc(l.name)}${l.kind === 'trade' ? ' <span class="rar">trade‑in</span>' : l.pre ? ' <span class="rar">pre‑order</span>' : ''}`).join('<br>')}</td>
            <td>${ship[o.ship] || o.ship}</td><td><b>${money(o.total)}</b>${o.dueLater ? `<br><small class="muted">+ ${money(o.dueLater)} due</small>` : ''}</td><td>+${o.points}</td><td><span class="rar">${esc(o.status)}</span></td></tr>`).join('')}
        </tbody></table></div>` : '<span class="muted">No orders yet. <a href="shop.html">Start shopping →</a></span>'}
      </div>
      <div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px"><b class="h3">Points history</b>
        <div class="list">${(a.history || []).map(h => `<div><b>${esc(h.text)}</b><b style="text-align:right;color:${h.pts >= 0 ? '#2f7d4f' : '#c93d12'}">${h.pts >= 0 ? '+' : ''}${h.pts}</b><small>${BD.fmtDate(new Date(h.date), { day: 'numeric', month: 'short', year: 'numeric' })}</small></div>`).join('')}</div>
      </div>
      ${note}
    </div>`;
    $('#convert').onclick = () => {
      a.points -= convertable; a.credit = (a.credit || 0) + convertable / PTS_PER_DOLLAR;
      a.history = [{ date: new Date().toISOString(), text: `Converted to ${money(convertable / PTS_PER_DOLLAR)} store credit`, pts: -convertable }, ...(a.history || [])];
      account.save(a); BD.store.set('profile', a); BD.toast('Points converted to store credit'); BD.renderChrome(); render();
    };
    $('#news').onchange = e => { a.news = e.target.checked; account.save(a); BD.store.set('profile', a); };
    $('#out').onclick = () => { account.signOut(); view = 'signin'; BD.renderChrome(); render(); };
  }

  function render() {
    let a = account.get();
    if (a && a.until && a.until < Date.now()) { account.signOut(); a = null; }
    a ? dashboard(a) : authForms();
  }
  render();
})();
