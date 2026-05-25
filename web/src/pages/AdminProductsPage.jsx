import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function AdminProductsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState('');

  async function load(targetPage = page) {
    setMessage('');
    try {
      const data = await api.myProducts(targetPage, 20);
      setItems(Array.isArray(data?.items) ? data.items : []);
      setPage(data?.page || targetPage);
      setTotalPages(data?.totalPages || 1);
    } catch (err) {
      setMessage(err.message);
      setItems([]);
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') load(1);
  }, [user]);

  async function remove(id) {
    setBusyId(id);
    setMessage('');
    try {
      await api.deleteProduct(id);
      setMessage('Ürün silindi.');
      await load();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusyId('');
    }
  }

  if (!user) return <main className="max-w-6xl mx-auto px-4 py-12">Giriş yapmalısın.</main>;
  if (user.role !== 'admin') return <main className="max-w-6xl mx-auto px-4 py-12">Bu sayfaya yalnızca admin erişebilir.</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">Admin Ürün Yönetimi</h1>
      {items.length === 0 ? (
        <p className="mt-4 text-slate-400">Kayıt yok.</p>
      ) : (
        <ul className="mt-6 space-y-2">
          {items.map((x) => (
            <li key={x._id} className="rounded border border-slate-800 bg-slate-900 p-3 text-sm flex items-center justify-between gap-3">
              <div>
                <p><strong>{x.title}</strong> · ₺{x.price}</p>
                <p className="text-xs text-slate-400">{x.category} · İndirme: {x.downloadsCount || 0}</p>
              </div>
              <button disabled={busyId===x._id} onClick={() => remove(x._id)} className="text-xs border border-rose-600 text-rose-300 px-2 py-1 rounded disabled:opacity-50">
                {busyId===x._id?'Siliniyor...':'Sil'}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex items-center gap-2">
        <button disabled={page<=1} onClick={() => load(page-1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Önceki</button>
        <span className="text-xs text-slate-400">Sayfa {page} / {totalPages}</span>
        <button disabled={page>=totalPages} onClick={() => load(page+1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Sonraki</button>
      </div>
      {message && <p className="mt-3 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
