import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function SellerCreateProductPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: 0,
    category: 'minecraft_plugin',
    fileUrl: '',
    imageUrl: ''
  });
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [myProducts, setMyProducts] = useState([]);

  async function loadMine() {
    const products = await api.myProducts();
    setMyProducts(Array.isArray(products) ? products : []);
  }

  useEffect(() => {
    if (user) loadMine().catch(() => setMyProducts([]));
  }, [user]);

  async function uploadAssets() {
    if (!file || !image) throw new Error('Dosya ve görsel zorunlu');
    const uploaded = await api.createProductAssets(file, image);
    setForm((p) => ({ ...p, fileUrl: uploaded.fileUrl, imageUrl: uploaded.imageUrl }));
    return uploaded;
  }

  async function createProduct(e) {
    e.preventDefault();
    setMessage('');
    try {
      if (!form.fileUrl || !form.imageUrl) {
        await uploadAssets();
      }

      await api.createProduct({
        ...form,
        price: Number(form.price)
      });
      setMessage('Ürün oluşturuldu.');
      setForm({ title: '', description: '', price: 0, category: 'minecraft_plugin', fileUrl: '', imageUrl: '' });
      setFile(null);
      setImage(null);
      await loadMine();
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!user) return <main className="max-w-6xl mx-auto px-4 py-12">Bu sayfa için giriş yap.</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">Satıcı Ürün Oluştur</h1>
      <form onSubmit={createProduct} className="mt-6 rounded-xl bg-slate-900 border border-slate-800 p-5 space-y-3 max-w-3xl">
        <input className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2" placeholder="Başlık" value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} />
        <textarea className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 min-h-28" placeholder="Açıklama" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
        <div className="grid md:grid-cols-2 gap-3">
          <input type="number" className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2" placeholder="Fiyat" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} />
          <select className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}>
            <option value="minecraft_plugin">minecraft_plugin</option>
            <option value="discord_bot">discord_bot</option>
          </select>
        </div>
        <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <input type="file" onChange={(e) => setImage(e.target.files?.[0] || null)} />
        <button className="bg-cyan-500 text-slate-900 px-4 py-2 rounded font-semibold">Ürünü Yayınla</button>
      </form>
      {message && <p className="mt-4 text-cyan-300 text-sm">{message}</p>}

      <section className="mt-10">
        <h2 className="text-xl font-bold">Ürünlerim</h2>
        <ul className="mt-3 space-y-2">
          {myProducts.map((p) => <li key={p._id} className="text-sm text-slate-300">• {p.title} ({p.category})</li>)}
        </ul>
      </section>
    </main>
  );
}
