import React, { useEffect, useMemo, useState } from 'react';
import { api, tg, money, fmtItem } from './api.js';
import { stories } from './stories.js';

const COLA = 5000;
const fb = (e = '🍕') =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#f3f3f3"/><text x="50%" y="58%" font-size="110" text-anchor="middle">${e}</text></svg>`);
const Img = ({ src, className, emoji }) => (
  <img className={className} src={src} alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = fb(emoji); }} />
);

const slides = [
  { emoji: '😋', title: 'Sizni ochlik qiynayaptimi?', text: 'Biz issiqqina pizzalarni tezkor yetkazamiz.' },
  { emoji: '📲', title: 'Bu qanday ishlaydi?', text: 'Tanlang, buyurtma bering va rohatlaning.' },
  { emoji: '🎉', title: '10,000+ odam', text: 'allaqachon biz bilan.' },
];

function Onboarding({ done }) {
  const [i, setI] = useState(0);
  const s = slides[i];
  return (
    <div className="onb">
      <div className="onb-body">
        <div className="onb-emoji">{s.emoji}</div>
        <h1>{s.title}</h1>
        <p>{s.text}</p>
      </div>
      <div className="dots">{slides.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}</div>
      {i < 2 ? (
        <button className="btn ghost" onClick={() => setI(i + 1)}>Keyingisi</button>
      ) : (
        <button className="btn" onClick={done}>Boshla</button>
      )}
    </div>
  );
}

function Home({ name, go, openStory }) {
  return (
    <div className="page">
      <div className="head">
        <div className="muted">Xush kelibsiz,</div>
        <h2>{name} 👋</h2>
      </div>
      <div className="stories">
        {stories.map((st, i) => (
          <button key={st.id} className="story" onClick={() => openStory(i)}>
            <span className="ring">
              <span className="in"><Img src={st.images[0].src} emoji={st.images[0].emoji} className="cover" /></span>
            </span>
            <small>{st.label}</small>
          </button>
        ))}
      </div>
      <div className="hero">
        <div className="hero-emoji">🍕</div>
        <h3>Yangi buyurtma berish</h3>
        <p>Issiqqina pizza 30 daqiqada eshigingizda</p>
        <button className="btn light" onClick={() => go('catalog')}>Buyurtma berish</button>
      </div>
    </div>
  );
}

function StoryViewer({ start, close, go }) {
  const [i, setI] = useState(start);
  const st = stories[i];
  const next = () => (i < stories.length - 1 ? setI(i + 1) : close());
  const prev = () => setI(Math.max(0, i - 1));
  useEffect(() => {
    const t = setTimeout(next, 7000);
    return () => clearTimeout(t);
  }, [i]);
  return (
    <div className="sv">
      <div className="sv-bars">
        {stories.map((_, k) => (
          <span key={k} className="sv-bar"><i className={k < i ? 'full' : k === i ? 'run' : ''} /></span>
        ))}
      </div>
      <button className="sv-close" onClick={close}>✕</button>
      <div className="sv-zone l" onClick={prev} />
      <div className="sv-zone r" onClick={next} />
      <div className="sv-body" key={st.id}>
        <div className="sv-badge">{st.badge}</div>
        <div className="sv-imgs">
          {st.images.map((im, k) => (
            <div key={k} className="sv-img">
              <Img src={im.src} emoji={im.emoji} />
              {im.tag && <span className="sv-tag">{im.tag}</span>}
            </div>
          ))}
        </div>
        <h2>{st.title}</h2>
        {st.price && <div className="sv-price">{st.price}</div>}
        <p>{st.text}</p>
        <button className="btn light sv-cta" onClick={() => { close(); go('catalog'); }}>Katalogga o'tish</button>
      </div>
    </div>
  );
}

function Catalog({ products, add, open }) {
  const [cat, setCat] = useState('Hammasi');
  const cats = useMemo(() => ['Hammasi', ...new Set(products.map((p) => p.category))], [products]);
  const list = cat === 'Hammasi' ? products : products.filter((p) => p.category === cat);
  return (
    <div className="page">
      <h2 className="title">Katalog</h2>
      <div className="tags">
        {cats.map((c) => (
          <button key={c} className={'tag' + (c === cat ? ' on' : '')} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      <div className="grid">
        {list.map((p) => (
          <div key={p.id} className="card" onClick={() => open(p)}>
            <Img src={p.imageUrl} className="card-img" />
            <div className="card-name">{p.name}</div>
            <div className="card-row">
              <div>
                <div className="old">{money(p.oldPrice)}</div>
                <div className="new">{money(p.newPrice)}</div>
              </div>
              <button className="plus" onClick={(e) => { e.stopPropagation(); add(p.id); }}>➕</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Sheet({ p, close, add }) {
  const bullets = p.description.split(',').map((s) => s.trim()).filter(Boolean);
  return (
    <div className="overlay" onClick={close}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grab" />
        <Img src={p.imageUrl} className="sheet-img" />
        <h2>{p.name}</h2>
        <div className="muted">Tarkibi:</div>
        <ul>{bullets.map((b) => <li key={b}>{b}</li>)}</ul>
        <button className="btn sticky" onClick={() => { add(p.id); close(); }}>
          Savatchaga qo'shish — {money(p.newPrice)}
        </button>
      </div>
    </div>
  );
}

function Cart({ products, cart, setQty, cola, setCola, clear, go }) {
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ p: products.find((x) => x.id === Number(id)), qty }))
    .filter((l) => l.p);
  const localTotal = lines.reduce((s, l) => s + l.p.newPrice * l.qty, 0) + (cola && lines.length ? COLA : 0);
  const [quote, setQuote] = useState(null);
  const qkey = JSON.stringify([cart, cola]);
  useEffect(() => {
    if (!lines.length) { setQuote(null); return; }
    api.quote({ items: lines.map((l) => ({ productId: l.p.id, qty: l.qty })), cola }).then(setQuote).catch(() => {});
  }, [qkey, products.length]);
  const total = quote ? quote.total : localTotal;
  const perks = quote ? quote.lines.filter((l) => l.gift || l.promo) : [];

  const locate = () =>
    navigator.geolocation?.getCurrentPosition(
      (pos) => setLocation(`https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`),
      () => setErr('Joylashuvni aniqlab bo\'lmadi, manzilni yozing')
    );

  const submit = async () => {
    setErr('');
    setBusy(true);
    try {
      await api.order({
        items: lines.map((l) => ({ productId: l.p.id, qty: l.qty })),
        cola, phone, location,
      });
      clear();
      if (tg?.close) tg.close();
      else { alert('Buyurtma qabul qilindi!'); go('home'); }
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };

  if (!lines.length) {
    return (
      <div className="page empty">
        <div className="big">🛒</div>
        <p>Savatcha bo'sh</p>
        <button className="btn" onClick={() => go('catalog')}>Katalogga o'tish</button>
      </div>
    );
  }
  return (
    <div className="page">
      <h2 className="title">Savatcha</h2>
      {lines.map(({ p, qty }) => (
        <div key={p.id} className="line">
          <Img src={p.imageUrl} className="line-img" />
          <div className="grow">
            <b>{p.name}</b>
            <div className="new">{money(p.newPrice)}</div>
          </div>
          <div className="qty">
            <button onClick={() => setQty(p.id, qty - 1)}>−</button>
            <span>{qty}</span>
            <button onClick={() => setQty(p.id, qty + 1)}>+</button>
          </div>
        </div>
      ))}
      {perks.map((l, k) => (
        <div key={k} className={'perk' + (l.promo ? ' promo' : '')}>
          <span>{l.promo ? '🏷️' : '🎁'} {l.name}</span>
          <b>{l.promo ? '−' + money(-l.price * l.qty) : 'Bepul'}</b>
        </div>
      ))}
      <label className="switch-row">
        <span>Bunga qo'shimcha ravishda 🥤 <b>Kola</b>ni atigi {money(COLA)}ga qo'shasizmi?</span>
        <input type="checkbox" checked={cola} onChange={(e) => setCola(e.target.checked)} />
        <i />
      </label>
      <input className="input" type="tel" placeholder="Telefon: +998 90 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <input className="input" placeholder="Manzil yoki lokatsiya" value={location} onChange={(e) => setLocation(e.target.value)} />
      <button className="btn ghost" onClick={locate}>📍 Joylashuvimni aniqlash</button>
      {err && <div className="err">{err}</div>}
      <button className="btn sticky" disabled={busy} onClick={submit}>
        {busy ? 'Yuborilmoqda...' : `Buyurtmani tasdiqlash — ${money(total)}`}
      </button>
    </div>
  );
}

function Profile({ me, orders, reorder }) {
  const fmt = (d) => new Date(d).toLocaleString('uz-UZ', { dateStyle: 'medium', timeStyle: 'short' });
  return (
    <div className="page">
      <div className="me">
        <div className="avatar">{(me?.name || '?')[0]}</div>
        <div><h2>{me?.name}</h2><div className="muted">{me?.phone || 'Telefon kiritilmagan'}</div></div>
      </div>
      <h3 className="title">📜 Mening buyurtmalarim</h3>
      {!orders.length && <div className="muted">Hali buyurtmalar yo'q</div>}
      {orders.map((o) => (
        <div key={o.id} className="order">
          <div className="order-top"><b>№{o.id}</b><span className="muted">{fmt(o.createdAt)}</span></div>
          <div>{o.items.map(fmtItem).join(', ')}</div>
          <div className="order-top">
            <b>{money(o.total)}</b>
            <span className={'badge ' + (o.status === 'yetkazildi' ? 'ok' : '')}>{o.status}</span>
          </div>
          <button className="btn ghost small" onClick={() => reorder(o)}>Yana shundan buyurtma qilish</button>
        </div>
      ))}
    </div>
  );
}

const tabs = [['home', '🏠', 'Bosh sahifa'], ['catalog', '🔍', 'Katalog'], ['cart', '🛒', 'Savatcha'], ['profile', '👤', 'Profil']];

export default function App() {
  const [onboarded, setOnboarded] = useState(() => localStorage.getItem('onboarded') === '1');
  const [tab, setTab] = useState('home');
  const [products, setProducts] = useState([]);
  const [me, setMe] = useState(null);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState({});
  const [cola, setCola] = useState(false);
  const [sel, setSel] = useState(null);
  const [story, setStory] = useState(null);

  useEffect(() => {
    api.products().then(setProducts).catch(() => {});
    api.me().then(setMe).catch(() => {});
  }, []);
  useEffect(() => {
    if (tab === 'profile') { api.me().then(setMe).catch(() => {}); api.orders().then(setOrders).catch(() => {}); }
  }, [tab]);

  const add = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }));
  const setQty = (id, q) => setCart((c) => {
    const n = { ...c };
    if (q <= 0) delete n[id]; else n[id] = q;
    return n;
  });
  const reorder = (o) => {
    const n = {};
    o.items.forEach((i) => { if (i.productId > 0 && !i.gift && products.find((p) => p.id === i.productId)) n[i.productId] = i.qty; });
    setCart(n);
    setCola(o.items.some((i) => i.productId === 0 && !i.gift));
    setTab('cart');
  };
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  if (!onboarded) return <Onboarding done={() => { localStorage.setItem('onboarded', '1'); setOnboarded(true); }} />;
  const name = me?.name || tg?.initDataUnsafe?.user?.first_name || 'mehmon';

  return (
    <>
      {tab === 'home' && <Home name={name} go={setTab} openStory={setStory} />}
      {tab === 'catalog' && <Catalog products={products} add={add} open={setSel} />}
      {tab === 'cart' && (
        <Cart products={products} cart={cart} setQty={setQty} cola={cola} setCola={setCola}
          clear={() => { setCart({}); setCola(false); }} go={setTab} />
      )}
      {tab === 'profile' && <Profile me={me} orders={orders} reorder={reorder} />}
      {story !== null && <StoryViewer start={story} close={() => setStory(null)} go={setTab} />}
      {sel && <Sheet p={sel} close={() => setSel(null)} add={add} />}
      <nav className="nav">
        {tabs.map(([k, e, t]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            <span className="ico">{e}{k === 'cart' && count > 0 && <em>{count}</em>}</span>
            <small>{t}</small>
          </button>
        ))}
      </nav>
    </>
  );
}
