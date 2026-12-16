#!/usr/bin/env node
// Builds data/catalogue.js from the CSV files in data/source.
//
//   node tools/build-data.mjs
//
// Replace data/source/products.csv and data/source/singles.csv with the full
// database export (same columns) and re-run to load the real inventory.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = f => path.join(root, 'data', 'source', f);

function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(v => v !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}
const read = f => parseCsv(fs.readFileSync(src(f), 'utf8'));
const num = v => (v === '' || v == null ? null : Number(v));
const CDN = 'https://cdn.baydragon.co.nz/resources/images/stock/';
// Confirmed image URLs (data/source/images.csv). Item photos on the CDN are "_small";
// stock-line photos are "_large". Rows key on the 9-digit item code or the stock-line ID.
const IMG = {};
const SITE_IMG = {};
for (const r of read('images.csv')) {
  if (r.download_status === 'site image') { SITE_IMG[r.image_identifier] = r.image_url; continue; }
  IMG[(r.image_url.includes('/line/') ? 'line:' : '01') + r.image_identifier] = r.image_url;
}
// Large first (as in the V3 design); core.js falls back to the confirmed _small file if it is missing.
const itemImg = id => `${CDN}${id.slice(0, 2)}/item/${id.slice(2)}_large.jpg`;
const lineImg = (cat, line) => IMG['line:' + line] || `${CDN}${cat}/line/${line}_large.jpg`;

// ---- Products -------------------------------------------------------------
// High-resolution photos kept in the repo (data/source/photos.csv): 'product' replaces the
// CDN photo everywhere, 'hero' is used only by the homepage slider.
const PHOTOS = {};
for (const r of read('photos.csv')) (PHOTOS[r.product_id] = PHOTOS[r.product_id] || {})[r.use] = r.file;
const products = read('products.csv').map(p => {
  let img = '';
  if (p.image === 'line' && p.line) img = lineImg('01', p.line);
  else if (p.image === 'item' && /^\d{11}$/.test(p.id)) img = itemImg(p.id);
  else if (!p.image && IMG[p.id]) img = IMG[p.id];
  else if (/^https?:/.test(p.image)) img = p.image;
  const photo = PHOTOS[p.id] || {};
  if (photo.product) img = photo.product;
  return {
    id: p.id, line: p.line || undefined, name: p.name, game: p.game, type: p.type,
    price: num(p.price), was: num(p.compare_at) || undefined, status: p.status,
    release: p.release || undefined,
    stock: [num(p.stock_online) || 0, num(p.stock_botany) || 0],
    img: img || undefined, hero: photo.hero || undefined, limit: num(p.limit) || 10,
    tiers: p.tiers ? p.tiers.split('|').map(t => { const [min, price] = t.split(':'); return [Number(min), Number(price)]; }) : undefined,
    desc: p.description || undefined,
  };
});

// ---- Singles (card database + buylist) -------------------------------------
const singles = read('singles.csv').map(c => ({
  id: c.id, name: c.name, game: c.game, set: c.set, num: c.number, rarity: c.rarity,
  cond: c.condition, price: num(c.price), qty: num(c.qty) || 0, img: c.image,
  buy: num(c.buy_price) || undefined, want: num(c.buy_qty) || 0, lang: c.language || 'English',
}));

// ---- Legacy URLs + catalogue listings ----------------------------------------
// Every discovered legacy URL keeps working. Products in products.csv get the full
// product page. Every other legacy product ID becomes a "listing": a catalogue entry
// with its code, game, image and old URL, waiting for price and stock from the export.
// Names come from catalogue-names.csv where known.
const BRAND = { '01': 'magic', '02': 'yugioh', '03': 'final-fantasy', '04': 'dbs-fusion', '05': 'pokemon', '06': 'sorcery', '07': 'vs-system',
  '08': 'battle-spirits', '09': 'shadowverse', '10': 'lorcana', '11': 'ufs', '12': 'one-piece', '14': 'japan', '15': 'dbs-masters',
  '16': 'grand-archive', '17': 'gundam', '18': 'vanguard', '19': 'other', '20': 'star-wars', '21': 'force-of-will', '22': 'weiss',
  '23': 'bushiroad', '24': 'keyforge', '25': 'fab', '26': 'digimon', '27': 'metazoo', '28': 'riftbound', '29': 'cyberpunk', '30': 'naruto',
  '98': 'accessories', '99': 'accessories' };
const DEPT = { '01': 'tcg', '06': 'board-games', '08': 'miniatures', '10': 'sports' };
const gameOf = id => { const c = id.slice(0, 2); return c === '01' ? (BRAND[id.slice(2, 4)] || 'other') : (DEPT[c] === 'tcg' ? 'other' : DEPT[c] || 'other'); };
const typeOf = (name, id) => {
  const n = (name || '').toLowerCase(), b = id.slice(2, 4), sub = id.slice(4, 6);
  if (/sleeve|binder|playmat|play-mat|deck box|deckbox|portfolio|top ?loader|magtracker|boulder|sidewinder|arkhive|zipfolio|flip'n'tray|bumper|card bin|gaming box|ledger/.test(n)) return 'accessory';
  if (/booster (box|display|case)|display|booster box/.test(n)) return 'booster-box';
  if (/bundle|elite trainer|build & battle/.test(n)) return 'bundle';
  if (/deck|starter|structure/.test(n)) return 'deck';
  if (/tin|collection|box|set|blister|kit/.test(n)) return 'collection';
  if (/booster|pack/.test(n)) return 'booster-pack';
  if (b === '99' || b === '98' || (id.startsWith('01') && sub === '02')) return 'accessory';
  return 'unsorted';
};
const names = Object.fromEntries(read('catalogue-names.csv').map(r => [r.id, r]));
const known = new Set(products.map(p => p.id));
const legacyRows = read('legacy-urls.csv');
const legacy = {}, map = [], listingIds = new Map();
for (const r of legacyRows) {
  const url = r['Existing URL'];
  const id = r['Product ID (preserve leading zero)'];
  const sub = r['Stock-line or card ID'];
  const kind = { 'Product': 'item', 'Stock line': 'line', 'Individual card': 'card' }[r['URL type']] || 'item';
  const p = new URL(url).pathname;
  legacy[p] = sub ? `${id}:${sub}` : id;
  map.push([kind, id, sub || '', p]);
  if (!known.has(id)) {
    if (!listingIds.has(id)) listingIds.set(id, { lines: [], cards: [] });
    if (kind === 'line') listingIds.get(id).lines.push(sub);
    if (kind === 'card') listingIds.get(id).cards.push(sub);
  }
}
// Stock lines and cards that belong to full products
for (const p of products) {
  const lines = map.filter(m => m[0] === 'line' && m[1] === p.id).map(m => m[2]);
  const cards = map.filter(m => m[0] === 'card' && m[1] === p.id).map(m => m[2]);
  if (lines.length) p.lines = lines;
  if (cards.length) p.cards = cards;
}
const listings = [...listingIds].map(([id, x]) => {
  const n = names[id], cat = id.slice(0, 2);
  const o = { id, game: gameOf(id), type: typeOf(n?.name, id), dept: DEPT[cat] || 'tcg' };
  if (n?.name) o.name = n.name;
  if (n?.status) o.status = n.status;
  if (x.lines.length) o.lines = x.lines;
  if (x.cards.length) o.cards = x.cards;
  if (IMG[id]) o.img = itemImg(id); // catalogue listings only get a photo when images.csv confirms one
  return o;
}).sort((a, b) => (!!b.name - !!a.name) || b.id.slice(6).localeCompare(a.id.slice(6)) || a.id.localeCompare(b.id));

const confirmed = [...products, ...listings].filter(p => p.img && Object.values(IMG).some(u => u.replace('_small', '_large') === p.img)).length;
console.log(`images.csv: ${Object.keys(IMG).length} confirmed image URLs, used on ${confirmed} catalogue items`);
const out = { built: new Date().toISOString().slice(0, 10), products, singles, listings, legacy, map, site: SITE_IMG };
const js = '/* Generated by tools/build-data.mjs — edit data/source/*.csv instead. */\nwindow.BD_DATA = ' + JSON.stringify(out) + ';\n';
fs.writeFileSync(path.join(root, 'data', 'catalogue.js'), js);
console.log(`catalogue.js: ${products.length} products, ${listings.length} listings (${listings.filter(l => l.name).length} named), ${singles.length} singles, ${Object.keys(legacy).length} legacy URLs, ${(js.length / 1024).toFixed(0)} KB`);

// ---- sitemap.xml + robots.txt ----------------------------------------------
const SITE = 'https://www.baydragon.co.nz/';
const pages = ['', 'shop.html', 'singles.html', 'sell.html', 'events.html', 'stores.html', 'news.html', 'help.html', 'policies.html'];
// Listings without a name stay out of the sitemap until the export fills them in.
const urls = [...pages.map(p => SITE + p), ...products.map(p => SITE + 'product.html?id=' + encodeURIComponent(p.id)), ...listings.filter(l => l.name).map(l => SITE + 'product.html?id=' + l.id)];
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(u => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${out.built}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nDisallow: /cart.html\nDisallow: /account.html\nDisallow: /redirects.html\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`sitemap.xml: ${urls.length} URLs`);
