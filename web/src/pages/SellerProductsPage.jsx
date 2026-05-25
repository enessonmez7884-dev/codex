import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function SellerProductsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState('');
  const [editId, setEditId] = useState('');
  const [editForm, setEditForm] = useState({ title: '', price: 0, description: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function load(targetPage = page) {
    setMessage('');
    try {
      const data = await api.myProducts(targetPage, 10);
      const items = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []);
      setProducts(items);
      setPage(data?.page || targetPage);
      setTotalPages(data?.totalPages || 1);
    } catch (err) {
      setMessage(err.message);
      setProducts([]);
    }
  }

  useEffect(() => {
    if (user) load(1);
  }, [user]);

  async function removeProduct(id) {
    setMessage('');
    setBusyId(id);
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

  function startEdit(p) {
    setEditId(p._id);
    setEditForm({ title: p.title, price: p.price, description: p.description || '' });
  }

  async function saveEdit(id) {
    setBusyId(id);
    setMessage('');
    try {
      await api.updateProductMeta(id, {
        title: editForm.title,
        price: Number(editForm.price),
        description: editForm.description
      });
      setMessage('Ürün güncellendi.');
      setEditId('');
      await load();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusyId('');
    }
  }

  if (!user) return <main className="max-w-6xl mx-auto px-4 py-12">Bu sayfa için giriş yap.</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Satıcı Ürünlerim</h1>
        <div className="flex gap-2">
          <Link to="/seller/create" className="border border-cyan-500 text-cyan-300 px-3 py-2 rounded text-sm">Yeni Ürün</Link>
          <button onClick={() => load()} className="border border-slate-700 px-3 py-2 rounded text-sm">Yenile</button>
        </div>
      </div>

      {products.length === 0 ? (
        <p className="mt-6 text-slate-400">Henüz ürünün yok.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {products.map((p) => (
            <li key={p._id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              {editId === p._id ? (
                <div className="space-y-2">
                  <input className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2" value={editForm.title} onChange={(e)=>setEditForm((f)=>({...f,title:e.target.value}))} />
                  <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2" value={editForm.price} onChange={(e)=>setEditForm((f)=>({...f,price:e.target.value}))} />
                  <textarea className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2" value={editForm.description} onChange={(e)=>setEditForm((f)=>({...f,description:e.target.value}))} />
                  <div className="flex gap-2">
                    <button disabled={busyId===p._id} onClick={() => saveEdit(p._id)} className="text-xs border border-emerald-500 text-emerald-300 px-2 py-1 rounded">Kaydet</button>
                    <button onClick={() => setEditId('')} className="text-xs border border-slate-600 px-2 py-1 rounded">İptal</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{p.title}</p>
                    <p className="text-xs text-slate-400">{p.category} · ₺{p.price} · İndirme: {p.downloadsCount || 0}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => startEdit(p)} className="text-xs border border-amber-500 text-amber-300 px-2 py-1 rounded">Düzenle</button>
                    <Link to="/seller/assets" className="text-xs border border-slate-700 px-2 py-1 rounded">Varlık Güncelle</Link>
                    <button disabled={busyId===p._id} onClick={() => removeProduct(p._id)} className="text-xs border border-rose-600 text-rose-300 px-2 py-1 rounded disabled:opacity-50">{busyId===p._id?'Siliniyor...':'Sil'}</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex items-center gap-2">
        <button disabled={page<=1} onClick={() => load(page-1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Önceki</button>
        <span className="text-xs text-slate-400">Sayfa {page} / {totalPages}</span>
        <button disabled={page>=totalPages} onClick={() => load(page+1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Sonraki</button>
      </div>

      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
