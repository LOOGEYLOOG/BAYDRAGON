// Generates data/source/singles.csv — SAMPLE card data (real cards, placeholder prices/stock)
// so the card database and trade-in pages can be demonstrated before the real export arrives.
import fs from 'node:fs';
const sf = (n, s) => `https://api.scryfall.com/cards/named?exact=${encodeURIComponent(n)}&set=${s}&format=image&version=normal`;
const pk = (s, n) => `https://images.pokemontcg.io/${s}/${n}_hires.png`;
const yg = id => `https://images.ygoprodeck.com/images/cards/${id}.jpg`;
// name, game, set, number, rarity, base NM price, image
const CARDS = [
  ['Charizard', 'pokemon', 'Base Set', '4/102', 'Holo Rare', 1450, pk('base1', 4)],
  ['Blastoise', 'pokemon', 'Base Set', '2/102', 'Holo Rare', 420, pk('base1', 2)],
  ['Venusaur', 'pokemon', 'Base Set', '15/102', 'Holo Rare', 360, pk('base1', 15)],
  ['Alakazam', 'pokemon', 'Base Set', '1/102', 'Holo Rare', 140, pk('base1', 1)],
  ['Mewtwo', 'pokemon', 'Base Set', '10/102', 'Holo Rare', 150, pk('base1', 10)],
  ['Gyarados', 'pokemon', 'Base Set', '6/102', 'Holo Rare', 120, pk('base1', 6)],
  ['Zapdos', 'pokemon', 'Base Set', '16/102', 'Holo Rare', 110, pk('base1', 16)],
  ['Pikachu', 'pokemon', 'Base Set', '58/102', 'Common', 12, pk('base1', 58)],
  ['Charizard-GX', 'pokemon', 'Burning Shadows', '20/147', 'Rare Holo GX', 85, pk('sm3', 20)],
  ['Umbreon VMAX (Alternate Art)', 'pokemon', 'Evolving Skies', '215/203', 'Secret Rare', 1650, pk('swsh7', 215)],
  ['Charizard ex', 'pokemon', 'Scarlet & Violet—151', '199/165', 'Special Illustration Rare', 380, pk('sv3pt5', 199)],
  ['Mew ex', 'pokemon', 'Scarlet & Violet—151', '151/165', 'Double Rare', 9, pk('sv3pt5', 151)],
  ['Pikachu', 'pokemon', 'Scarlet & Violet—151', '025/165', 'Common', 1.5, pk('sv3pt5', 25)],
  ['Charizard ex (Shiny)', 'pokemon', 'Paldean Fates', '234/091', 'Special Illustration Rare', 290, pk('sv4pt5', 234)],
  ['Sheoldred, the Apocalypse', 'magic', 'Dominaria United', '107', 'Mythic', 95, sf('Sheoldred, the Apocalypse', 'dmu')],
  ['The One Ring', 'magic', 'The Lord of the Rings: Tales of Middle-earth', '246', 'Mythic', 120, sf('The One Ring', 'ltr')],
  ['Ragavan, Nimble Pilferer', 'magic', 'Modern Horizons 2', '138', 'Mythic', 85, sf('Ragavan, Nimble Pilferer', 'mh2')],
  ['Orcish Bowmasters', 'magic', 'The Lord of the Rings: Tales of Middle-earth', '103', 'Rare', 55, sf('Orcish Bowmasters', 'ltr')],
  ['Fable of the Mirror-Breaker', 'magic', 'Kamigawa: Neon Dynasty', '141', 'Rare', 38, sf('Fable of the Mirror-Breaker', 'neo')],
  ['Thoughtseize', 'magic', 'Double Masters', '109', 'Rare', 28, sf('Thoughtseize', '2xm')],
  ['Nicol Bolas, God-Pharaoh', 'magic', 'Hour of Devastation', '140', 'Mythic', 9, sf('Nicol Bolas, God-Pharaoh', 'hou')],
  ['Counterspell', 'magic', 'Modern Horizons 2', '267', 'Uncommon', 3.5, sf('Counterspell', 'mh2')],
  ['Sol Ring', 'magic', 'Commander Legends', '472', 'Uncommon', 4, sf('Sol Ring', 'cmr')],
  ['Lightning Bolt', 'magic', 'Magic 2010', '146', 'Common', 4.5, sf('Lightning Bolt', 'm10')],
  ['Cloud, Midgar Mercenary', 'magic', 'Final Fantasy', '10', 'Mythic', 32, sf('Cloud, Midgar Mercenary', 'fin')],
  ['Sephiroth, Fabled SOLDIER', 'magic', 'Final Fantasy', '115', 'Mythic', 45, sf('Sephiroth, Fabled SOLDIER', 'fin')],
  ['Blue-Eyes White Dragon', 'yugioh', 'Legend of Blue Eyes White Dragon', 'LOB-001', 'Ultra Rare', 160, yg(89631139)],
  ['Dark Magician', 'yugioh', 'Legend of Blue Eyes White Dragon', 'LOB-005', 'Ultra Rare', 95, yg(46986414)],
  ['Red-Eyes Black Dragon', 'yugioh', 'Legend of Blue Eyes White Dragon', 'LOB-070', 'Ultra Rare', 70, yg(74677422)],
  ['Pot of Greed', 'yugioh', 'Legend of Blue Eyes White Dragon', 'LOB-119', 'Rare', 18, yg(55144522)],
  ['Exodia the Forbidden One', 'yugioh', 'Legend of Blue Eyes White Dragon', 'LOB-124', 'Ultra Rare', 120, yg(33396948)],
  ['Ash Blossom & Joyous Spring', 'yugioh', 'Maximum Crisis', 'MACR-EN036', 'Secret Rare', 22, yg(14558127)],
  ['Infinite Impermanence', 'yugioh', 'Flames of Destruction', 'FLOD-EN077', 'Secret Rare', 16, yg(10045474)],
  ['Called by the Grave', 'yugioh', 'Flames of Destruction', 'FLOD-EN065', 'Common', 1.5, yg(24224830)],
  ['Accesscode Talker', 'yugioh', 'Eternity Code', 'ETCO-EN046', 'Secret Rare', 14, yg(86066372)],
  ['Dark Magician Girl', 'yugioh', 'Magician\'s Force', 'MFC-000', 'Secret Rare', 85, yg(38033121)],
];
const COND = [['NM', 1], ['LP', .85], ['MP', .65]];
const hash = i => ((i + 11) * 2654435761 % 4294967296) / 4294967296;
const rows = [];
let n = 0;
CARDS.forEach(([name, game, set, number, rarity, base, img], ci) => {
  COND.forEach(([cond, f], k) => {
    const r = hash(ci * 3 + k);
    if (k > 0 && r < .45) return; // not every condition is stocked
    const price = Math.max(0.5, Math.round(base * f * 2) / 2 - (base > 20 ? 0.05 : 0));
    const qty = k === 0 ? Math.floor(r * 6) : Math.floor(r * 3) + 1; // some NM rows sold out
    const buy = k === 0 && base >= 5 ? Math.round(base * .5 * 2) / 2 : '';
    const want = buy ? 1 + Math.floor(r * 8) : '';
    rows.push([`S${String(++n).padStart(4, '0')}`, name, game, set, number, rarity, cond, price.toFixed(2), qty, img, buy === '' ? '' : buy.toFixed(2), want, 'English']);
  });
});
const esc = v => { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
fs.writeFileSync(process.argv[2], 'id,name,game,set,number,rarity,condition,price,qty,image,buy_price,buy_qty,language\n' + rows.map(r => r.map(esc).join(',')).join('\n') + '\n');
console.log('singles rows:', rows.length);
