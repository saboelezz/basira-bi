document.documentElement.classList.add('js');
const AR = document.documentElement.lang === 'ar', RTL = document.documentElement.dir === 'rtl';
addEventListener('DOMContentLoaded', () => {
menu();
topbar();
ahead();
check();
document.querySelectorAll('[role=tablist]').forEach(stories);
model();
deck();
explore();
openTarget();
addEventListener('hashchange', openTarget);
tooltips();
intake();
remark();
spread();
shelf();
services();
printer();
const field = document.getElementById('ledger'), phone = matchMedia('(max-width:640px),(max-width:900px) and (max-height:500px)');
if (field && !phone.matches) lens(field);
else if (field) phone.addEventListener('change', () => lens(field), { once: true });
});
function menu() {
const b = document.querySelector('.menu'), n = document.getElementById('nav');
b.onclick = () => {
const open = n.classList.toggle('open');
b.setAttribute('aria-expanded', open);
b.textContent = AR ? (open ? 'إغلاق' : 'القائمة') : (open ? 'Close' : 'Menu');
};
addEventListener('keydown', e => {
if (e.key === 'Escape' && n.classList.contains('open')) { b.click(); b.focus(); }
});
}
let quiet = 0;   // no menu while the page itself jumps to a section
function topbar() {
const top = document.querySelector('header.top'), nav = document.getElementById('nav');
let last = scrollY;
addEventListener('scroll', () => {
const y = scrollY, d = y - last;
if (nav.classList.contains('open') || Math.abs(d) < 6 && y > 4) return;
last = y;
top.classList.toggle('up', d < 0 && y > 160 && performance.now() > quiet);
}, { passive: true });
}
function ahead() {
if (navigator.connection && navigator.connection.saveData) return;
const done = new Set([location.pathname]);
const get = e => {
const a = e.target.closest && e.target.closest('a[href]');
if (!a || a.origin !== location.origin || done.has(a.pathname)) return;
done.add(a.pathname);
const l = document.createElement('link');
l.rel = 'prefetch'; l.href = a.pathname;
document.head.append(l);
};
['pointerover', 'touchstart', 'focusin'].forEach(n => document.addEventListener(n, get, { passive: true }));
}
function check() {
const f = document.getElementById('check');
if (!f) return;
const rows = [...f.querySelectorAll('fieldset')], box = f.querySelector('.to'), part = n => f.querySelector(`[data-r=${n}]`);
f.addEventListener('submit', e => e.preventDefault());
f.addEventListener('change', () => {
const marks = rows.map(r => ({ id: r.dataset.for, v: (r.querySelector(':checked') || {}).value }));
let list = [2, 1].flatMap(v => marks.filter(m => +m.v === v)).slice(0, 3).map(m => m.id);
const good = !list.length && marks.every(m => m.v);
part('start').hidden = good || list.length > 0;
part('look').hidden = !list.length;
part('good').hidden = !good;
if (good) list = ['feasibility'];
box.querySelectorAll('a').forEach(a => { a.hidden = !list.includes(a.dataset.to); });
list.forEach(i => box.append(box.querySelector(`[data-to=${i}]`)));
});
}
function stories(list) {
const tabs = [...list.querySelectorAll('[role=tab]')];
if (!tabs.length) return;
const pick = (t, focus) => {
tabs.forEach(x => {
const on = x === t;
x.setAttribute('aria-selected', on);
x.tabIndex = on ? 0 : -1;
document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
});
if (focus) t.focus();
};
tabs.forEach((t, i) => {
t.onclick = () => {
pick(t);
if (t.getBoundingClientRect().top < 0) t.scrollIntoView();   // an answer above it has just closed
};
t.onkeydown = e => {
const d = { ArrowRight: RTL ? -1 : 1, ArrowDown: 1, ArrowLeft: RTL ? 1 : -1, ArrowUp: -1 }[e.key];
if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
};
});
pick(tabs[0]);
}
function deck() {
const box = document.querySelector('.deck'), nav = document.querySelector('[data-deck]');
if (!box || !nav) return;
const panels = [...box.children], links = [...nav.querySelectorAll('a:not(.gh)')], steps = document.querySelectorAll('[data-step]');
const show = move => {
const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
const p = el && el.closest('.panel');
if (el && !p && move) return;
const at = Math.max(0, panels.indexOf(p));
panels.forEach((x, i) => x.classList.toggle('cur', i === at));
nav.querySelectorAll('.g').forEach(g => g.classList.toggle('on', !!g.querySelector(`li a[href='#${panels[at].id}']`)));
links.forEach(a => {
if (a.hash !== '#' + panels[at].id) return a.removeAttribute('aria-current');
a.setAttribute('aria-current', 'true');
const ul = a.closest('ul, ol');
if (ul.scrollWidth > ul.clientWidth) ul.scrollLeft += a.getBoundingClientRect().left - ul.getBoundingClientRect().left - (ul.clientWidth - a.offsetWidth) / 2;
});
steps.forEach(a => {
const q = panels[at + +a.dataset.step];
a.hidden = !q;
if (q) a.href = '#' + q.id;
});
quiet = performance.now() + 300;
if (p) (el === p ? nav : el).scrollIntoView({ behavior: 'instant' });
};
show();
addEventListener('hashchange', () => { box.classList.add('swap'); show(true); });
}
function services() {
const phone = matchMedia('(max-width:640px)'), here = document.getElementById(location.hash.slice(1));
document.querySelectorAll('.svclist .g').forEach(g => {
const h = g.querySelector('h2'), b = document.createElement('button');
b.type = 'button';
b.setAttribute('aria-expanded', g.classList.toggle('on', !!here && g.contains(here)));
b.onclick = () => b.setAttribute('aria-expanded', g.classList.toggle('on'));
const fit = () => {
if (phone.matches) { b.append(...h.childNodes); h.append(b); } else if (b.isConnected) b.replaceWith(...b.childNodes);
};
phone.addEventListener('change', fit);
fit();
if (phone.matches && g.contains(here)) here.scrollIntoView({ behavior: 'instant' });
});
}
function explore() {
const box = document.querySelector('.xpl');
if (!box) return;
let wait;
const show = a => box.querySelectorAll('[data-see],.pvw').forEach(x => {
if (x.dataset.see) x.classList.toggle('on', x === a);
else x.hidden = x.dataset.for !== a.dataset.see;
});
const see = ms => e => {
clearTimeout(wait);
const a = e.target.closest('[data-see]');
if (a && !a.classList.contains('on')) wait = setTimeout(show, ms, a);
};
box.addEventListener('pointerover', see(110));
box.addEventListener('focusin', see(0));
}
function openTarget() {
const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
if (el && el.tagName === 'DETAILS') el.open = true;
}
function model() {
const box = document.getElementById('fm');
if (!box) return;
const $ = id => document.getElementById(id), run = +box.dataset.running, rate = +box.dataset.rate;
const inputs = ['invest', 'sales', 'margin'].map(k => $('fi-' + k)), svg = $('fm-chart');
const up = svg.querySelector('.fu'), down = svg.querySelector('.fn'), dot = svg.querySelector('.fd'), txt = svg.querySelector('.ft');
const x = t => 10 + t / 60 * 440, y = v => 12 + (500 - v) / 800 * 176;
const hatch = (inv, m, above) => {
let d = '';
for (let k = 1; k <= 60; k++) {
const v = Math.max(-300, Math.min(500, m * k - inv));
if (Math.abs(v) >= 12 && v > 0 === above) d += `M${x(k).toFixed(1)} ${above ? 117 : 127}V${y(v).toFixed(1)}`;
}
return d;
};
const usd = v => (Math.round(v) < 0 ? '-$' : '$') + Math.abs(Math.round(v)) + 'K';
const put = (id, v) => { const b = document.createElement('bdi'); b.textContent = v; $(id).replaceChildren(b); };
const update = () => {
const [inv, sales, margin] = inputs.map(i => +i.value), m = sales * margin / 100 - run;
let npv = -inv;
for (let n = 1; n <= 5; n++) npv += m * 12 / (1 + rate) ** n;
const pay = m > 0 ? inv / m : Infinity, paid = pay <= 60;
inputs.forEach(i => i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%'));
inputs.forEach(i => put(i.id.replace('fi-', 'fo-'), i.dataset.p + i.value + i.dataset.s));
put('fr-pay', paid ? Math.ceil(pay - 1e-9) : '60+');
put('fr-be', usd(run / (margin / 100)));
put('fr-npv', usd(npv));
let year = 0;
for (let n = 1; n <= 5; n++) year += 12 / (1 + rate) ** n;
const gross = sales * margin / 100, need = inv / year;
Object.entries({ sales: 1 - (need + run) / gross, costs: (gross - need) / run - 1, inv: (gross - run) * year / inv - 1 }).forEach(([k, v]) => {
const pc = Math.round(Math.max(0, v * 100));
put('fs-' + k, pc + '%');
$('fb-' + k).style.width = Math.min(100, pc) + '%';
});
up.setAttribute('d', hatch(inv, m, true));
down.setAttribute('d', hatch(inv, m, false));
dot.style.display = txt.style.display = paid ? '' : 'none';
if (paid) {
const near = x(pay) < 95;
dot.setAttribute('cx', x(pay));
txt.setAttribute('x', x(pay) + (near ? 0 : -12));
txt.setAttribute('y', near ? 148 : 108);
txt.setAttribute('text-anchor', near ? 'start' : 'end');
}
const v = npv > inv * .15 ? 'go' : npv < -inv * .15 ? 'stop' : 'test';
box.querySelectorAll('[data-v]').forEach(p => { p.hidden = p.dataset.v !== v; });
};
inputs.forEach(i => i.addEventListener('input', update));
update();
}
function tooltips() {
const tip = document.createElement('div');
tip.className = 'tip'; tip.hidden = true; tip.setAttribute('aria-hidden', 'true');
document.body.append(tip);
const hide = () => { tip.hidden = true; };
document.querySelectorAll('[data-tip]').forEach(el => {
const show = e => {
tip.textContent = el.dataset.tip; tip.hidden = false;
tip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)) + 'px';
tip.style.top = Math.max(8, e.clientY - tip.offsetHeight - 12) + 'px';
};
el.addEventListener('pointermove', show);
el.addEventListener('pointerdown', show);
el.addEventListener('pointerleave', hide);
});
addEventListener('scroll', hide, { passive: true });
}
function lens(canvas) {
const hero = canvas.closest('.hero'), field = canvas.parentElement, bar = hero.querySelector('.lensbar');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ROW = 34, FONT = '13px "IBM Plex Mono", Consolas, monospace';
const WORDS = AR ? [
['تشخيص واضح', 'المؤشر 54', 'القيمة \u2066+$166K\u2069'],
['أين يتسرب الربح', '38 منتجًا خاسرًا', 'الهامش 40%'],
['ومتى قد ينقص النقد', 'الأسبوع 6', 'الاسترداد: الشهر 23'],
['وما الذي ينبغي فعله أولًا', 'دفعة مقدمة 30%', 'القرار: نفذ'],
] : [
['clear diagnosis', 'Score 54', '+$166K'],
['where profit leaks', '38 products lose', '40% margin'],
['when cash will run short', 'Week 6', 'Paid back: month 23'],
['what to do first', '30% deposits', 'Decision: go'],
];
const NAMES = ['Packaging supplier', 'Freight, inbound  ', 'Marketplace fees  ', 'Store sales       ', 'Wholesale customer', 'Warehouse rent    ', 'Card settlement   ', 'Customer refund   ', 'Payroll           '];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const entry = () => {
const amount = (rnd() * 14000 + 40).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
return `${String(1 + (rnd() * 28 | 0)).padStart(2, '0')} ${MONTHS[rnd() * 6 | 0]}  ${['INV', 'PAY', 'REF'][rnd() * 3 | 0]}-${10000 + (rnd() * 89999 | 0)}  ${NAMES[rnd() * 9 | 0]} ${amount.padStart(10)}`;
};
const glass = document.createElement('div'), ring = document.createElement('div');
glass.className = 'glass'; ring.className = 'rim';
glass.setAttribute('aria-hidden', 'true'); glass.inert = true; ring.setAttribute('aria-hidden', 'true');
hero.append(glass, ring);
let W, H, R, pos = null, spots = {}, scene = 'books', paused = still, step = 0, stepAt = 0, visible = true, pointer = null, pointerAt = -1e9, held = null;
function ledger(c, w, h, colour) {
const dpr = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d'), cx = w > 900 ? w * (RTL ? .265 : .735) : w / 2;
c.width = w * dpr; c.height = h * dpr;
x.scale(dpr, dpr); x.font = FONT; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillStyle = colour;
seed = 7;
for (let r = 0; r * ROW < h; r++) for (let k = -3; k <= 3; k++) x.fillText(entry(), cx + k * 440, r * ROW + ROW / 2);
}
function settle(h) {
const wide = W > 900, items = [...field.querySelectorAll('.books li')], first = wide ? 4 : 1;
const gap = (Math.floor((h - (wide ? 72 : 8)) / ROW) - 2 - first) / (items.length - 1);
items.forEach((li, i) => { li.style.top = (first + Math.round(i * gap)) * ROW + 'px'; });
}
function copy(src, b) {
const c = src.cloneNode(true), r = src.getBoundingClientRect();
c.removeAttribute('id');
c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
Object.assign(c.style, { position: 'absolute', left: r.left - b.left + 'px', right: 'auto', top: r.top - b.top + 'px', bottom: 'auto', width: r.width + 'px', height: r.height + 'px', maxWidth: 'none', margin: 0, transform: 'none' });
glass.append(c);
return c;
}
function setup() {
const b = hero.getBoundingClientRect(), f = field.getBoundingClientRect();
W = b.width; H = b.height;
if (!W || !H) return;
const wide = W > 900;
R = wide ? Math.min(190, H * .28) : Math.min(150, W * .4);
glass.replaceChildren();
settle(f.height);
ledger(canvas, f.width, f.height, 'rgba(236,212,186,.38)');
const sheet = copy(field, b);
ledger(sheet.querySelector('canvas'), f.width, f.height, '#75605a');
const veil = document.createElement('div');
veil.className = 'veil'; glass.append(veil);
const words = copy(hero.querySelector('.wrap'), b);
const head = copy(document.querySelector('header.top'), b);
head.classList.remove('up'); head.style.top = 0;
copy(bar, b);
glass.querySelector('.btn').classList.toggle('hov', hero.querySelector('.copy .btn').matches(':hover'));
const lead = words.querySelector('.lead'), node = lead.firstChild, range = document.createRange();
WORDS.forEach(([phrase, ...becomes]) => {
const at = node.data.indexOf(phrase);
if (at < 0) return;
range.setStart(node, at); range.setEnd(node, at + phrase.length);
const rects = [...range.getClientRects()].filter(r => r.width > 2), big = rects.length && rects.reduce((m, r) => r.width > m.width ? r : m);
rects.forEach(r => becomes.forEach((t, i) => {
const c = document.createElement('span'), s = document.createElement('b');
c.className = 'datum in-' + ['books', 'plan'][i];
Object.assign(c.style, { left: r.left - b.left - 3 + 'px', top: r.top - b.top - 1 + 'px', width: r.width + 6 + 'px', height: r.height + 2 + 'px' });
if (r === big) {
s.textContent = t; c.append(s); glass.append(c);
const w = s.offsetWidth || t.length * 9;
if (w > r.width) s.style.fontSize = Math.max(.7, r.width / w) + 'em';
} else { c.classList.add('rest'); glass.append(c); }
}));
});
const mid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top }; };
const intro = mid(hero.querySelector('.lead')), tour = s => [...field.querySelectorAll(s + ' li')].map(mid);
const books = tour('.books'), plan = tour('.plan');
spots = { books: [...books.slice(0, 3), intro, ...books.slice(3)], plan: [...plan.slice(0, 4), intro, ...plan.slice(4)] };
ring.style.width = ring.style.height = 2 * R + 'px';
if (!pos) pos = { ...spots[scene][0] };
draw();
}
function draw() {
glass.style.clipPath = `circle(${R - 1}px at ${pos.x}px ${pos.y}px)`;
ring.style.transform = `translate(${pos.x - R}px, ${pos.y - R}px)`;
}
function turn(to) {
scene = to; step = 0; stepAt = performance.now();
hero.dataset.scene = to;
bar.querySelectorAll('[data-to]').forEach(x => x.classList.toggle('on', x.dataset.to === to));
if (W) setup();
}
function frame(t) {
if (visible && pos) {
const guided = pointer && (held || t - pointerAt < 6000);
if (paused) stepAt = t;
else if (t - stepAt > 2600) {  // the view changes by itself, also while a visitor moves the circle
stepAt = t;
if (++step >= spots[scene].length) turn(scene === 'books' ? 'plan' : 'books');
}
const goal = guided ? pointer : paused ? pos : spots[scene][step];
const ease = still || held ? 1 : guided ? .18 : .05, dx = goal.x - pos.x, dy = goal.y - pos.y;
if (Math.abs(dx) + Math.abs(dy) > .3) { pos.x += dx * ease; pos.y += dy * ease; draw(); }
}
requestAnimationFrame(frame);
}
bar.addEventListener('click', e => {
const b = e.target.closest('button');
if (!b) return;
paused = !paused; pointer = null;
b.textContent = paused ? (AR ? 'تشغيل' : 'Play') : (AR ? 'إيقاف' : 'Pause');
setup();
});
if (still) bar.querySelector('[data-pause]').hidden = true;
const real = hero.querySelector('.copy .btn');
['pointerenter', 'pointerleave'].forEach(n => real.addEventListener(n, () => { const c = glass.querySelector('.btn'); if (c) c.classList.toggle('hov', n === 'pointerenter'); }));
const follow = e => {
if (e.target.closest && e.target.closest('.lensbar')) return;
const b = hero.getBoundingClientRect(), y = e.clientY - b.top;
if (y < 0 || y > H) { pointer = null; return; }
pointer = { x: e.clientX - b.left, y };
pointerAt = performance.now();
};
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') follow(e); }, { passive: true });
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pointer = null; });
document.addEventListener('touchstart', e => {
const f = e.touches[0], r = ring.getBoundingClientRect();
held = null;
if (e.touches.length > 1 || !pos || Math.hypot(f.clientX - r.left - R, f.clientY - r.top - R) > r.width / 2) return;
held = { x: pos.x - f.clientX, y: pos.y - f.clientY };
pointer = { ...pos };
}, { passive: true });
document.addEventListener('touchmove', e => {
if (!held) return;
if (e.cancelable) e.preventDefault();
const f = e.touches[0];
pointer = { x: Math.max(0, Math.min(W, f.clientX + held.x)), y: Math.max(0, Math.min(H, f.clientY + held.y)) };
}, { passive: false });
['touchend', 'touchcancel'].forEach(n => document.addEventListener(n, () => { if (held) { held = null; pointerAt = performance.now(); } }));
document.addEventListener('contextmenu', e => { if (held) e.preventDefault(); });
Promise.all([document.fonts.load(FONT), document.fonts.ready]).catch(() => {}).then(() => {
turn('books'); setup();
let w = W, h = H;
new ResizeObserver(() => {
const b = hero.getBoundingClientRect();
if (Math.abs(b.width - w) + Math.abs(b.height - h) < 1) return;
w = b.width; h = b.height; pos = null; setup();
}).observe(hero);
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(hero);
requestAnimationFrame(frame);
});
}
function printer() {
document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => {
document.querySelectorAll('details').forEach(d => d.open = true);
print();
}));
}
function hand(f, mail, subject, text) {
const say = (en, ar) => AR ? ar : en, code = s => encodeURIComponent(mail ? s.replace(/\n/g, '\r\n') : s);
const mailto = body => `mailto:${f.dataset.mail}?subject=${encodeURIComponent(subject)}&body=${code(body)}`;
let url = mail ? mailto(text) : `${f.dataset.wa}?text=${code(text)}`, copied = false;
if (mail && url.length > 1900 && navigator.clipboard) {
navigator.clipboard.writeText(text).catch(() => {});
url = mailto(say('(Paste your message here)', '(الصق رسالتك هنا)'));
copied = true;
}
const a = document.createElement('a');
a.href = url;
if (!mail) { a.target = '_blank'; a.rel = 'noopener'; }  // keeps this page open behind WhatsApp
document.body.append(a); a.click(); a.remove();
if (copied) return say('Your message is long, so we copied it for you. Paste it into the email that opens, then press Send.', 'رسالتك طويلة، فنسخناها لك. الصقها في البريد الذي يفتح ثم اضغط «إرسال».');
return mail ? say('Your message is ready in your email app: press Send there. If nothing opened, use “Send by WhatsApp”.', 'رسالتك جاهزة في تطبيق البريد، فاضغط «إرسال» هناك. وإن لم يفتح شيء، فاستخدم «أرسل عبر واتساب».') : say('Your message is ready in WhatsApp: press Send there.', 'رسالتك جاهزة في واتساب، فاضغط «إرسال» هناك.');
}
function remark() {
const f = document.querySelector('.say');
if (!f) return;
const say = (en, ar) => AR ? ar : en, el = f.elements, sum = f.querySelector('.sum'), go = f.querySelector('[type=submit]'), other = f.querySelector('[data-other]');
const tell = (text, bad) => { sum.textContent = text; sum.classList.toggle('bad', !!bad); };
const val = n => el[n].value.trim();
const need = {
text: say('Please write a few words first.', 'اكتب كلماتك أولًا من فضلك.'),
name: say('Please add your name. It is shown with your comment.', 'اكتب اسمك من فضلك. يظهر مع تعليقك.'),
email: say('Please check your email address.', 'راجع عنوان بريدك من فضلك.'),
};
const stop = n => { tell(need[n], true); el[n].setAttribute('aria-invalid', 'true'); el[n].focus(); };
f.addEventListener('input', e => e.target.removeAttribute('aria-invalid'));
fetch('/api/comments?story=' + f.dataset.story).then(r => r.ok ? r.json() : null).then(d => d && listed(d.comments)).catch(() => {});
f.addEventListener('submit', async e => {
e.preventDefault();
const n = !val('text') ? 'text' : !val('name') ? 'name' : !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(val('email')) ? 'email' : '';
if (n) return stop(n);
go.disabled = true;
tell(say('Sending…', 'جارٍ الإرسال…'));
let code = 0, wrong = '';
try {
const r = await fetch('/api/comment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ story: f.dataset.story, lang: AR ? 'ar' : 'en', name: val('name'), email: val('email'), text: val('text'), site: el.site.value }) });
code = r.status;
if (code !== 201) wrong = (await r.json()).error;
} catch { /* no connection, or no service here: handled below */ }
go.disabled = false;
if (code === 201) {
const p = document.createElement('p');
p.className = 'lead'; p.tabIndex = -1; p.dir = 'auto';
p.textContent = say(`Thank you, ${val('name')}. Your comment has reached us. It appears here once we have read it.`, `شكرًا يا ${val('name')}. وصلنا تعليقك، وسيظهر هنا بعد أن نقرأه.`);
f.replaceChildren(p);
return p.focus();
}
if (code === 400 && need[wrong]) return stop(wrong);
tell(code === 429 ? say('Several comments came in a short time. Please try again in an hour, or send this one by WhatsApp.', 'وصلتنا تعليقات كثيرة في وقت قصير. حاول بعد ساعة، أو أرسل تعليقك عبر واتساب.')
: say('Your comment was not sent, and your words are still here. Try again, or send it by WhatsApp.', 'لم يُرسل تعليقك، وكلماتك ما زالت هنا. حاول مرة أخرى، أو أرسله عبر واتساب.'), true);
other.hidden = false;
});
other.onclick = () => tell(hand(f, false, '', [f.dataset.hello, '', '“' + f.dataset.about + '”', el.name.dataset.q + ': ' + val('name'), el.text.dataset.q + ': ' + val('text')].join('\n')));
}
function listed(all) {
const ul = document.querySelector('.said');
if (!ul || !all.length) return;
const put = (tag, text, cls) => { const x = document.createElement(tag); x.textContent = text; if (cls) x.className = cls; return x; };
for (const c of all) {
const li = document.createElement('li'), who = document.createElement('p');
li.dir = 'auto'; who.className = 'who';
const day = new Date(c.at + 'T12:00:00Z').toLocaleDateString(AR ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
who.append(put('b', c.name), ' ', put('span', day));
li.append(who, put('p', c.text, 'own'));
if (c.answer) { const a = put('p', '', 'ans'); a.append(put('b', 'basira BI'), ' ' + c.answer); li.append(a); }
ul.append(li);
}
ul.hidden = false;
const first = document.querySelector('.first');
if (first) first.remove();
}
function spread() {
const p = document.querySelector('.spread');
if (!p) return;
const url = location.origin + location.pathname, on = n => p.querySelector(`[data-share=${n}]`), copy = on('copy');
on('wa').href = 'https://wa.me/?text=' + encodeURIComponent(document.querySelector('h1').textContent + '\n' + url);
on('in').href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url);
copy.onclick = () => navigator.clipboard.writeText(url).then(() => { copy.textContent = AR ? 'نسخنا الرابط' : 'Link copied'; });
copy.hidden = !navigator.clipboard;
p.hidden = false;
}
function shelf() {
const list = document.querySelector('.shelf[data-step]');
if (!list) return;
const [sift, find, more, none] = ['sift', 'find', 'more', 'none'].map(id => document.getElementById(id));
const plain = t => t.toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const items = [...list.children], words = items.map(x => plain(x.textContent)), step = +list.dataset.step;
let room = step;
const show = () => {
const ask = plain(find ? find.value : '').split(/\s+/).filter(Boolean), fit = items.filter((x, i) => ask.every(w => words[i].includes(w)));
items.forEach(x => { x.hidden = fit.indexOf(x) < 0 || fit.indexOf(x) >= room; });
more.hidden = fit.length <= room;
none.hidden = fit.length > 0;
return fit;
};
if (find) { find.oninput = () => { room = step; show(); }; sift.hidden = false; }
more.onclick = () => { const next = room; room += step; show()[next].querySelector('a').focus(); };
show();
}
function intake() {
const f = document.getElementById('intake');
if (!f) return;
const el = f.elements, sum = document.getElementById('sum'), HOUR = 36e5;
const loc = AR ? 'ar-EG-u-nu-latn' : 'en-GB', say = (en, ar) => AR ? ar : en;
const meeting = () => f.querySelector('[data-mode=meet]').checked;
const at = () => el.date.value && el.time.value ? new Date(`${el.date.value}T${el.time.value}:00+03:00`) : null; // Riyadh is UTC+3 all year
const clock = (d, tz) => d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz });
const iso = d => new Date(+d + 3 * HOUR).toISOString().slice(0, 10);
const long = d => d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Riyadh' });
const chip = (name, value, a, b) => {
const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span'), t = document.createElement('b');
i.type = 'radio'; i.name = name; i.value = value; t.textContent = a;
s.append(t);
if (b) s.append(' ' + b);
l.append(i, s);
return l;
};
const days = [];
for (let n = 1; days.length < 8; n++) {
const d = new Date(Date.now() + n * 24 * HOUR), w = new Date(+d + 3 * HOUR).getUTCDay();
if (w < 5) days.push(chip('day', iso(d), d.toLocaleDateString(loc, { weekday: AR ? 'long' : 'short', timeZone: 'Asia/Riyadh' }), d.toLocaleDateString(loc, { day: 'numeric', month: 'short', timeZone: 'Asia/Riyadh' })));
}
document.getElementById('days').append(...days);
document.getElementById('times').append(...['10:00', '11:00', '13:00', '14:00', '16:00', '17:00', '18:00', '19:00'].map(t => chip('hour', t, clock(new Date(`2026-01-01T${t}:00+03:00`), 'Asia/Riyadh'))));
el.date.min = iso(new Date());
el.language.selectedIndex = AR ? 0 : 1;
const topic = document.getElementById('topic'), svc = f.querySelector(`[data-s="${CSS.escape(location.hash.replace('#about-', ''))}"]`);
if (svc) {
svc.checked = true; topic.hidden = false;
topic.querySelector('b').textContent = svc.value;
topic.querySelector('button').onclick = () => { svc.checked = false; topic.hidden = true; f.querySelector('[data-mode]:checked').focus(); };
svc.addEventListener('change', () => { topic.hidden = !svc.checked; });
}
const show = () => {
const meet = meeting(), d = at();
f.querySelectorAll('.meet').forEach(x => { x.hidden = !meet; });
f.querySelector('.ask').hidden = meet;
sum.classList.remove('bad');
sum.textContent = '';
if (!meet || !el.date.value) return;
if (!d) { sum.textContent = say(`${long(new Date(el.date.value + 'T12:00:00Z'))}. Now pick a time.`, `${long(new Date(el.date.value + 'T12:00:00Z'))}. اختر الوقت الآن.`); return; }
let s = say(`${long(d)}, ${clock(d, 'Asia/Riyadh')} Riyadh time`, `${long(d)}، ${clock(d, 'Asia/Riyadh')} بتوقيت الرياض`);
if (d.getTimezoneOffset() !== -180) {
const mine = d.toLocaleDateString(loc, { weekday: 'long' }) + say(', ', '، ') + clock(d);
s += say(` (${mine} your time)`, ` (${mine} بتوقيتك)`);
}
sum.textContent = s + '.';
};
const mark = () => {
f.querySelectorAll('[name=day]').forEach(i => { i.checked = i.value === el.date.value; });
f.querySelectorAll('[name=hour]').forEach(i => { i.checked = i.value === el.time.value; });
};
f.addEventListener('change', e => {
if (e.target.name === 'day') el.date.value = e.target.value;
if (e.target.name === 'hour') el.time.value = e.target.value;
if (e.target === el.date || e.target === el.time) mark();
if (['day', 'hour', 'date', 'time', 'mode'].includes(e.target.name)) show();
});
const text = () => {
const d = new FormData(f), lines = [];
f.querySelectorAll('[data-q]').forEach(x => {
const v = String(d.get(x.name) || '').trim();
if (v && !x.closest('[hidden]')) lines.push(x.dataset.q + ': ' + v);
});
const svc = d.getAll('services');
if (svc.length) lines.push(f.dataset.svc + ': ' + svc.join(', '));
return f.dataset.hello + '\n\n' + lines.join('\n');
};
const stop = (msg, field) => { sum.textContent = msg; sum.classList.add('bad'); field.focus(); };
f.addEventListener('submit', e => {
e.preventDefault();
const mail = !e.submitter || e.submitter.value === 'email', d = at();
if (meeting()) {
if (!el.date.value) return stop(say('Please pick a day.', 'اختر اليوم من فضلك.'), f.querySelector('[name=day]'));
if (!el.time.value) return stop(say('Please pick a time.', 'اختر الوقت من فضلك.'), f.querySelector('[name=hour]'));
if (d < new Date()) return stop(say('That time has passed. Please pick another.', 'مضى هذا الموعد. اختر موعدًا آخر من فضلك.'), f.querySelector('[name=day]'));
} else if (!el.question.value.trim()) return stop(say('Please write your question.', 'اكتب سؤالك من فضلك.'), el.question);
if (!el.name.value.trim()) return stop(say('Please add your name.', 'اكتب اسمك من فضلك.'), el.name);
if (mail ? !el.email.value.trim() || !el.email.validity.valid : el.email.validity.typeMismatch) return stop(say('Please check your email address.', 'تحقق من بريدك الإلكتروني من فضلك.'), el.email);
const who = el.company.value.trim() || el.name.value.trim();
const about = meeting() ? f.dataset.subject : el.why.value || say('Question', 'سؤال');
sum.classList.remove('bad');
sum.textContent = hand(f, mail, about + ': ' + who, text());
});
show();
}
document.addEventListener('DOMContentLoaded', () => {
if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const items = document.querySelectorAll('main section:not(.hero):not(.pagehead) .wrap > *, .next li, .xl .g');
const io = new IntersectionObserver(es => es.forEach(e => {
if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px' });
const pen = new IntersectionObserver(es => es.forEach(e => {
if (e.isIntersecting) { e.target.classList.remove('pre'); pen.unobserve(e.target); }
}), { rootMargin: '0px 0px -18% 0px' });
document.querySelectorAll('main :is(.vis, .chart, .hb, .bars, .line5 .v)').forEach(el => {
if (el.getBoundingClientRect().top < innerHeight) return;
el.classList.add('pre'); pen.observe(el);
});
items.forEach((el, i) => {
if (el.getBoundingClientRect().top < innerHeight) return;   // already on screen: show at once
el.classList.add('rv');
el.style.transitionDelay = (el.matches('.next li') ? (i % 3) * 90 : 0) + 'ms';
io.observe(el);
});
});