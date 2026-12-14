/* Cart + multi-step checkout: products, singles and trade-ins in one order; volume pricing, pre-order deposits,
   bonus points, store credit, delivery options, payment choice. Front-end only — the real order, payment and
   email steps are handled by the store backend / payment gateway (see README). */
(function () {
  const BD = window.BD, { $, $$, esc, money, cart, account, SHIPPING } = BD;
  const STEPS = ['Cart', 'Details', 'Delivery', 'Payment'];
  const CREDIT = 1.2, DEPOSIT = 0.2;
  const co = BD.store.get('checkout', {}) || {};
  co.trade = co.trade || 'credit';
  co.deposit = co.deposit ?? false;
  co.ship = co.ship || 'standard';
  co.pay = co.pay || 'card';
  co.useCredit = co.useCredit ?? true;
  co.combine = co.combine ?? false;
  co.d = co.d || {};
  let step = 0;
  const saveCo = () => BD.store.set('checkout', co);

  function totals() {
    const lines = cart.detail();
    const buy = lines.filter(l => !l.trade), trades = lines.filter(l => l.trade);
    const sub = buy.reduce((a, l) => a + l.total, 0);
    const rrp = buy.reduce((a, l) => a + (l.kind === 'product' ? BD.byId[l.id].price * l.qty : l.total), 0);
    const pre = buy.filter(l => l.pre), now = buy.filter(l => !l.pre);
    const preSub = pre.reduce((a, l) => a + l.total, 0);
    const onlyCards = buy.length > 0 && buy.every(l => l.card);
    const tradeCash = trades.reduce((a, l) => a + l.total, 0);
    const tradeVal = co.trade === 'credit' ? tradeCash * CREDIT : tradeCash;
    if (co.ship === 'cards' && (!onlyCards || sub >= 20)) co.ship = 'standard';
    let ship = 0;
    if (buy.length) {
      if (co.ship === 'standard') ship = sub >= SHIPPING.freeOver ? 0 : SHIPPING.standard;
      else if (co.ship === 'rural') ship = sub >= SHIPPING.freeOver ? 5 : SHIPPING.rural;
      else if (co.ship === 'cards') ship = SHIPPING.cards;
    }
    const acct = account.get();
    const goods = sub + ship;
    const tradeOffset = co.trade === 'credit' ? Math.min(tradeVal, goods) : 0;
    const credit = acct && co.useCredit ? Math.min(acct.credit || 0, goods - tradeOffset) : 0;
    const dueLater = co.deposit && pre.length ? preSub * (1 - DEPOSIT) : 0;
    const total = Math.max(0, goods - tradeOffset - credit - dueLater);
    const points = Math.floor(sub);
    return { lines, buy, trades, sub, savings: rrp - sub, pre, now, preSub, onlyCards, tradeCash, tradeVal, tradeOffset, ship, credit, dueLater, total, points, acct, leftoverCredit: co.trade === 'credit' ? tradeVal - tradeOffset : 0 };
  }

  function lineHtml(l) {
    return `<div class="line">
      <a class="line-img" href="${l.url}" style="background:${l.g.t}">${l.img ? `<img src="${esc(l.img)}" alt="">` : `<b style="color:${l.g.c};font-weight:900">${esc(l.g.m.split('\n')[0])}</b>`}</a>
      <div style="display:flex;flex-direction:column;gap:3px;min-width:0">
        <a href="${l.url}" style="color:var(--ink);font-weight:700;line-height:1.3">${esc(l.name)}</a>
        <span class="muted" style="font-size:12px">${esc(l.sub)}${l.kind === 'product' && BD.byId[l.id].tiers && l.unit < BD.byId[l.id].price ? ' · <b style="color:#c93d12">volume price</b>' : ''}</span>
        <div class="row" style="gap:8px;margin-top:4px">
          <div class="qty" style="height:34px"><button data-d="${l.kind}|${l.id}" style="height:32px;width:32px" aria-label="Decrease">−</button><span>${l.qty}</span><button data-i="${l.kind}|${l.id}" style="height:32px;width:32px" aria-label="Increase">+</button></div>
          <button class="link-btn" data-x="${l.kind}|${l.id}">Remove</button>
        </div>
      </div>
      <div style="text-align:right"><b style="font-size:15px${l.trade ? ';color:#2f7d4f' : ''}">${l.trade ? '−' : ''}${money(l.trade && co.trade === 'credit' ? l.total * CREDIT : l.total)}</b><div class="muted" style="font-size:11px">${money(l.trade && co.trade === 'credit' ? l.unit * CREDIT : l.unit)} each</div></div>
    </div>`;
  }

  function summary(t) {
    const rows = [
      ['Subtotal', money(t.sub)],
      ...(t.savings > 0.005 ? [['Includes volume savings of', money(t.savings), '#c93d12']] : []),
      ...(t.buy.length ? [['Shipping', step < 2 && co.ship !== 'collect-botany' && co.ship !== 'collect-bbay' ? (t.ship ? money(t.ship) : 'Free') : t.ship ? money(t.ship) : 'Free']] : []),
      ...(t.tradeOffset ? [['Trade‑in credit', '−' + money(t.tradeOffset), '#2f7d4f']] : []),
      ...(t.credit ? [['Store credit', '−' + money(t.credit), '#2f7d4f']] : []),
      ...(t.dueLater ? [['Pre‑order balance due later', '−' + money(t.dueLater), '#1580a0']] : []),
    ];
    const next = step < 3 ? `<button class="btn" id="next" ${t.lines.length ? '' : 'disabled'}>${step === 0 ? 'Checkout' : 'Continue'} →</button>` : `<button class="btn btn-brand" id="place">${co.pay === 'bank' ? 'Place order' : co.pay === 'store' ? 'Reserve & pay in store' : 'Pay ' + money(t.total)} →</button>`;
    return `<b class="h3">Order summary</b>
      ${rows.map(([k, v, c]) => `<div class="sum-row"><span>${k}</span><b${c ? ` style="color:${c}"` : ''}>${v}</b></div>`).join('')}
      <div class="sum-row total"><span>${t.tradeCash && co.trade === 'cash' && !t.buy.length ? 'We pay you' : 'Total due today'}</span><span>${t.tradeCash && co.trade === 'cash' && !t.buy.length ? money(t.tradeCash) : money(t.total)}</span></div>
      ${t.tradeCash && co.trade === 'cash' && t.buy.length ? `<div class="sum-row"><span>Trade‑in paid to you (bank transfer)</span><b style="color:#2f7d4f">${money(t.tradeCash)}</b></div>` : ''}
      ${t.leftoverCredit > 0.005 ? `<div class="sum-row"><span>Credit added to your account</span><b style="color:#2f7d4f">${money(t.leftoverCredit)}</b></div>` : ''}
      ${t.buy.length ? `<span class="points" style="align-self:flex-start">You'll earn ${t.points} bonus points</span>` : ''}
      ${t.sub > 0 && t.sub < SHIPPING.freeOver ? `<span class="muted" style="font-size:12px">Spend ${money(SHIPPING.freeOver - t.sub)} more for free NZ shipping.</span>` : ''}
      ${next}
      ${step > 0 ? '<button class="link-btn" id="back" style="align-self:center">← Back</button>' : ''}
      <div class="pay" style="justify-content:center">${['Visa', 'Mastercard', 'Amex', 'Afterpay', 'Laybuy'].map(x => `<span>${x}</span>`).join('')}</div>`;
  }

  const radio = (name, val, title, small, cur, extra = '') => `<label class="radio"><input type="radio" name="${name}" value="${val}"${cur === val ? ' checked' : ''}${extra}><div><b>${title}</b><small>${small}</small></div></label>`;

  function render() {
    const t = totals();
    $('#steps').innerHTML = STEPS.map((s, i) => `<span class="${i === step ? 'on' : i < step ? 'done' : ''}">${i < step ? '✓ ' : ''}${s}</span>`).join('');
    $('#title').textContent = step === 0 ? 'Your cart' : 'Checkout';
    const left = $('#left');
    if (!t.lines.length) {
      left.innerHTML = `<div class="empty"><b class="h3">Your cart is empty</b><span>Find something good — or start a trade‑in.</span><div class="row" style="justify-content:center"><a class="btn btn-sm" href="shop.html">Shop all stock</a><a class="btn btn-sm btn-ghost" href="sell.html">Sell your cards</a></div></div>`;
      $('#sum').innerHTML = summary(t); bind(); return;
    }
    if (step === 0) {
      left.innerHTML = `
        ${t.now.length ? `<div class="card"><div style="padding:14px 14px 0" class="eyebrow">Ships now</div>${t.now.map(lineHtml).join('')}</div>` : ''}
        ${t.pre.length ? `<div class="card"><div style="padding:14px 14px 0" class="eyebrow" >Pre‑orders</div>${t.pre.map(lineHtml).join('')}
          <div style="padding:14px;border-top:1px solid #f0ece6;display:flex;flex-direction:column;gap:8px">
            ${radio('deposit', 'full', 'Pay in full now', 'Nothing more to pay. Ships on release day.', co.deposit ? 'dep' : 'full')}
            ${radio('deposit', 'dep', `Pay a ${DEPOSIT * 100}% deposit (${money(t.preSub * DEPOSIT)})`, `Pay the balance of ${money(t.preSub * (1 - DEPOSIT))} before release. We'll email you a reminder.`, co.deposit ? 'dep' : 'full')}
          </div></div>` : ''}
        ${t.trades.length ? `<div class="card"><div style="padding:14px 14px 0" class="eyebrow">Your trade‑in</div>${t.trades.map(lineHtml).join('')}
          <div style="padding:14px;border-top:1px solid #f0ece6;display:flex;flex-direction:column;gap:8px">
            ${radio('trade', 'credit', `Store credit — ${money(t.tradeCash * CREDIT)}`, '+20% bonus. Used against this order first; anything left over stays in your account and never expires.', co.trade)}
            ${radio('trade', 'cash', `Cash — ${money(t.tradeCash)}`, 'Paid by bank transfer within 3 working days of us receiving your cards.', co.trade)}
          </div></div>` : ''}
        ${t.pre.length && t.now.length ? `<label class="check" style="width:auto"><input type="checkbox" id="combine" ${co.combine ? 'checked' : ''} style="accent-color:#17151a"><span class="lbl">Hold my in‑stock items and ship everything together when the pre‑orders release</span></label>` : ''}
        <a href="shop.html" style="font-weight:700">← Continue shopping</a>`;
    } else if (step === 1) {
      const a = t.acct, d = co.d;
      left.innerHTML = `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:14px">
        ${a ? `<div class="row" style="justify-content:space-between"><span>Signed in as <b>${esc(a.name)}</b> · ${a.points || 0} points · ${money(a.credit || 0)} credit</span><a href="account.html" style="font-weight:700">Account</a></div>`
            : `<div class="notice" style="background:#f4f1ed;border-color:#e6e1da;color:#3d3842"><a href="account.html?next=cart.html" style="font-weight:700">Sign in</a> to use your store credit and collect bonus points. You can also check out as a guest.</div>`}
        <form class="form" id="details">
          <label class="field">Full name<input name="name" required autocomplete="name" value="${esc(d.name || a?.name || '')}"></label>
          <label class="field">Email<input name="email" type="email" required autocomplete="email" value="${esc(d.email || a?.email || '')}"></label>
          <label class="field">Phone<input name="phone" type="tel" autocomplete="tel" value="${esc(d.phone || '')}"></label>
          <label class="field" style="grid-column:1/-1">Street address<input name="addr" autocomplete="street-address" value="${esc(d.addr || '')}"></label>
          <label class="field">Suburb<input name="suburb" value="${esc(d.suburb || '')}"></label>
          <label class="field">City<input name="city" autocomplete="address-level2" value="${esc(d.city || '')}"></label>
          <label class="field">Postcode<input name="post" inputmode="numeric" autocomplete="postal-code" value="${esc(d.post || '')}"></label>
          <label class="field" style="grid-column:1/-1">Order notes (optional)<textarea name="notes" rows="2">${esc(d.notes || '')}</textarea></label>
        </form>
        <span class="muted" style="font-size:12px">The address is only needed for courier delivery. Leave it blank if you're collecting in store.</span>
      </div>`;
    } else if (step === 2) {
      const cards = t.onlyCards && t.sub < 20;
      left.innerHTML = `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px">
        <b class="h3">Delivery</b>
        ${t.buy.length ? `
          ${radio('ship', 'standard', `Standard NZ courier — ${t.sub >= SHIPPING.freeOver ? 'Free' : money(SHIPPING.standard)}`, 'Tracked, 1–3 working days. Rates are calculated by our courier partners (NZ Post / Aramex).', co.ship)}
          ${radio('ship', 'rural', `Rural delivery — ${t.sub >= SHIPPING.freeOver ? '$5.00' : money(SHIPPING.rural)}`, 'Tracked, add 1–2 working days.', co.ship)}
          ${cards ? radio('ship', 'cards', `Card post (untracked) — ${money(SHIPPING.cards)}`, 'Low-cost letter post for singles only. Orders under $20. Not tracked.', co.ship) : ''}
          ${radio('ship', 'collect-botany', 'Click & collect — Botany', 'Free. We\'ll text you when it\'s ready, usually within 2 hours.', co.ship)}
          ${radio('ship', 'collect-bbay', 'Click & collect — Blockhouse Bay', 'Free. We\'ll text you when it\'s ready, usually within 2 hours.', co.ship)}
          ${t.pre.length ? '<span class="muted" style="font-size:12px">Pre‑orders ship (or are ready to collect) on release day. Backorders ship as soon as stock arrives.</span>' : ''}`
        : '<span class="muted">Trade‑in only — nothing to deliver. Drop your cards at either store or post them to us (address on the confirmation).</span>'}
      </div>`;
    } else {
      const collect = co.ship.startsWith('collect');
      if (co.pay === 'store' && !collect) co.pay = 'card';
      if (co.pay === 'afterpay' && (t.total < 1 || t.total > 2000)) co.pay = 'card';
      left.innerHTML = `<div class="card" style="padding:20px;display:flex;flex-direction:column;gap:10px">
        <b class="h3">Payment</b>
        ${t.total <= 0.001 ? '<div class="notice" style="background:#e0f0e6;border-color:#bfe0cb;color:#1f5a37">Nothing to pay. Your store credit and trade‑in cover this order.</div>' : `
        ${radio('pay', 'card', 'Credit or debit card', 'Visa, Mastercard or American Express. You\'ll be taken to our secure payment page.', co.pay)}
        ${radio('pay', 'afterpay', `Afterpay — 4 × ${money(t.total / 4)}`, 'Interest-free, paid fortnightly.', co.pay)}
        ${radio('pay', 'laybuy', `Laybuy — 6 × ${money(t.total / 6)}`, 'Interest-free, paid weekly.', co.pay)}
        ${radio('pay', 'bank', 'Bank transfer', 'We\'ll email our account details. Your order ships once payment clears.', co.pay)}
        ${collect ? radio('pay', 'store', 'Pay in store', 'Pay when you collect. We hold stock for 3 days.', co.pay) : ''}`}
        ${t.acct && t.acct.credit ? `<label class="check" style="width:auto"><input type="checkbox" id="use-credit" ${co.useCredit ? 'checked' : ''} style="accent-color:#17151a"><span class="lbl">Use my store credit (${money(t.acct.credit)} available)</span></label>` : ''}
        <label class="check" style="width:auto"><input type="checkbox" id="terms" style="accent-color:#17151a"><span class="lbl">I agree to the <a href="policies.html#terms" target="_blank">conditions of use</a> and <a href="policies.html#refunds" target="_blank">refund policy</a></span></label>
        <div class="notice">Preview build: placing an order here saves it in this browser only. No payment is taken and nothing is sent to the store.</div>
      </div>`;
    }
    $('#sum').innerHTML = summary(t);
    bind();
  }

  function bind() {
    $$('[data-i],[data-d],[data-x]', $('#left')).forEach(b => b.onclick = () => {
      const [kind, id] = (b.dataset.i || b.dataset.d || b.dataset.x).split('|');
      if (b.dataset.x) cart.remove(kind, id); else cart.setQty(kind, id, cart.qtyOf(kind, id) + (b.dataset.i ? 1 : -1));
      render();
    });
    $$('input[type=radio]', $('#left')).forEach(r => r.onchange = () => {
      if (r.name === 'deposit') co.deposit = r.value === 'dep'; else co[r.name] = r.value;
      saveCo(); render();
    });
    const c = $('#combine'); if (c) c.onchange = () => { co.combine = c.checked; saveCo(); };
    const u = $('#use-credit'); if (u) u.onchange = () => { co.useCredit = u.checked; saveCo(); render(); };
    $('#back')?.addEventListener('click', () => { step--; render(); window.scrollTo(0, 0); });
    $('#next')?.addEventListener('click', () => {
      if (step === 1) {
        const f = $('#details');
        if (!f.reportValidity()) return;
        co.d = Object.fromEntries(new FormData(f)); saveCo();
      }
      if (step === 1 && totals().buy.length && !co.ship.startsWith('collect') && !co.d.addr) co.ship = 'collect-botany';
      step++; render(); window.scrollTo(0, 0);
    });
    $('#place')?.addEventListener('click', place);
  }

  function place() {
    const terms = $('#terms');
    if (!terms.checked) { terms.focus(); BD.toast('Please accept the conditions of use'); return; }
    const t = totals();
    const no = 'BD' + Date.now().toString().slice(-7);
    const order = {
      no, date: new Date().toISOString(), email: co.d.email, ship: co.ship, pay: t.total > 0 ? co.pay : 'credit', combine: co.combine,
      lines: t.lines.map(l => ({ kind: l.kind, id: l.id, name: l.name, qty: l.qty, unit: l.unit, pre: !!l.pre })),
      sub: t.sub, shipCost: t.ship, credit: t.credit, trade: t.tradeCash ? { mode: co.trade, value: co.trade === 'credit' ? t.tradeVal : t.tradeCash } : null,
      deposit: !!t.dueLater, dueLater: t.dueLater, total: t.total, points: t.points,
      status: t.pre.length ? 'Awaiting release' : co.ship.startsWith('collect') ? 'Being picked' : 'Processing',
    };
    const a = account.get();
    if (a) {
      a.orders = [order, ...(a.orders || [])];
      a.points = (a.points || 0) + t.points;
      a.history = [{ date: order.date, text: `Order ${no}`, pts: t.points }, ...(a.history || [])];
      a.credit = Math.max(0, (a.credit || 0) - t.credit + t.leftoverCredit);
      account.save(a);
    } else BD.store.set('lastOrder', order);
    cart.clear();
    BD.store.set('checkout', { trade: co.trade, ship: co.ship, pay: co.pay, d: {} });
    $('#steps').innerHTML = STEPS.map(s => `<span class="done">✓ ${s}</span>`).join('');
    $('#title').textContent = 'Thank you!';
    $('#cart').style.gridTemplateColumns = '1fr';
    $('#sum').remove();
    $('#left').innerHTML = `<div class="card" style="padding:28px;display:flex;flex-direction:column;gap:12px;max-width:720px">
      <span class="pill pill-brand" style="align-self:flex-start">Order ${no}</span>
      <h2 class="h2" style="font-size:28px">Order received</h2>
      <p class="muted" style="margin:0;line-height:1.6">A confirmation would normally be emailed to <b>${esc(co.d.email || '')}</b>, followed by a shipping email with tracking once it's dispatched.
      ${order.pay === 'bank' ? `<br><br><b>Bank transfer:</b> please use <b>${no}</b> as your reference. Our account details are in your confirmation email.` : ''}
      ${order.trade ? `<br><br><b>Trade‑in:</b> write <b>${no}</b> on your package and drop it at either store or post it to 533 Blockhouse Bay Road, Blockhouse Bay, Auckland 0600.` : ''}
      ${order.deposit ? `<br><br><b>Pre‑order balance:</b> ${money(order.dueLater)} is due before release. We'll email you a reminder.` : ''}</p>
      ${t.points ? `<span class="points" style="align-self:flex-start">+${t.points} bonus points${a ? ' added to your account' : ' — sign in next time to collect them'}</span>` : ''}
      <div class="row"><a class="btn" href="${a ? 'account.html' : 'shop.html'}">${a ? 'View my orders' : 'Keep shopping'}</a><a class="btn btn-ghost" href="index.html">Home</a></div>
    </div>`;
    window.scrollTo(0, 0);
  }

  document.addEventListener('bd:account', render);
  render();
})();
