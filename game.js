'use strict';

/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const int = (a, b) => Math.floor(rand(a, b + 1));
const pick = a => a[int(0, a.length - 1)];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const round = n => Math.round(n / 100) * 100;
const HOUR = 36e5, DAY = 24 * HOUR;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const number = (n, d = 1) => n.toLocaleString('pt-BR', { maximumFractionDigits:d });
function money(n) {
  const sign = n < 0 ? '-' : '', a = Math.abs(n);
  if (a >= 1e6) return `${sign}R$ ${number(a / 1e6, 2)} mi`;
  if (a >= 1e4) return `${sign}R$ ${number(a / 1000)} mil`;
  return `${sign}R$ ${number(a, 0)}`;
}
const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function weekKey() { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dateKey(d); }
const when = t => new Date(t).toLocaleString('pt-BR', { day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' });

const ICONS = {
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-5-5"/>', cart:'<circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M2 3h3l3 12h10l3-8H6"/>',
  store:'<path d="M3 21V9l9-6 9 6v12M7 21v-9h10v9M7 16h10"/>', spark:'<path d="m12 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
  filter:'<path d="M3 6h18M6 12h12M10 18h4"/>', arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>', heart:'<path d="M12 21 3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z"/>',
  bolt:'<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>', car:'<path d="M4 12 6 6h12l2 6v6H4zM4 12h16M7 18v2M17 18v2"/>',
  cal:'<path d="M4 5h16v16H4zM4 10h16M8 2v5M16 2v5"/>', tag:'<path d="M3 3h9l9 9-9 9-9-9zM8 8h.01"/>',
  ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', warn:'<path d="M12 3 2 20h20zM12 9v5M12 17h.01"/>', info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------- Catálogo + alterações do painel ---------- */
const ADMIN_KEY = 'garagem44-admin', SAVE = 'garagem44-v1', WIKI = 'https://en.wikipedia.org/wiki/';
const read = key => { try { return JSON.parse(localStorage.getItem(key)) || null; } catch { return null; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };
const adminData = d => ({
  cars:Array.isArray(d?.cars) ? d.cars.filter(c => c && c.id) : [],
  edits:d?.edits && typeof d.edits === 'object' ? d.edits : {},
  cfg:d?.cfg && typeof d.cfg === 'object' ? d.cfg : {}
});
let A = adminData(read(ADMIN_KEY) || window.CUSTOM), ALL = [], CARS = [], CFG = {};
const safeImg = u => /^(https:\/\/|img\/)/i.test(u || '') ? u : '';
const safeLink = u => /^https?:\/\//i.test(u || '') ? u : '';
function cleanCar(c) {
  const tag = ['','pop','pass','frag'].includes(c.tag) ? c.tag : '';
  return { ...c, id:String(c.id), tag, year:+c.year || 2000, cv:+c.cv || 1, price:Math.max(1000, +c.price || 1000),
    frag:tag === 'frag' ? Math.max(1, +c.frag || 6) : 0, img:safeImg(c.img), source:safeLink(c.source) };
}
function buildCatalog() {
  ALL = [...BASE_CARS, ...A.cars].map(c => cleanCar({ ...c, ...(A.edits[c.id] || {}) }));
  CARS = ALL.filter(c => !c.hidden);
  CFG = { ...BASE_CFG };
  Object.keys(CFG).forEach(k => { if (Number.isFinite(+A.cfg[k])) CFG[k] = +A.cfg[k]; });
}
buildCatalog();
const byId = id => ALL.find(c => c.id === id);
const name = c => `${c.brand} ${c.model}`;
const hn = c => esc(name(c));
const bodies = () => [...new Set(ALL.map(c => c.body))].sort();

/* ---------- Estado ---------- */
const fresh = () => ({
  v:2, cash:120000, pist:200, stock:[], collection:[], fav:[], trophies:0, claimed:[], club:false, pass:false,
  ipva:3, boost:3, undo:5, frags:0, sold:0, profit:0, defaults:0, best:0, brands:{}, trends:{}, visits:0,
  client:null, last:null, chats:[], theme:'estudio', season:Date.now(), nextId:1, staff:[], lawyer:false, cases:[],
  billsDue:Date.now() + DAY, billsPaid:0, missions:null,
  comp:{ day:{ k:dateKey(), n:0 }, week:{ k:weekKey(), n:0 }, pop:{ k:weekKey(), n:0 } }
});
const old = read(SAVE);
let S = { ...fresh(), ...(old || {}) };
if (old && old.v !== 2) { S.v = 2; S.client = S.last = null; }
let page = 'vendas', mtab = 'mercado', stab = 'loja', atab = 'valores', editing = null, showFilters = false, leaving = false;
let filter = { q:'', body:'', brand:'', max:'', fav:false, sort:'price' }, N = null, chatId = null, crate = null;
const save = () => write(SAVE, S);

// Um modelo apagado no painel devolve o dinheiro pago; nada fica órfão.
function repair() {
  for (const key of ['stock','collection']) S.stock = S.stock, S[key] = S[key].filter(x => { if (byId(x.id)) return true; S.cash += x.cost; return false; });
  S.chats = S.chats.filter(h => S.stock.some(x => x.uid === h.uid));
  S.fav = S.fav.filter(byId);
  if (S.client && !byId(S.client.target)) S.client = null;
  if (S.last && !byId(S.last.target)) S.last = null;
}

/* ---------- Economia ---------- */
const SERVICES = { polish:['🫧 Polimento',.012,.03], review:['🔧 Revisão',.02,.045], report:['📋 Laudo',.008,.02] };
const price = c => round(c.price * (1 + (S.trends[c.id] || 0)));
const value = x => round(price(byId(x.id)) * (1 + (x.prep || []).reduce((t, k) => t + SERVICES[k][2], 0)));
const worth = () => S.cash + [...S.stock, ...S.collection].reduce((t, x) => t + value(x), 0);
const late = () => Date.now() > S.billsDue + 12 * HOUR;
const direct = c => c.tag === 'frag' || price(c) > CFG.collectionFrom;
const canStock = c => !direct(c) && (c.tag !== 'pass' || S.pass);
const rank = () => { const w = worth(); return w >= 5e7 ? 'Ouro' : w >= 5e6 ? 'Prata' : 'Bronze'; };
function newTrends() { const v = CFG.volatility / 100; ALL.forEach(c => S.trends[c.id] = Math.random() < .3 ? 0 : rand(-v, v)); }
function addCar(id, cost, collection = false) { const x = { uid:S.nextId++, id, cost, prep:[] }; (collection ? S.collection : S.stock).push(x); return x; }

function makeClient() {
  let target;
  if (S.stock.length && Math.random() < .75) target = byId(pick(S.stock).id);
  else {
    const pool = CARS.filter(c => canStock(c) && price(c) <= Math.max(60000, S.cash * 1.2) && byId(c.id));
    target = pool.length ? pick(pool) : (CARS.find(canStock) || ALL[0]);
  }
  const p = price(target), special = Math.random() * 100 < CFG.specialRate;
  const risk = Math.round(clamp(pick(late() ? [0, 20, 50, 70] : [0, 0, 0, 20, 50]) * CFG.riskMult, 0, 90));
  const mood = pick([[.99,'Abaixo do mercado','Vai pedir desconto'],[1.05,'Próximo do mercado','Paga perto da tabela'],[1.13,'Acima do mercado','Boa margem potencial']]);
  const [person, face] = pick(NAMES), req = {};
  let bonus = null;
  if (Math.random() < .2) req.id = target.id;
  else {
    req.min = Math.floor(p * .75 / 5000) * 5000; req.max = Math.ceil(p * 1.35 / 5000) * 5000;
    const extra = ['cv','year','body'].sort(() => Math.random() - .5).slice(0, int(1, 2));
    if (extra.includes('cv')) req.cv = Math.max(10, Math.floor(target.cv * .8 / 10) * 10);
    if (extra.includes('year')) req.year = target.year - int(0, 4);
    if (extra.includes('body')) req.body = target.body;
    bonus = { pct:int(4, 10), ...(Math.random() < .6 ? { id:target.id } : { cv:Math.max(10, Math.floor(target.cv / 10) * 10) }) };
  }
  return { name:person, face, special, risk, target:target.id, mood:mood[0] + risk / 1000 + (special ? .04 : 0), label:mood[1], note:mood[2], req, bonus, patience:int(2, 3) };
}
function fits(q, c) {
  if (!c) return false;
  const r = q.req;
  if (r.id) return c.id === r.id;
  return price(c) >= r.min && price(c) <= r.max && (!r.cv || c.cv >= r.cv) && (!r.year || c.year >= r.year) && (!r.body || c.body === r.body);
}
const bonusHit = (q, c) => !!(q && q.bonus && c) && (q.bonus.id ? q.bonus.id === c.id : c.cv >= q.bonus.cv);
const reference = (q, x) => value(x) * q.mood * (bonusHit(q, byId(x.id)) ? 1 + q.bonus.pct / 100 : 1);
function chance() {
  const x = S.stock.find(i => i.uid === N.uid), ratio = N.price / reference(S.client, x);
  return Math.round(clamp(95 - (ratio - .92) * 260 + (N.ipva ? 15 : 0) + CFG.chanceBonus, 1, 99));
}
function nextClient() {
  if (++S.visits % 8 === 0) { newTrends(); toast('📈 Os preços do Mercado mudaram.'); }
  S.client = makeClient();
}

function sell(uid, amount, opt = {}) {
  const i = S.stock.findIndex(x => x.uid === uid);
  if (i < 0) return false;
  if (!S.club && S.comp.day.n >= CFG.dailyLimit) { toast(`Limite de ${CFG.dailyLimit} vendas por dia atingido.`); clubModal(); return false; }
  const x = S.stock.splice(i, 1)[0], c = byId(x.id), defaulted = Math.random() * 100 < (opt.risk || 0);
  let received = defaulted ? round(amount * .5) : amount;
  if (opt.boost && S.boost > 0) {
    S.boost--;
    if (!defaulted && amount > x.cost) received += Math.round((amount - x.cost) * (S.club ? 1 : .5));
  }
  if (late() && received > x.cost) received -= Math.round((received - x.cost) / 2);
  const gain = received - x.cost;
  S.cash += received; S.profit += gain; S.sold++; S.best = Math.max(S.best, gain); S.trophies += opt.special ? 3 : 1;
  S.brands[c.brand] = (S.brands[c.brand] || 0) + 1; S.comp.day.n++; S.comp.week.n++;
  bump('sell'); if (opt.special) bump('special'); if (opt.chat) bump('chat');
  if (c.tag === 'pop') { S.comp.pop.n++; bump('pop'); }
  if (defaulted) {
    S.defaults++;
    if (S.lawyer) S.cases.push({ amount:amount - round(amount * .5), due:Date.now() + rand(1, 4) * HOUR });
  }
  S.chats = S.chats.filter(h => h.uid !== uid);
  if (!opt.quiet) toast(defaulted ? `⚠️ Calote! Só 50% foi pago. Resultado: ${money(gain)}${S.lawyer ? '. O Jurídico assumiu.' : ''}` : `🤝 ${name(c)} vendido! Resultado: ${money(gain)}`);
  return true;
}
function rescue() { if (!S.stock.length && S.cash < 45000) { S.cash = 45000; toast('🏦 O banco completou seu caixa até R$ 45 mil.'); } }
const billRows = () => BILLS.map(b => Math.round((b[3] + b[4] * S.stock.length) * CFG.billsMult));
const billTotal = () => billRows().reduce((a, b) => a + b, 0);

/* ---------- Missões, eventos e equipe ---------- */
function bump(type) { if (S.missions) S.missions.list.forEach(m => { if (m.t === type) m.p = Math.min(m.n, m.p + 1); }); }
function newMissions() {
  const keys = Object.keys(MISSIONS).sort(() => Math.random() - .5).slice(0, 3);
  S.missions = { k:dateKey(), list:keys.map(t => ({ t, n:int(MISSIONS[t][1], MISSIONS[t][2]), p:0, got:false })) };
}
function standings(id, final = false) {
  const now = new Date(), day = (now.getHours() * 60 + now.getMinutes()) / 1440;
  const part = final ? 1 : id === 'day' ? day : ((now.getDay() + 6) % 7 + day) / 7;
  return [...COMPS[id].bots.map(b => [b[0], Math.floor(b[1] * part)]), ['Você', S.comp[id].n]].sort((a, b) => b[1] - a[1]);
}
function rollover() {
  let changed = false;
  if (!S.missions || S.missions.k !== dateKey()) { newMissions(); changed = true; }
  for (const id of Object.keys(COMPS)) {
    const k = id === 'day' ? dateKey() : weekKey();
    if (S.comp[id].k === k) continue;
    const place = standings(id, true).findIndex(x => x[0] === 'Você'), prize = COMPS[id].prizes[place];
    if (prize && S.comp[id].n) { S.cash += prize; toast(`🏆 ${COMPS[id].title}: ${place + 1}º lugar, ${money(prize)}!`); }
    S.comp[id] = { k, n:0 }; changed = true;
  }
  if (Date.now() - S.season > 7 * DAY) { S.season = Date.now(); S.trophies = 0; S.claimed = []; changed = true; toast('Nova temporada iniciada.'); }
  return changed;
}
function work() {
  const now = Date.now(); let sold = 0, recovered = 0;
  for (const p of S.staff) {
    while (p.until && p.next <= Math.min(now, p.until)) {
      if (S.stock.length) { const x = pick(S.stock); if (sell(x.uid, round(value(x) * rand(1, 1.03 + p.level * .015)), { quiet:true })) sold++; }
      p.next += (12 - p.level * 2) * 6e4;
    }
  }
  S.cases = S.cases.filter(c => { if (c.due > now) return true; S.cash += c.amount; S.profit += c.amount; recovered += c.amount; return false; });
  if (sold) toast(`👥 Sua equipe vendeu ${sold} carro(s).`);
  if (recovered) toast(`⚖️ O Jurídico recuperou ${money(recovered)}.`);
  return sold || recovered;
}

/* ---------- Componentes ---------- */
const btn = (a, text, v = '', cls = '', off = false) => `<button type="button" class="${cls}" data-a="${a}" data-v="${esc(v)}" ${off ? 'disabled' : ''}>${text}</button>`;
const imgSrc = (c, w) => esc(c.img || `${WIKI}Special:FilePath/${encodeURIComponent(c.file || '')}?width=${w}`);
function credit(c) {
  const link = c.source || (!c.img && c.file ? `${WIKI}File:${encodeURIComponent(c.file)}` : '');
  const text = [c.author, c.license].filter(Boolean).map(esc).join(' · ') || (link ? 'Foto e licença' : '');
  return text ? `<a ${link ? `href="${esc(link)}" target="_blank" rel="noopener"` : ''}>${text}</a>` : '';
}
const image = (c, w, cls = '') => (c.img || c.file) ? `<img class="${cls}" loading="lazy" draggable="false" src="${imgSrc(c, w)}" alt="${hn(c)}" onerror="this.remove()">` : '';
const photo = c => `<div class="photo ${c.cut ? 'cut' : ''}">🚗${image(c, 500)}${credit(c)}</div>`;
const heart = c => `<button type="button" class="heart ${S.fav.includes(c.id) ? 'on' : ''}" data-a="fav" data-v="${esc(c.id)}" aria-label="Favoritar">${ic('heart')}</button>`;
const specs = c => `<div class="specs"><span>${ic('bolt')}<b><small>Potência</small>${c.cv} cv</b></span><span>${ic('car')}<b><small>Carroceria</small>${esc(c.body)}</b></span><span>${ic('cal')}<b><small>Ano</small>${c.year}</b></span></div>`;
function trend(c) { const d = price(c) - c.price; return d ? `<span class="badge ${d < 0 ? 'down' : ''}">${d > 0 ? '▲' : '▼'} ${money(Math.abs(d))}</span>` : ''; }
function avatar(person, face = 0) {
  const h = face * 30, i = esc(person.split(' ').map(x => x[0]).join('').slice(0, 2));
  return `<span class="avatar" style="display:grid;place-items:center;font-weight:900;background:linear-gradient(135deg,hsl(${h} 45% 82%),hsl(${h + 45} 40% 65%))">${i}</span>`;
}
function buyButton(c, cls = 'primary pill wide') {
  if (c.tag === 'pass' && !S.pass) return btn('pass', `${ic('spark')} Desbloquear CarPass`, '', cls.replace('primary', 'amber'));
  if (c.tag === 'frag') return btn('buy', `💜 Montar: ${S.frags}/${c.frag} fragmentos`, c.id, cls, S.frags < c.frag);
  return btn('buy', `${ic('cart')} Comprar`, c.id, cls, S.cash < price(c));
}
const tall = c => `<article class="tall">${image(c, 500, 'bg')}${image(c, 960, `fg ${c.cut ? 'cut' : ''}`)}<button type="button" class="info" data-a="sheet" data-v="${esc(c.id)}" aria-label="Ver ficha">${ic('info')}</button><div class="cap"><h3>${esc(c.model)}</h3>${credit(c)}</div></article>`;
function toast(text) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = text; $('#toasts').append(el); setTimeout(() => el.remove(), 4500); }
function modal(html, cls = '') { $('#modal').innerHTML = `<section class="box ${cls}" role="dialog" aria-modal="true"><button type="button" class="x" data-a="close" aria-label="Fechar">✕</button>${html}</section>`; }
function closeModal() { $('#modal').innerHTML = ''; N = null; crate = null; }
const prizes = () => TRACK.reduce((t, r, i) => t + [0, 1].filter(v => S.trophies >= r[0] && !S.claimed.includes(`${v}-${i}`) && (!v || S.club)).length, 0);

const PAGES = [['JOGAR'],['vendas','💵','Vendas'],['chat','💬','Chat'],['mercado','🚗','Mercado'],['loja','🛍️','Loja'],['COMUNIDADE'],['ranking','🏆','Ranking'],['eventos','📅','Eventos'],['club','👑','Club'],['MAIS'],['wrapped','✨','Wrapped'],['admin','🛠️','Painel'],['config','⚙️','Configurações']];
function shell() {
  $('#nav').innerHTML = `<div class="logo"><span>G</span>GARAGEM 44</div>${PAGES.map(p => p.length === 1 ? `<div class="group">${p[0]}</div>` : `<button class="nav ${page === p[0] ? 'on' : ''}" data-a="go" data-v="${p[0]}"><em>${p[1]}</em>${p[2]}${p[0] === 'chat' && S.chats.length ? `<i>${S.chats.length}</i>` : ''}</button>`).join('')}`;
  const stat = (a, b, cls = '') => `<div class="stat ${cls}"><small>${a}</small><b>${b}</b></div>`, n = prizes();
  $('#top').innerHTML = `<button class="search" data-a="palette" aria-label="Buscar">${ic('search')}<span>Buscar carros e telas</span><kbd>Ctrl K</kbd></button><div class="stats">${stat('CAIXA', money(S.cash), 'cash')}${stat('PATRIMÔNIO', money(worth()))}${stat('PISTÕES', number(S.pist, 0))}${stat('FRAGMENTOS', S.frags)}${stat('RANKING', rank())}<button class="stat prize" data-a="track"><small>PRÊMIOS</small><b>${n ? `${n} para resgatar` : 'Ver pista'}</b></button></div>${btn('pass', S.pass ? '✓ CarPass' : '✨ Comprar CarPass', '', 'dark', S.pass)}`;
}

/* ---------- Páginas ---------- */
function filtered() {
  const f = filter, q = f.q.toLowerCase();
  const list = CARS.filter(c => (!c.tag || c.tag === 'pop') && name(c).toLowerCase().includes(q) && (!f.body || c.body === f.body) && (!f.brand || c.brand === f.brand) && (!f.max || price(c) <= +f.max) && (!f.fav || S.fav.includes(c.id)));
  const order = { price:(a, b) => price(a) - price(b), high:(a, b) => price(b) - price(a), cv:(a, b) => b.cv - a.cv, deal:(a, b) => (S.trends[a.id] || 0) - (S.trends[b.id] || 0), year:(a, b) => b.year - a.year };
  return list.sort(order[f.sort] || order.price);
}
const marketCards = () => filtered().map(c => `<article class="card carcard">${heart(c)}${photo(c)}<div class="brand">${esc(c.brand)}</div><h3>${esc(c.model)}</h3>${specs(c)}<div><small>PREÇO DE COMPRA</small> ${trend(c)}</div><div class="price">${money(price(c))}</div>${buyButton(c)}</article>`).join('') || '<p>Nenhum carro encontrado.</p>';
const options = (list, now) => list.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(now) === String(v) ? 'selected' : ''}>${esc(t)}</option>`; }).join('');
const tabs = (action, list, now, cls = '') => `<div class="tabs ${cls}">${list.map(([v, t]) => btn(action, t, v, now === v ? 'on' : '')).join('')}</div>`;

const views = {
  vendas() {
    const q = S.client, r = q.req, count = S.stock.filter(x => fits(q, byId(x.id))).length, n = prizes();
    const wish = (c, text) => `<div class="wish"><b>${text}</b>${photo(c)}</div>`;
    const need = r.id ? wish(byId(r.id), `${ic('car')} Quero um ${hn(byId(r.id))}.`) : [r.cv && ['bolt', `Quero pelo menos ${r.cv} cv.`], r.year && ['cal', `Quero um carro de ${r.year} ou mais novo.`], r.body && ['car', `Carroceria: ${esc(r.body)}.`], r.min && ['tag', `Valor entre ${money(r.min)} e ${money(r.max)}.`]].filter(Boolean).map(x => `<p>${ic(x[0])}${x[1]}</p>`).join('');
    const bonus = q.bonus ? `<div class="bonus"><span class="mono" style="color:inherit">Bônus opcional</span><br><strong>+${q.bonus.pct}% <small>na oferta</small></strong>${q.bonus.id ? wish(byId(q.bonus.id), `Quero um ${hn(byId(q.bonus.id))}.`) : `<br><b>Quero pelo menos ${q.bonus.cv} cv.</b>`}</div>` : '';
    return `<div class="sales"><div class="salehead"><button class="challenge" data-a="track"><span class="row between"><b>Desafio de 50 vendas</b>${n ? `<span class="badge">Toque para coletar ${n}</span>` : ''}</span><span class="bar"><i style="width:${Math.min(100, S.sold * 2)}%"></i></span><small>${Math.min(50, S.sold)}/50 · ${S.club ? 'vendas ilimitadas' : `${S.comp.day.n}/${CFG.dailyLimit} hoje`}</small></button>${S.club ? btn('go', '👑 Club', 'club', 'primary') : btn('club', '🔓 Liberar jogo', '', 'primary')}</div>
      ${late() ? `<p class="speech">⚠️ Contas atrasadas: lucro pela metade e mais caloteiros. ${btn('bills', 'Ver contas')}</p>` : ''}
      <div class="deck"><article class="client ${q.special ? 'special' : ''}" id="client"><span class="stamp yes">ATENDER</span><span class="stamp no">DISPENSAR</span>
      <div class="row between"><div class="row">${avatar(q.name, q.face)}<div><span class="mono">${q.special ? 'Cliente especial · +3' : 'Cliente'}</span><h2>${esc(q.name)}</h2></div></div>${btn('undo', `↶ Voltar (${S.club ? '∞' : S.undo})`, '', '', !S.last || (!S.club && !S.undo))}</div>
      <div class="split ${q.bonus ? '' : 'one'}"><div class="need"><span class="mono">Obrigatório para negociar</span>${need}</div>${bonus}</div>
      <div class="facts"><div><b>${q.label}</b><br>${q.note}</div><div><b>${q.risk ? `${ic('warn')} Suspeito` : `${ic('ok')} Confiável`}</b><br>${q.risk}% de calote${q.risk ? ' · paga metade' : ''}</div><div><b>${count} compatíveis</b><br>${count ? 'Atende ao pedido' : 'Você pode comprar um'}</div></div></article></div>
      <div class="hint">${btn('dismiss', '← Dispensar')}<span class="mono">Arraste</span>${btn('accept', 'Aceitar →', '', 'primary')}</div>
      <h3>Missões do dia</h3><div class="missions">${S.missions.list.map((m, i) => `<div class="card ${m.got ? 'done' : ''}"><b>${MISSIONS[m.t][0].replace('{n}', m.n)}</b><div class="bar"><i style="width:${m.p / m.n * 100}%"></i></div>${m.got ? '✓ Coletada' : m.p >= m.n ? btn('mission', `Coletar ${MISSIONS[m.t][3]} pistões`, i, 'lime') : `${m.p}/${m.n} · ${MISSIONS[m.t][3]} pistões`}</div>`).join('')}</div></div>`;
  },
  mercado() {
    const head = `<h1 class="market-title">Mercado de Veículos</h1>${tabs('mtab', [['mercado', `${ic('cart')} Mercado`], ['estoque', `${ic('store')} Estoque (${S.stock.length})`], ['pass', `${ic('spark')} Car Pass`]], mtab)}`;
    if (mtab === 'estoque') return head + stockView();
    if (mtab === 'pass' || mtab === 'frag') {
      const isPass = mtab === 'pass', list = CARS.filter(c => c.tag === mtab);
      return `${head}<section class="passbox"><span class="badge ok">${isPass ? 'CAR PASS' : 'FRAGMENTOS'}</span><h2 style="margin-top:10px">${isPass ? 'Carros exclusivos do Passe' : 'Carros para montar'}</h2><p>Modelos até ${money(CFG.collectionFrom)} vão para o estoque. Os mais caros e os montados com fragmentos vão direto para a coleção.</p><div class="chips"><span>${list.length} modelos</span>${isPass ? '<span>+24 fragmentos na compra</span>' : `<span>Você tem ${S.frags} fragmentos</span>`}</div>${isPass ? btn('pass', S.pass ? '✓ CarPass ativo' : `Desbloquear · R$ ${S.club ? '8,50' : '20,00'} (simulado)`, '', 'lime pill', S.pass) : ''}</section><div class="grid">${list.map(tall).join('')}</div>`;
    }
    const f = filter;
    return `${head}<div class="filterbox"><div class="row"><input id="search" aria-label="Buscar carro" placeholder="Buscar carro" value="${esc(f.q)}">${btn('filters', `${ic('filter')} Filtros`)}</div>${showFilters ? `<div class="filters"><label class="f">Marca<select data-f="brand"><option value="">Todas</option>${options([...new Set(CARS.map(c => c.brand))].sort(), f.brand)}</select></label><label class="f">Carroceria<select data-f="body"><option value="">Todas</option>${options(bodies(), f.body)}</select></label><label class="f">Preço máximo<input data-f="max" type="number" min="0" value="${esc(f.max)}"></label><label class="f">Ordem<select data-f="sort">${options([['price','Menor preço'],['high','Maior preço'],['deal','Maior desconto'],['cv','Mais potência'],['year','Mais novo']], f.sort)}</select></label><label class="f">Favoritos<br><input type="checkbox" data-f="fav" ${f.fav ? 'checked' : ''}> Mostrar só favoritos</label></div>` : ''}</div>
      <h3>Catálogo de Veículos <span class="count" id="count">${filtered().length} modelos</span></h3>
      <button class="banner" data-a="mtab" data-v="pass"><span>${ic('spark')}</span><span><b>Ver carros do CarPass</b><small>R$ 20,00, ou R$ 8,50 com o Club (simulado)</small></span>${ic('arrow')}</button>
      <button class="banner" data-a="mtab" data-v="frag"><span>💜</span><span><b>Carros de Fragmento</b><small>Veja os carros disponíveis para montar</small></span>${ic('arrow')}</button><div class="grid" id="cars">${marketCards()}</div>`;
  },
  chat() {
    const h = S.chats.find(x => x.id === chatId) || S.chats[0];
    if (!h) return `<h1>Chat</h1><p>Tenha um carro no estoque para receber interessados.</p>${btn('newchat', 'Buscar interessado', '', 'primary')}`;
    chatId = h.id; const x = S.stock.find(i => i.uid === h.uid), c = byId(x.id);
    return `<div class="row between"><h1>Chat</h1>${btn('newchat', '+ Buscar interessado', '', 'primary')}</div><div class="chat"><div>${S.chats.map(k => btn('openchat', `${avatar(k.name, (NAMES.find(n => n[0] === k.name) || [0,0])[1])}<span>${esc(k.name)}<br><small>${hn(byId(S.stock.find(i => i.uid === k.uid).id))}</small></span>`, k.id, `pick ${k.id === h.id ? 'on' : ''}`)).join('')}</div>
      <section><div class="row between"><div><h3>${esc(h.name)}</h3><small>${hn(c)} · custo ${money(x.cost)} · vale ${money(value(x))}</small></div><span class="badge ok">Paciência ${'●'.repeat(Math.max(1, h.patience))}</span></div><div class="messages" id="messages">${h.messages.map(m => `<div class="msg ${m[0] ? 'me' : ''}">${esc(m[1])}</div>`).join('')}</div>
      <div class="row" style="margin-top:10px">${btn('ask', '❓ O que importa?', '', '', h.asked)}${Object.entries(ARGUMENTS).map(([id, a]) => btn('argue', a[0], id, '', h.used.includes(id))).join('')}${btn('deal', `Aceitar ${money(h.offer)}`, '', 'lime')}</div><form id="chatform"><input name="text" autocomplete="off" maxlength="160" aria-label="Mensagem" placeholder="Ex.: faço por 64,5 mil"><button class="primary">Enviar</button></form></section></div>`;
  },
  loja() {
    const head = tabs('stab', [['loja', 'Loja'], ['equipe', 'Funcionários'], ['contas', 'Contas']], stab, 'soft');
    if (stab === 'contas') {
      const rows = billRows(), due = Date.now() >= S.billsDue;
      return `<div class="narrow">${head}<section class="hero bill"><span class="mono" style="color:#cde4de">${due ? 'Total a pagar' : 'Total pago no ciclo'}</span><h1>${money(due ? billTotal() : S.billsPaid)}</h1>${btn('paybills', due ? 'Pagar contas' : '✓ Contas em dia', '', 'lime pill wide', !due || S.cash < billTotal())}<p>${late() ? '⚠️ Loja em atraso' : due ? `Pague até ${when(S.billsDue + 12 * HOUR)}` : `Próximo ciclo em ${when(S.billsDue)}`}</p></section><div class="bills">${BILLS.map((b, i) => `<div class="card"><span style="font-size:22px">${b[0]}</span><h3>${b[1]}</h3><small>${b[2]}</small><br><b>${money(rows[i])}</b></div>`).join('')}</div><p class="muted">Cada pagamento cobre 24 h. Após 12 h de atraso, o lucro cai pela metade e aparecem mais caloteiros.</p></div>`;
    }
    if (stab === 'equipe') return `<div class="narrow">${head}<section class="hero"><h1>Vendedores</h1><span class="lock">EXCLUSIVO DO CLUB</span><p>Contrate até quatro. Cada turno dura uma hora e continua com o jogo fechado; as vendas são calculadas quando você volta.</p>${S.club ? `<div class="staff">${STAFF.map(([n, face], i) => { const p = S.staff.find(k => k.i === i), on = p && p.until > Date.now(); return `<div class="card">${avatar(n, face)}<h3>${n}</h3>${p ? `<small>Nível ${p.level} · ${on ? `trabalhando até ${when(p.until)}` : 'disponível'}</small>${btn('shift', on ? 'Trabalhando' : 'Iniciar turno · R$ 3.000', i, 'lime wide', on || S.cash < 3000)}${p.level < 3 ? btn('train', `Treinar · ${money(p.level * 30000)}`, i, 'wide dark', S.cash < p.level * 30000) : ''}` : btn('hire', 'Contratar · R$ 40 mil', i, 'lime wide', S.cash < 40000)}</div>`; }).join('')}</div>` : btn('club', 'Simular Club por R$ 12,90', '', 'lime')}</section><section class="card" style="margin-top:14px"><h1>⚖️ Jurídico</h1><p>O advogado recupera em até 4 horas os 50% que o cliente não pagou.</p>${S.lawyer ? `<b>✓ Contratado · ${S.cases.length} cobrança(s) em andamento</b>` : btn('lawyer', S.club ? 'Contratar · R$ 60 mil' : 'Liberar com o Club', '', 'primary', S.club && S.cash < 60000)}</section></div>`;
    const item = (t, text, a, v, label, off = false) => `<article class="card"><h2>${t}</h2><p>${text}</p>${btn(a, label, v, 'primary wide', off)}</article>`;
    return `<div class="narrow">${head}<p class="speech"><b>Modo simulação:</b> nenhum pagamento real acontece aqui.</p><div class="grid">${item('🔩 1.000 Pistões','Pacote inicial','fake','p1000','Simular R$ 4,90')}${item('🔩 5.000 Pistões','Pacote grande','fake','p5000','Simular R$ 14,90')}${item('✨ CarPass','Modelos exclusivos e 24 fragmentos.','pass','',S.pass ? 'Ativo' : 'Desbloquear',S.pass)}${item('📄 5 IPVAs',`+15 pontos na chance. Você tem ${S.ipva}.`,'spend','ipva','100 pistões',S.pist < 100)}${item('🚀 3 Super Lucros',`Você tem ${S.boost}.`,'spend','boost','180 pistões',S.pist < 180)}${item('🧰 Caixa premiada','Dinheiro e pistões.','spend','box','150 pistões',S.pist < 150)}${item('💜 2 Fragmentos',`Você tem ${S.frags}.`,'spend','frags','400 pistões',S.pist < 400)}</div></div>`;
  },
  club() { return `<section class="club pad"><span class="mono">Modo simulação</span><h1>Garagem Club</h1><ul><li>✓ Vendas e “Voltar” ilimitados</li><li>✓ Equipe de vendedores</li><li>✓ Jurídico contra calotes</li><li>✓ Até 25 conversas no Chat</li><li>✓ 30.000 pistões e 6 fragmentos</li><li>✓ Super Lucro 2×</li><li>✓ Pista de prêmios premium</li><li>✓ Desconto no CarPass</li></ul>${S.club ? '<h3>✓ Você é membro</h3>' : btn('fake', 'Simular adesão por R$ 12,90', 'club', 'lime')}</section>`; },
  eventos() { return `<h1>Eventos</h1><p>Disputa contra bots. O prêmio entra no caixa quando o período termina.</p><div class="grid">${Object.entries(COMPS).map(([id, e]) => `<article class="card event"><h2>${e.title}</h2><p>${e.text}</p>${standings(id).map((x, i) => `<div class="line"><span>${i + 1}º ${esc(x[0])}<br>${x[1]} vendas</span><b>${e.prizes[i] ? money(e.prizes[i]) : ''}</b></div>`).join('')}</article>`).join('')}</div>`; },
  ranking() { return `<h1>Ranking</h1><p>Patrimônio, com adversários simulados.</p>${[['Garagem Sul',9e7],['NinaMotors',3.2e7],['TurboLéo',6.4e6],['Dudu V8',1.6e6],['Lia Garage',240000],['Você',worth()]].sort((a, b) => b[1] - a[1]).map((r, i) => `<div class="item"><b>${i + 1}º ${r[0]}</b><span>${money(r[1])}</span></div>`).join('')}`; },
  wrapped() { const b = Object.entries(S.brands).sort((a, b) => b[1] - a[1])[0]; return `<h1>Seu Wrapped</h1><div class="grid">${[['Vendas',S.sold],['Resultado total',money(S.profit)],['Melhor venda',money(S.best)],['Calotes',S.defaults],['Marca favorita',b ? esc(b[0]) : 'Nenhuma'],['Na coleção',S.collection.length]].map(x => `<article class="card event"><p>${x[0]}</p><h1>${x[1]}</h1></article>`).join('')}</div>`; },
  config() { return `<h1>Configurações</h1><p>O progresso fica salvo somente neste navegador.</p>${btn('reset', 'Apagar progresso', '', 'danger')}`; },
  admin:adminView
};
function stockView() {
  const mine = (x, col) => {
    const c = byId(x.id);
    return `<article class="card carcard">${photo(c)}<div class="brand">${esc(c.brand)}</div><h3>${esc(c.model)}</h3><p>Custo ${money(x.cost)}<br>Vale <b>${money(value(x))}</b></p>${col ? (direct(c) ? '<span class="badge ok">Exclusivo da coleção</span>' : btn('tostock', 'Mover para o estoque', x.uid, 'wide')) : `<div class="mini">${Object.entries(SERVICES).map(([k, s]) => { const done = (x.prep || []).includes(k), cost = round(price(c) * s[1]); return btn('prep', done ? `✓ ${s[0]}` : `${s[0]}<br>${money(cost)}`, `${x.uid}|${k}`, '', done || S.cash < cost); }).join('')}${btn('tocollection', '⭐ Coleção', x.uid)}</div>${btn('quick', `Venda rápida ${money(round(value(x) * .92))}`, x.uid, 'primary wide')}`}</article>`;
  };
  return `<div class="row">${Object.entries(THEMES).map(([id, t]) => btn('theme', `${t[2] && !S.club ? '🔒 ' : ''}${t[0]}`, id, S.theme === id ? 'primary' : '')).join('')}</div><div class="garage" style="background:${THEMES[S.theme][1]}">${S.stock.length ? `<div class="grid">${S.stock.map(x => mine(x)).join('')}</div>` : `<div class="card"><h2>Seu pátio está vazio</h2>${btn('mtab', 'Ver Mercado', 'mercado', 'primary')}</div>`}</div><h2>Minha coleção</h2>${S.collection.length ? `<div class="grid">${S.collection.map(x => mine(x, true)).join('')}</div>` : '<p>Guarde aqui os carros que você não quer vender.</p>'}`;
}

/* ---------- Painel administrativo ---------- */
const RES = { cash:'Caixa (R$)', pist:'Pistões', frags:'Fragmentos', trophies:'Troféus', ipva:'IPVAs', boost:'Super Lucros', undo:'Usos de Voltar' };
const RULES = { chanceBonus:'Bônus na chance de fechar (pontos)', riskMult:'Multiplicador de calote', specialRate:'Clientes especiais (%)', volatility:'Variação do mercado (%)', billsMult:'Multiplicador das contas', dailyLimit:'Vendas por dia sem Club', collectionFrom:'Direto à coleção acima de (R$)' };
function adminView() {
  const head = `<h1>Painel administrativo</h1>${tabs('atab', [['valores', 'Valores'], ['modelos', 'Modelos'], ['recursos', 'Recursos'], ['regras', 'Regras'], ['publicar', 'Publicar']], atab)}`;
  const field = (n, label, v, type = 'text', more = '') => `<label class="f">${label}<input name="${n}" type="${type}" value="${esc(v ?? '')}" ${more}></label>`;
  if (atab === 'recursos') return `${head}<form id="resform" class="form">${Object.entries(RES).map(([k, t]) => field(k, t, S[k], 'number', 'min="0" step="1" required')).join('')}<label class="full"><input type="checkbox" name="club" ${S.club ? 'checked' : ''}> Club ativo</label><label class="full"><input type="checkbox" name="pass" ${S.pass ? 'checked' : ''}> CarPass ativo</label><button class="primary full">Salvar recursos</button></form>`;
  if (atab === 'regras') return `${head}<form id="cfgform" class="form">${Object.entries(RULES).map(([k, t]) => field(k, t, CFG[k], 'number', `step="any" required ${k === 'chanceBonus' ? '' : 'min="0"'}`)).join('')}<button class="primary full">Salvar regras</button></form>`;
  if (atab === 'publicar') return `${head}<p>As mudanças valem só neste navegador. Para que todos vejam seus modelos, valores e regras, baixe <b>custom.js</b> e envie para a mesma pasta do jogo no GitHub.</p><div class="row">${btn('export', 'Baixar custom.js', '', 'primary')}<label class="card">Importar custom.js <input type="file" id="importfile" accept=".js,.json"></label>${btn('adminreset', 'Restaurar catálogo e regras', '', 'danger')}</div>`;
  if (atab === 'modelos') {
    const c = editing ? (byId(editing) || {}) : {}, sp = c.specs || BASE_SPECS[c.id] || [];
    return `${head}<div class="adminsplit"><form id="carform" class="form"><h2 class="full">${c.id ? `Editar ${hn(c)}` : 'Adicionar modelo'}</h2>${field('brand','Marca',c.brand,'text','required')}${field('model','Modelo',c.model,'text','required')}${field('year','Ano',c.year,'number','min="1886" max="2100" required')}${field('cv','Potência (cv)',c.cv,'number','min="1" required')}${field('body','Carroceria',c.body,'text','required list="bodies"')}<datalist id="bodies">${options(bodies())}</datalist>${field('price','Preço base (R$)',c.price,'number','min="1000" required')}<label class="f">Categoria<select name="tag">${options([['','Mercado comum'],['pop','Popular'],['pass','CarPass'],['frag','Fragmentos']], c.tag || '')}</select></label>${field('frag','Fragmentos necessários',c.frag || 6,'number','min="1"')}<div class="full">${field('img','URL da imagem, página File: da Wikimedia ou img/carro.png', c.img || (c.file ? `${WIKI}File:${encodeURIComponent(c.file)}` : ''))}</div><div class="full">${field('source','URL de referência',c.source)}</div>${field('author','Autor da foto',c.author)}${field('license','Licença',c.license)}<label class="full"><input type="checkbox" name="cut" ${c.cut ? 'checked' : ''}> A imagem é um recorte transparente ou de estúdio</label><details class="full"><summary>Ficha técnica</summary><div class="form">${SPEC_LABELS.map((l, i) => field(`sp${i}`, l, sp[i])).join('')}</div></details><button class="primary full">Salvar modelo</button>${editing ? btn('editcar', 'Cancelar edição', '', 'full') : ''}</form><aside><h3>Prévia</h3><div id="preview">${c.id ? photo(c) : '<p>Preencha a imagem para ver.</p>'}</div></aside></div>`;
  }
  return `${head}<div class="row" style="margin-bottom:12px"><input id="adj" type="number" value="5" style="width:110px" aria-label="Percentual">${btn('adjust', 'Aplicar % a todos', '', 'primary')}${btn('shuffle', 'Sortear novo mercado')}</div><div class="tablewrap"><table><thead><tr><th>Modelo</th><th>Preço base</th><th>Variação %</th><th>Visível</th><th>Ações</th></tr></thead><tbody>${ALL.map(c => `<tr><td>${hn(c)}</td><td><input type="number" min="1000" data-price="${esc(c.id)}" value="${c.price}" aria-label="Preço de ${hn(c)}"></td><td><input type="number" min="-90" max="500" step="0.1" data-trend="${esc(c.id)}" value="${(((S.trends[c.id] || 0) * 100) || 0).toFixed(1)}" aria-label="Variação de ${hn(c)}"></td><td><input type="checkbox" data-show="${esc(c.id)}" ${c.hidden ? '' : 'checked'} aria-label="Mostrar ${hn(c)}"></td><td>${btn('editcar', 'Editar', c.id)} ${A.cars.some(k => k.id === c.id) ? btn('delcar', 'Apagar', c.id, 'danger') : ''}</td></tr>`).join('')}</tbody></table></div>`;
}
function saveAdmin() { if (!write(ADMIN_KEY, A)) toast('Não foi possível salvar as alterações.'); buildCatalog(); repair(); save(); }
const setEdit = (id, data) => { A.edits[id] = { ...(A.edits[id] || {}), ...data }; saveAdmin(); };
function readCar(form) {
  const d = Object.fromEntries(new FormData(form)); d.cut = !!(form.elements.cut && form.elements.cut.checked);
  d.specs = SPEC_LABELS.map((_, i) => { const v = (d[`sp${i}`] || '').trim(); delete d[`sp${i}`]; return v; });
  for (const k of ['brand','model','body','img','source','author','license']) d[k] = (d[k] || '').trim();
  const pageHit = d.img.match(/\/wiki\/(?:File|Ficheiro|Arquivo):([^?#]+)/i); d.file = '';
  if (pageHit) { try { d.file = decodeURIComponent(pageHit[1]); } catch { d.file = pageHit[1]; } d.img = ''; }
  return d;
}
function render() {
  rescue(); shell(); $('#main').innerHTML = views[page] ? views[page]() : views.vendas();
  if (page === 'vendas') { const el = $('#client'); if (el) enableDrag(el); }
  const m = $('#messages'); if (m) m.scrollTop = m.scrollHeight;
  save();
}

/* ---------- Janelas ---------- */
function sheet(id) {
  const c = byId(id); if (!c) return;
  const sp = c.specs || BASE_SPECS[c.id] || [];
  const rows = [...sp.map((v, i) => [SPEC_LABELS[i], v]).filter(r => r[1]), ['Potência', `${c.cv} cv`], ['Ano', c.year], ['Carroceria', c.body]];
  modal(`<div class="sheet pad"><span class="mono">${esc(c.brand)}</span><h2>${esc(c.model)}</h2>${photo(c)}<div class="row between" style="margin:14px 0"><small>PREÇO NO JOGO</small><span class="bigprice">${money(price(c))}</span></div>${buyButton(c, 'amber wide')}<div class="sheetgrid">${rows.map(r => `<div class="${r[0] === 'Motor' ? 'full' : ''}"><small>${r[0]}</small>${esc(r[1])}</div>`).join('')}</div></div>`, 'small');
}
function palette(q = '') {
  const t = q.toLowerCase(), found = q ? CARS.filter(c => name(c).toLowerCase().includes(t)).slice(0, 8).map(c => btn('sheet', `🚗 ${hn(c)} · ${money(price(c))}`, c.id)) : [];
  return [...PAGES.filter(p => p[2] && p[2].toLowerCase().includes(t)).map(p => btn('jump', `${p[1]} ${p[2]}`, p[0])), ...found].join('') || '<p>Nada encontrado.</p>';
}
function openNegotiation(uid) {
  const list = S.stock.filter(x => fits(S.client, byId(x.id)));
  if (!list.length) {
    const cars = CARS.filter(c => canStock(c) && fits(S.client, c) && price(c) <= S.cash).slice(0, 6);
    return modal(`<div class="pad"><h2>Nenhum compatível no estoque</h2><p>${cars.length ? 'Compre um destes e continue:' : 'Nenhum carro liberado atende ao pedido e cabe no seu caixa.'}</p>${cars.map(c => btn('buyneg', `${photo(c)}<span>${hn(c)}<br>${money(price(c))}</span>`, c.id, 'pick')).join('')}</div>`);
  }
  const x = list.find(i => i.uid === uid) || list.find(i => bonusHit(S.client, byId(i.id))) || list[0];
  N = { uid:x.uid, price:round(value(x) * 1.08), ipva:false, boost:false, speech:'', counter:0 };
  drawNegotiation();
}
function drawNegotiation() {
  const q = S.client, list = S.stock.filter(x => fits(q, byId(x.id))), p = value(S.stock.find(x => x.uid === N.uid));
  modal(`<div class="neg"><div class="pad"><h2>${esc(q.name)}</h2><span class="badge ${q.risk ? 'down' : 'ok'}">Calote: ${q.risk}%</span> <span class="badge ok">Paciência ${'●'.repeat(Math.max(1, q.patience))}</span><div class="stock">${list.map(x => { const c = byId(x.id); return btn('choose', `${photo(c)}<span>${hn(c)} ${bonusHit(q, c) ? `<span class="badge ok">+${q.bonus.pct}%</span>` : ''}<br><small>Custo ${money(x.cost)} · vale ${money(value(x))}</small></span>`, x.uid, `pick ${x.uid === N.uid ? 'on' : ''}`); }).join('')}</div>${N.speech ? `<div class="speech">💬 “${esc(N.speech)}” ${btn('counter', `Aceitar ${money(N.counter)}`, '', 'lime')}</div>` : ''}<div class="offer" id="offer"></div><input id="slider" aria-label="Valor da proposta" type="range" min="${round(p * .85)}" max="${round(p * 1.4)}" step="100" value="${N.price}"><label class="option"><input id="ipva" type="checkbox" ${N.ipva ? 'checked' : ''} ${S.ipva ? '' : 'disabled'}><span><b>IPVA pago (${S.ipva})</b><br><small>+15 pontos na chance</small></span></label><label class="option"><input id="boost" type="checkbox" ${N.boost ? 'checked' : ''} ${S.boost ? '' : 'disabled'}><span><b>Super Lucro (${S.boost})</b><br><small>${S.club ? 'Dobra' : 'Aumenta em 50%'} o lucro</small></span></label></div><aside class="side"><span class="mono">Chance de fechar</span><div class="chance" id="chance"></div><div class="bar"><i id="chancebar"></i></div><p>Lucro potencial<br><b id="gain"></b></p>${btn('propose', 'Fazer proposta →', '', 'lime wide')}</aside></div>`);
  updateNegotiation();
}
function updateNegotiation() {
  const v = chance(), x = S.stock.find(i => i.uid === N.uid);
  $('#offer').textContent = money(N.price); $('#chance').textContent = `${v}%`;
  $('#chancebar').style.width = `${v}%`; $('#gain').textContent = money(N.price - x.cost);
}
function finish(amount) {
  const ok = sell(N.uid, amount, { risk:S.client.risk, special:S.client.special, boost:N.boost });
  closeModal();
  if (ok) { S.last = null; nextClient(); }
  render();
}

/* ---------- Chat ---------- */
const reply = (h, text, me = 0) => h.messages.push([me, text]);
function impatient(h, text) {
  if (--h.patience <= 0) { toast(`${h.name} desistiu.`); S.chats = S.chats.filter(x => x !== h); chatId = null; }
  else reply(h, text);
}
function chatSale(h, amount) { if (sell(h.uid, amount, { chat:true })) render(); }
function parseMoney(text) {
  const m = text.toLowerCase().match(/(\d[\d.]*)(?:,(\d+))?\s*(milh(?:ão|ões|oes|ao)|mil|mi|k)?/); if (!m) return 0;
  const whole = /^\d{1,3}(\.\d{3})+$/.test(m[1]) ? m[1].replace(/\./g, '') : m[1];
  let n = parseFloat(m[2] ? `${whole.replace(/\./g, '')}.${m[2]}` : whole);
  if (m[3]) n *= m[3] === 'mil' || m[3] === 'k' ? 1000 : 1e6; else if (n < 1000) n *= 1000;
  return Math.round(n);
}
function chatText(text) {
  const h = S.chats.find(x => x.id === chatId); if (!h || !text.trim()) return;
  reply(h, text.trim(), 1); const n = parseMoney(text);
  if (!n) reply(h, 'Entendi. Mas qual valor você consegue fazer?');
  else if (n <= h.max) return chatSale(h, n);
  else {
    h.offer = Math.max(h.offer, round(h.offer + (h.max - h.offer) * rand(.35, .7)));
    impatient(h, n > h.max * 1.2 ? `Aí ficou longe. Chego a ${money(h.offer)}.` : `Está quase! Que tal ${money(h.offer)}?`);
  }
  render();
}

/* ---------- Prêmios e compras simuladas ---------- */
const rewardText = r => [r.cash && money(r.cash), r.pist && `${r.pist} pistões`, r.ipva && `${r.ipva} IPVAs`, r.frags && `${r.frags} fragmentos`, r.box && 'Caixa premiada', r.car && hn(byId(r.car))].filter(Boolean).join(' + ');
function trackModal() {
  const cell = (r, i, vip) => {
    const key = `${vip}-${i}`, left = r[0] - S.trophies;
    const b = S.claimed.includes(key) ? btn('', '✓ Recebido', '', 'wide', true)
      : left > 0 ? btn('', `🔒 Faltam ${left}`, '', 'wide', true)
      : vip && !S.club ? btn('club', 'Liberar com Club', '', 'primary wide') : btn('claim', 'Coletar', key, 'primary wide');
    return `<div class="card ${vip ? 'vip' : ''}"><small>${vip ? '👑 CLUB' : 'GRÁTIS'}</small><h3>${rewardText(r[vip + 1])}</h3>${b}</div>`;
  };
  modal(`<div class="challenge pad"><h1>Pistas de prêmios</h1>🏆 ${S.trophies} troféus · venda +1 · cliente especial +3</div><div class="pad">${TRACK.map((r, i) => `<div class="track">${cell(r, i, 0)}<b>🏆<br>${r[0]}</b>${cell(r, i, 1)}</div>`).join('')}</div>`);
}
function drawCrate() {
  const r = RARITIES[crate.level], done = crate.taps >= 3;
  modal(`<div class="crate pad"><h2>Caixa Garagem</h2><b style="color:${r[3]}">${r[0]}</b><br><button class="${crate.taps ? 'shake' : ''}" data-a="tap" aria-label="Abrir caixa" ${done ? 'disabled' : ''}>🧰</button>${done ? `<h2>${money(r[1])} + ${r[2]} pistões</h2>${btn('collect', 'Coletar prêmio', '', 'amber wide')}` : `<p>Faltam ${3 - crate.taps} toque(s)</p>`}</div>`, 'small');
}
const openCrate = () => { crate = { taps:0, level:0 }; drawCrate(); };
const clubModal = () => modal(views.club());
function pix(id) {
  const cost = { club:'12,90', pass:S.club ? '8,50' : '20,00', p1000:'4,90', p5000:'14,90' }[id];
  modal(`<div class="pad"><h2>Pix simulado</h2><div class="offer">R$ ${cost}</div><p>Não há cobrança, chave Pix nem coleta de dados.</p>${btn('paid', 'Simular pagamento aprovado', id, 'primary wide')}</div>`, 'small');
}

/* ---------- Ações ---------- */
const stockItem = v => S.stock.find(x => x.uid === +v);
function move(v, from, to) {
  const i = S[from].findIndex(x => x.uid === +v);
  if (i < 0) return;
  S[to].push(S[from].splice(i, 1)[0]);
  S.chats = S.chats.filter(h => S.stock.some(x => x.uid === h.uid));
  render();
}
const act = {
  go(v) { page = v; render(); scrollTo(0, 0); },
  jump(v) { closeModal(); act.go(v); },
  close:closeModal, club:clubModal, track:trackModal, sheet,
  palette() { modal(`<div class="pad palette"><h2>Buscar</h2><input id="cmd" aria-label="Buscar" placeholder="Carro ou tela"><div id="results">${palette()}</div></div>`, 'small'); $('#cmd').focus(); },
  mtab(v) { mtab = v; render(); }, stab(v) { stab = v; render(); }, atab(v) { atab = v; render(); },
  bills() { stab = 'contas'; act.go('loja'); }, filters() { showFilters = !showFilters; render(); },
  dismiss() {
    if (leaving) return; leaving = true;
    const el = $('#client');
    if (el) { el.classList.add('leave'); el.style.transform = 'translateX(-120%) rotate(-18deg)'; }
    setTimeout(() => { leaving = false; S.last = S.client; nextClient(); render(); }, 260);
  },
  accept() { if (!leaving) openNegotiation(); },
  undo() { if (!S.last || (!S.club && !S.undo)) return; if (!S.club) S.undo--; S.client = S.last; S.last = null; render(); },
  fav(id) { S.fav = S.fav.includes(id) ? S.fav.filter(x => x !== id) : [...S.fav, id]; render(); },
  buy(id) {
    const c = byId(id); if (!c) return;
    const cost = c.tag === 'frag' ? 0 : price(c), collection = direct(c);
    if (c.tag === 'frag') { if (S.frags < c.frag) return; S.frags -= c.frag; }
    else { if ((c.tag === 'pass' && !S.pass) || S.cash < cost) return; S.cash -= cost; }
    addCar(id, cost, collection); bump('buy'); closeModal();
    toast(`${name(c)} foi para ${collection ? 'a coleção' : 'o estoque'}.`); render();
  },
  buyneg(id) {
    const c = byId(id); if (!c) return;
    const cost = price(c);
    if (S.cash < cost || !canStock(c)) return;
    S.cash -= cost; const x = addCar(id, cost); bump('buy'); render(); openNegotiation(x.uid);
  },
  choose(v) { N = { ...N, uid:+v, price:round(value(stockItem(v)) * 1.08), speech:'', counter:0 }; drawNegotiation(); },
  propose() {
    const ok = Math.random() * 100 < chance();
    if (N.ipva) { S.ipva--; N.ipva = false; }
    if (ok) return finish(N.price);
    if (--S.client.patience <= 0) { toast(`${S.client.name} encerrou a conversa.`); closeModal(); nextClient(); return render(); }
    N.counter = Math.min(N.price, round(reference(S.client, stockItem(N.uid)) * rand(.94, 1)));
    N.speech = pick(['Gostei do carro, mas esse valor pesa.','Vi um parecido por menos. Vamos ajustar?','Estou perto de fechar, me ajuda no preço.']);
    save(); drawNegotiation();
  },
  counter() { finish(N.counter); },
  quick(v) { const x = stockItem(v); if (x) { sell(x.uid, round(value(x) * .92)); render(); } },
  prep(v) {
    const [uid, k] = v.split('|'), x = stockItem(uid); if (!x || !SERVICES[k]) return;
    const cost = round(price(byId(x.id)) * SERVICES[k][1]);
    if (S.cash < cost || (x.prep || []).includes(k)) return;
    S.cash -= cost; x.cost += cost; x.prep = [...(x.prep || []), k]; bump('prep'); render();
  },
  tocollection(v) { move(v, 'stock', 'collection'); }, tostock(v) { move(v, 'collection', 'stock'); },
  theme(id) { if (THEMES[id][2] && !S.club) return clubModal(); S.theme = id; render(); },
  newchat() {
    if (!S.stock.length) return toast('Compre um carro primeiro.');
    if (S.chats.length >= (S.club ? 25 : 3)) return toast('Sua lista de conversas está cheia.');
    const x = pick(S.stock), offer = round(value(x) * rand(.88, .98));
    const h = { id:S.nextId++, uid:x.uid, name:pick(NAMES)[0], profile:int(0, 2), max:round(value(x) * rand(1.03, 1.18)), offer, patience:4, asked:false, used:[], messages:[[0, `Oi! O ${name(byId(x.id))} ainda está disponível? Pensei em ${money(offer)}.`]] };
    S.chats.push(h); chatId = h.id; render();
  },
  openchat(v) { chatId = +v; render(); },
  ask() { const h = S.chats.find(x => x.id === chatId); h.asked = true; reply(h, 'O que é mais importante para você?', 1); reply(h, PROFILES[h.profile].hint); render(); },
  argue(id) {
    const h = S.chats.find(x => x.id === chatId); h.used.push(id); reply(h, ARGUMENTS[id][1], 1);
    if (PROFILES[h.profile].likes === id) { h.max = round(h.max * 1.05); h.offer = round(h.offer * 1.04); reply(h, `Era isso que eu queria ouvir. Subo para ${money(h.offer)}.`); }
    else impatient(h, 'Certo, mas isso não pesa muito para mim.');
    render();
  },
  deal() { const h = S.chats.find(x => x.id === chatId); chatSale(h, h.offer); },
  paybills() { const t = billTotal(); if (Date.now() < S.billsDue || S.cash < t) return; S.cash -= t; S.billsPaid = t; S.billsDue = Date.now() + DAY; render(); },
  hire(v) { if (!S.club || S.cash < 40000 || S.staff.some(p => p.i === +v)) return; S.cash -= 40000; S.staff.push({ i:+v, level:1, until:0, next:0 }); render(); },
  shift(v) { const p = S.staff.find(k => k.i === +v); if (!p || S.cash < 3000 || p.until > Date.now()) return; S.cash -= 3000; p.until = Date.now() + HOUR; p.next = Date.now() + (12 - p.level * 2) * 6e4; render(); },
  train(v) { const p = S.staff.find(k => k.i === +v); if (!p) return; const cost = p.level * 30000; if (p.level >= 3 || S.cash < cost) return; S.cash -= cost; p.level++; render(); },
  lawyer() { if (!S.club) return clubModal(); if (S.cash < 60000) return; S.cash -= 60000; S.lawyer = true; render(); },
  mission(v) { const m = S.missions.list[+v]; if (!m || m.got || m.p < m.n) return; m.got = true; S.pist += MISSIONS[m.t][3]; render(); },
  fake:pix,
  pass() { if (!S.pass) pix('pass'); },
  paid(id) {
    if (id === 'club' && !S.club) { S.club = true; S.pist += 30000; S.frags += 6; }
    if (id === 'pass' && !S.pass) { S.pass = true; S.frags += 24; }
    if (id === 'p1000') S.pist += 1000;
    if (id === 'p5000') S.pist += 5000;
    closeModal(); toast('Compra simulada aprovada.'); render();
  },
  spend(id) {
    const cost = { ipva:100, boost:180, box:150, frags:400 }[id];
    if (S.pist < cost) return;
    S.pist -= cost;
    if (id === 'ipva') S.ipva += 5;
    if (id === 'boost') S.boost += 3;
    if (id === 'frags') S.frags += 2;
    render(); if (id === 'box') openCrate();
  },
  claim(key) {
    const [vip, i] = key.split('-').map(Number), row = TRACK[i];
    if (!row || S.claimed.includes(key) || S.trophies < row[0] || (vip && !S.club)) return;
    const r = row[vip + 1]; S.claimed.push(key);
    ['cash','pist','ipva','frags'].forEach(k => { S[k] += r[k] || 0; });
    if (r.car) addCar(r.car, 0, true);
    render();
    if (r.box) openCrate(); else trackModal();
  },
  tap() { if (!crate || crate.taps >= 3) return; crate.taps++; if (crate.level < 3 && Math.random() < .38) crate.level++; drawCrate(); },
  collect() { if (!crate || crate.taps < 3) return; const r = RARITIES[crate.level]; S.cash += r[1]; S.pist += r[2]; closeModal(); render(); },

  /* --- Painel administrativo --- */
  adjust() {
    const pct = +($('#adj') || {}).value || 0;
    ALL.forEach(c => setEdit(c.id, { price:Math.max(1000, round(c.price * (1 + pct / 100))) }));
    toast(`Preços ajustados em ${pct}%.`); render();
  },
  shuffle() { newTrends(); render(); toast('Novo mercado sorteado.'); },
  editcar(v) { editing = v && byId(v) ? v : null; render(); },
  delcar(v) { A.cars = A.cars.filter(c => c.id !== v); delete A.edits[v]; editing = null; saveAdmin(); render(); toast('Modelo apagado.'); },
  export() {
    const body = `window.CUSTOM = ${JSON.stringify(A, null, 2)};\n`;
    try {
      const url = URL.createObjectURL(new Blob([body], { type:'text/javascript' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'custom.js'; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast('custom.js gerado.');
    } catch { toast('Não foi possível gerar o arquivo aqui.'); }
  },
  adminreset() { if (confirm('Restaurar catálogo e regras originais?')) { A = adminData(null); editing = null; write(ADMIN_KEY, A); buildCatalog(); repair(); render(); } },
  reset() { if (confirm('Apagar todo o progresso?')) { S = fresh(); rollover(); repair(); chatId = null; page = 'vendas'; closeModal(); render(); } }
};

/* ---------- Formulários ---------- */
document.addEventListener('click', e => {
  if (e.target.id === 'modal' && !crate) return closeModal();
  const b = e.target.closest('[data-a]');
  if (b && !b.disabled && act[b.dataset.a]) act[b.dataset.a](b.dataset.v);
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'adj') return;
  if (t.id === 'slider') { N.price = +t.value; updateNegotiation(); }
  else if (t.id === 'search') { filter.q = t.value; const g = $('#cars'); if (g) g.innerHTML = marketCards(); const n = $('#count'); if (n) n.textContent = `${filtered().length} modelos`; }
  else if (t.id === 'cmd') { const r = $('#results'); if (r) r.innerHTML = palette(t.value); }
  else if (t.dataset.f === 'max') { filter.max = t.value; const g = $('#cars'); if (g) g.innerHTML = marketCards(); }
  else if (t.dataset.trend !== undefined) { S.trends[t.dataset.trend] = (+t.value || 0) / 100; save(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'ipva' || t.id === 'boost') { N[t.id] = t.checked; updateNegotiation(); }
  else if (t.dataset.f === 'brand' || t.dataset.f === 'body' || t.dataset.f === 'sort') { filter[t.dataset.f] = t.value; render(); }
  else if (t.dataset.f === 'fav') { filter.fav = t.checked; const g = $('#cars'); if (g) g.innerHTML = marketCards(); }
  else if (t.dataset.price !== undefined) { const c = byId(t.dataset.price); if (c) setEdit(c.id, { price:+t.value || 1000 }); }
  else if (t.dataset.show !== undefined) { const c = byId(t.dataset.show); if (c) { setEdit(c.id, { hidden:t.checked ? 0 : 1 }); } }
  else if (t.id === 'importfile' && t.files && t.files[0]) {
    const f = t.files[0], r = new FileReader();
    r.onload = () => {
      try {
        const txt = String(r.result), i = txt.indexOf('{'), j = txt.lastIndexOf('}');
        A = adminData(JSON.parse(txt.slice(i, j + 1)));
        saveAdmin(); editing = null; render(); toast('custom.js importado.');
      } catch { toast('Esse arquivo não é um custom.js válido.'); }
    };
    r.readAsText(f);
  }
});
document.addEventListener('submit', e => {
  const f = e.target;
  if (f.id === 'chatform') { e.preventDefault(); chatText(f.elements.text.value); }
  else if (f.id === 'carform') {
    e.preventDefault();
    const d = readCar(f);
    if (!['','pop','pass','frag'].includes(d.tag)) d.tag = '';
    if (editing && byId(editing)) {
      if (A.cars.some(c => c.id === editing)) Object.assign(A.cars.find(c => c.id === editing), d);
      else setEdit(editing, d);
      toast('Modelo atualizado.');
    } else {
      d.id = `u${Date.now().toString(36)}${int(100, 999)}`;
      A.cars.push(d); editing = d.id; toast('Modelo adicionado.');
    }
    saveAdmin(); render();
  } else if (f.id === 'resform') {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f));
    Object.keys(RES).forEach(k => { S[k] = Math.max(0, Math.round(+d[k] || 0)); });
    S.club = !!f.elements.club.checked; S.pass = !!f.elements.pass.checked;
    save(); toast('Recursos salvos.'); render();
  } else if (f.id === 'cfgform') {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f));
    Object.entries(RULES).forEach(([k]) => { if (Number.isFinite(+d[k])) A.cfg[k] = +d[k]; });
    saveAdmin(); toast('Regras salvas.'); render();
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !crate) return closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); return act.palette(); }
  if (page !== 'vendas' || $('#modal').innerHTML || e.repeat) return;
  if (e.key === 'ArrowLeft') act.dismiss();
  if (e.key === 'ArrowRight') act.accept();
});
function enableDrag(el) {
  let start = null, dx = 0;
  const yes = el.querySelector('.stamp.yes'), no = el.querySelector('.stamp.no');
  el.onpointerdown = e => { if (!e.target.closest('button,a')) { start = e.clientX; dx = 0; el.classList.remove('back'); el.setPointerCapture(e.pointerId); } };
  el.onpointermove = e => {
    if (start === null) return;
    dx = e.clientX - start;
    el.style.transform = `translateX(${dx}px) rotate(${dx / 35}deg)`;
    if (yes) yes.style.opacity = clamp(dx / 110, 0, 1);
    if (no) no.style.opacity = clamp(-dx / 110, 0, 1);
  };
  el.onpointerup = () => {
    if (start === null) return;
    start = null;
    if (yes) yes.style.opacity = 0;
    if (no) no.style.opacity = 0;
    if (dx > 110) return act.accept();
    if (dx < -110) return act.dismiss();
    el.classList.add('back'); el.style.transform = '';
  };
  el.onpointercancel = () => { start = null; if (yes) yes.style.opacity = 0; if (no) no.style.opacity = 0; el.style.transform = ''; };
}

/* ---------- Início e relógio ---------- */
rollover(); repair(); render();
setInterval(() => {
  const a = rollover(), b = work();
  if (a || b) { save(); if (!$('#modal').innerHTML && page !== 'chat') render(); }
}, 20000);
