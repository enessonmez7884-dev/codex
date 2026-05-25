import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function MyPurchasesPage() {
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  async function loadPurchases(targetPage = page) {
    setLoading(true);
    setMessage('');
    try {
      const data = await api.myPurchases(targetPage, 10);
      const items = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []);
      setPurchases(items);
      setPage(data?.page || targetPage);
      setTotalPages(data?.totalPages || 1);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user) {
      setPurchases([]);
      setLoading(false);
      return;
    }
    loadPurchases(1);
  }, [user]);

  async function generateLink(purchaseId) {
    setMessage('');
    setBusyId(purchaseId);
    try {
      const data = await api.purchaseDownloadLink(purchaseId);
      window.open(data.downloadUrl, '_blank', 'noopener,noreferrer');
      setMessage('İndirme linki oluşturuldu (120 sn geçerli).');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusyId('');
    }
  }

  if (!user) return <main className="max-w-6xl mx-auto px-4 py-12">Satın almaları görmek için giriş yap.</main>;

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Satın Aldıklarım</h1>
        <button onClick={() => loadPurchases()} className="border border-slate-700 rounded px-3 py-2 text-sm">Yenile</button>
      </div>
      {loading ? (
        <p className="mt-4 text-slate-400">Yükleniyor...</p>
      ) : purchases.length === 0 ? (
        <p className="mt-4 text-slate-400">Henüz satın alma yok.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {purchases.map((p) => (
            <li key={p._id} className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{p.productId?.title || 'Ürün'}</p>
                <p className="text-xs text-slate-400">{p.productId?.category} · ₺{p.amount}</p>
              </div>
              <button disabled={busyId===p._id} onClick={() => generateLink(p._id)} className="border border-cyan-400 text-cyan-300 px-3 py-2 rounded text-sm disabled:opacity-50">
                {busyId===p._id ? 'Üretiliyor...' : 'İndirme Linki Üret'}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex items-center gap-2">
        <button disabled={page<=1} onClick={() => loadPurchases(page-1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Önceki</button>
        <span className="text-xs text-slate-400">Sayfa {page} / {totalPages}</span>
        <button disabled={page>=totalPages} onClick={() => loadPurchases(page+1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Sonraki</button>
      </div>

      {message && <p className="text-sm text-cyan-300 mt-4">{message}</p>}
    </main>
  );
}
