export const tg = window.Telegram?.WebApp;
tg?.ready?.();
tg?.expand?.();

// Backend manzili (Render). Vercel'da VITE_API_URL orqali beriladi.
const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function req(path, opts = {}) {
  const r = await fetch(API_URL + '/api/client' + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'x-init-data': tg?.initData || '',
      'ngrok-skip-browser-warning': '1',
    },
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'Xatolik');
  return data;
}

export const api = {
  products: () => req('/products'),
  me: () => req('/me'),
  orders: () => req('/orders'),
  quote: (body) => req('/quote', { method: 'POST', body: JSON.stringify(body) }),
  order: (body) => req('/orders', { method: 'POST', body: JSON.stringify(body) }),
};

export const money = (n) => Number(n).toLocaleString('ru-RU') + " so'm";

export const fmtItem = (i) => (i.promo ? i.name : `${i.name} × ${i.qty}`);
