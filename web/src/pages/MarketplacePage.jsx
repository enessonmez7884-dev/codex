import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../lib/api';

const demoProducts = [
  { _id: '1', title: 'SkyBlock Core', category: 'minecraft_plugin', price: 799 },
  { _id: '2', title: 'Moderation Pro Bot', category: 'discord_bot', price: 349 },
  { _id: '3', title: 'Economy X', category: 'minecraft_plugin', price: 499 }
];

export default function MarketplacePage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function load(targetPage = page) {
    try {
      const d = await api.products(targetPage, 12);
      if (Array.isArray(d?.items)) {
        setProducts(d.items);
        setPage(d.page || targetPage);
        setTotalPages(d.totalPages || 1);
      } else {
        setProducts(Array.isArray(d) ? d : demoProducts);
      }
    } catch {
      setProducts(demoProducts);
      setTotalPages(1);
    }
  }

  useEffect(() => {
    load(1);
  }, []);

  async function buy(productId) {
    if (!user) {
      setNotice('Satın alma için önce giriş yapmalısın.');
      return;
    }
    setBusyId(productId);
    setNotice('');
    try {
      await api.manualPurchase(productId);
      setNotice('Satın alma kaydı oluşturuldu. İndirilebilir ürünler panelde görünecek.');
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusyId('');
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">Plugin & Bot Pazaryeri</h1>
      <div className="grid md:grid-cols-3 gap-5 mt-8">
        {products.map((p) => (
          <article key={p._id} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-xs text-cyan-400 uppercase">{p.category}</p>
            <h2 className="text-xl font-semibold mt-2">{p.title}</h2>
            <p className="mt-4 text-lg font-bold">₺{p.price}</p>
            <button onClick={() => buy(p._id)} disabled={busyId===p._id} className="mt-5 w-full bg-cyan-500 disabled:opacity-50 text-slate-900 py-2 rounded-md font-semibold">{busyId===p._id?'İşleniyor...':'Satın Al'}</button>
          </article>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-2">
        <button disabled={page<=1} onClick={() => load(page-1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Önceki</button>
        <span className="text-xs text-slate-400">Sayfa {page} / {totalPages}</span>
        <button disabled={page>=totalPages} onClick={() => load(page+1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Sonraki</button>
      </div>

      {notice && <p className='mt-6 text-sm text-cyan-300'>{notice}</p>}
    </main>
  );
}
