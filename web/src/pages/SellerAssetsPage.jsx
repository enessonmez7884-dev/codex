import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function SellerAssetsPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.myProducts()
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));
  }, []);

  async function submitUpdate(e) {
    e.preventDefault();
    setMessage('');

    if (!selectedId) {
      setMessage('Lütfen bir ürün seç.');
      return;
    }

    if (!file && !image) {
      setMessage('En az bir dosya seçmelisin.');
      return;
    }

    try {
      setBusy(true);
      await api.updateProductAssets(selectedId, file, image);
      setMessage('Ürün varlıkları güncellendi.');
      setFile(null);
      setImage(null);
      e.target.reset();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return <main className="max-w-6xl mx-auto px-4 py-12">Bu sayfa için giriş yapmalısın.</main>;
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">Satıcı Varlık Yönetimi</h1>
      <p className="text-slate-300 mt-2">Yayınladığın ürünlerin dosya ve görsellerini güncelle.</p>

      <form onSubmit={submitUpdate} className="mt-8 max-w-2xl rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <div>
          <label className="text-sm text-slate-300">Ürün</label>
          <select className="w-full mt-1 bg-slate-950 border border-slate-700 rounded px-3 py-2" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            <option value="">Ürün seç</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>{p.title}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm text-slate-300">Yeni Plugin Dosyası (.jar/.zip)</label>
          <input type="file" className="w-full mt-1" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </div>

        <div>
          <label className="text-sm text-slate-300">Yeni Ürün Görseli</label>
          <input type="file" className="w-full mt-1" onChange={(e) => setImage(e.target.files?.[0] || null)} />
        </div>

        <button disabled={busy} className="bg-cyan-500 disabled:opacity-50 text-slate-900 px-4 py-2 rounded font-semibold">{busy ? 'Güncelleniyor...' : 'Varlıkları Güncelle'}</button>
      </form>

      {message && <p className="mt-4 text-sm text-cyan-300">{message}</p>}
    </main>
  );
}
