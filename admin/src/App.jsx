import React, { useCallback, useEffect, useState } from 'react';

// Backend manzili (Render). Vercel'da VITE_API_URL orqali beriladi.
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

const money = (n) => Number(n).toLocaleString('ru-RU') + " so'm";
const fmt = (d) => new Date(d).toLocaleString('uz-UZ', { dateStyle: 'medium', timeStyle: 'short' });

async function api(path, opts = {}) {
  const r = await fetch(API_URL + '/api/admin' + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': sessionStorage.getItem('key') || '',
      'ngrok-skip-browser-warning': '1',
    },
  });
  if (r.status === 401) { sessionStorage.removeItem('key'); location.reload(); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Xatolik');
  return data;
}

function Login() {
  const [v, setV] = useState('');
  return (
    <div className="login">
      <h2>Pizza Admin</h2>
      <input type="password" placeholder="Parol" value={v} onChange={(e) => setV(e.target.value)} />
      <button className="btn" onClick={() => { sessionStorage.setItem('key', v); location.reload(); }}>Kirish</button>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState([]);
  const load = useCallback(() => api('/orders').then(setOrders).catch(() => {}), []);
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);
  const setStatus = async (id, status) => { await api('/orders/' + id, { method: 'PATCH', body: JSON.stringify({ status }) }); load(); };
  return (
    <>
      <div className="bar"><h2>Buyurtmalar ({orders.length})</h2><span className="muted">Har 5 soniyada yangilanadi</span></div>
      <div className="wrap">
        <table>
          <thead><tr><th>№</th><th>Mijoz</th><th>Telefon</th><th>Buyurtma</th><th>Manzil</th><th>Summa</th><th>Holat</th><th>Sana</th></tr></thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.user.name}</td>
                <td>{o.user.phone || '—'}</td>
                <td>{o.items.map((i) => (i.promo ? i.name : `${i.name} × ${i.qty}`)).join(', ')}</td>
                <td className="loc">{o.location?.startsWith('http') ? <a href={o.location} target="_blank" rel="noreferrer">Xaritada ochish</a> : o.location || '—'}</td>
                <td><b>{money(o.total)}</b></td>
                <td>
                  <select className={o.status === 'yetkazildi' ? 'ok' : 'wait'} value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                    <option value="kutilmoqda">kutilmoqda</option>
                    <option value="yetkazildi">yetkazildi</option>
                  </select>
                </td>
                <td>{fmt(o.createdAt)}</td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan="8" className="muted">Hozircha buyurtmalar yo'q</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

const empty = { imageUrl: '', name: '', description: '', oldPrice: '', newPrice: '', category: 'Klassik' };

function Products() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const load = useCallback(() => api('/products').then(setList).catch(() => {}), []);
  useEffect(() => { load(); }, [load]);
  const save = async () => {
    const body = JSON.stringify(form);
    if (form.id) await api('/products/' + form.id, { method: 'PUT', body });
    else await api('/products', { method: 'POST', body });
    setForm(null); load();
  };
  const del = async (p) => { if (confirm(`"${p.name}" o'chirilsinmi?`)) { await api('/products/' + p.id, { method: 'DELETE' }); load(); } };
  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  return (
    <>
      <div className="bar"><h2>Mahsulotlar ({list.length})</h2><button className="btn" onClick={() => setForm(empty)}>+ Yangi pizza</button></div>
      <div className="wrap">
        <table>
          <thead><tr><th>Rasm</th><th>Nomi</th><th>Tarkibi</th><th>Kategoriya</th><th>Eski narx</th><th>Yangi narx</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td><img src={p.imageUrl} alt="" /></td>
                <td><b>{p.name}</b></td>
                <td className="desc">{p.description}</td>
                <td>{p.category}</td>
                <td>{money(p.oldPrice)}</td>
                <td><b>{money(p.newPrice)}</b></td>
                <td className="acts">
                  <button className="btn ghost" onClick={() => setForm(p)}>Tahrirlash</button>
                  <button className="btn danger" onClick={() => del(p)}>O'chirish</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {form && (
        <div className="modal" onClick={() => setForm(null)}>
          <div className="box" onClick={(e) => e.stopPropagation()}>
            <h3>{form.id ? 'Pizzani tahrirlash' : 'Yangi pizza'}</h3>
            <label>Nomi<input {...f('name')} /></label>
            <label>Rasm URL<input {...f('imageUrl')} /></label>
            <label>Tarkibi (vergul bilan ajrating)<textarea rows="3" {...f('description')} /></label>
            <label>Kategoriya<input {...f('category')} /></label>
            <div className="two">
              <label>Eski narx<input type="number" {...f('oldPrice')} /></label>
              <label>Yangi narx<input type="number" {...f('newPrice')} /></label>
            </div>
            <div className="acts"><button className="btn ghost" onClick={() => setForm(null)}>Bekor qilish</button><button className="btn" onClick={save}>Saqlash</button></div>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [tab, setTab] = useState('orders');
  if (!sessionStorage.getItem('key')) return <Login />;
  return (
    <div className="shell">
      <header>
        <b>🍕 Pizza Admin</b>
        <nav>
          <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>Buyurtmalar</button>
          <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>Mahsulotlar</button>
        </nav>
      </header>
      <main>{tab === 'orders' ? <Orders /> : <Products />}</main>
    </div>
  );
}
