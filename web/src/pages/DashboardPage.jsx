import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [summary, setSummary] = useState({
    totalProducts: 0,
    totalTickets: 0,
    openTickets: 0,
    totalPurchases: 0,
    activeSubscriptions: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [newTicket, setNewTicket] = useState({ title: '', message: '' });
  const [error, setError] = useState('');
  const [ticketPage, setTicketPage] = useState(1);
  const [ticketTotalPages, setTicketTotalPages] = useState(1);

  async function loadData(targetPage = ticketPage) {
    setLoading(true);
    setError('');
    try {
      const [ticketData, summaryData] = await Promise.all([api.myTickets(targetPage, 8), api.dashboardSummary()]);
      const items = Array.isArray(ticketData?.items) ? ticketData.items : (Array.isArray(ticketData) ? ticketData : []);
      setTickets(items);
      setTicketPage(ticketData?.page || targetPage);
      setTicketTotalPages(ticketData?.totalPages || 1);
      setSummary(summaryData || {});
    } catch (err) {
      setError(err.message);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      loadData(1);
    } else {
      setTickets([]);
      setLoading(false);
    }
  }, [user]);

  const openCount = useMemo(() => tickets.filter((t) => t.status === 'open').length, [tickets]);

  async function createTicket(e) {
    e.preventDefault();
    setError('');
    try {
      await api.createTicket(newTicket);
      setNewTicket({ title: '', message: '' });
      await loadData(1);
    } catch (err) {
      setError(err.message);
    }
  }

  async function closeTicket(id) {
    setError('');
    try {
      await api.closeTicket(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold">Nexora Dashboard</h1>
        <p className="mt-4 text-slate-300">Dashboard için önce giriş yapmalısın.</p>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">Nexora Dashboard</h1>
      <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-5 mt-8">
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-5"><p className="text-slate-400 text-sm">Ürün</p><p className="text-3xl font-black mt-2">{summary.totalProducts ?? 0}</p></div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-5"><p className="text-slate-400 text-sm">Toplam Ticket</p><p className="text-3xl font-black mt-2">{summary.totalTickets ?? tickets.length}</p></div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-5"><p className="text-slate-400 text-sm">Açık Ticket</p><p className="text-3xl font-black mt-2">{summary.openTickets ?? openCount}</p></div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-5"><p className="text-slate-400 text-sm">Satın Alma</p><p className="text-3xl font-black mt-2">{summary.totalPurchases ?? 0}</p></div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-5"><p className="text-slate-400 text-sm">Aktif Lisans</p><p className="text-3xl font-black mt-2">{summary.activeSubscriptions ?? 0}</p></div>
        <div className="rounded-xl bg-slate-900 border border-slate-800 p-5"><p className="text-slate-400 text-sm">Toplam Gelir</p><p className="text-3xl font-black mt-2">₺{summary.totalRevenue ?? 0}</p></div>
      </div>

      <section className="mt-10 grid lg:grid-cols-2 gap-6">
        <form onSubmit={createTicket} className="rounded-xl bg-slate-900 border border-slate-800 p-5">
          <h2 className="text-xl font-bold">Yeni Destek Talebi</h2>
          <input className="w-full mt-4 bg-slate-950 border border-slate-700 rounded px-3 py-2" placeholder="Başlık" value={newTicket.title} onChange={(e) => setNewTicket((p) => ({ ...p, title: e.target.value }))} />
          <textarea className="w-full mt-3 bg-slate-950 border border-slate-700 rounded px-3 py-2 min-h-28" placeholder="Mesaj" value={newTicket.message} onChange={(e) => setNewTicket((p) => ({ ...p, message: e.target.value }))} />
          <button className="mt-3 bg-cyan-500 text-slate-900 px-4 py-2 rounded font-semibold">Ticket Oluştur</button>
          {error && <p className="text-rose-400 text-sm mt-3">{error}</p>}
        </form>

        <div className="rounded-xl bg-slate-900 border border-slate-800 p-5">
          <h2 className="text-xl font-bold">Ticketlarım</h2>
          {loading ? <p className="text-slate-400 mt-4">Yükleniyor...</p> : tickets.length === 0 ? <p className="text-slate-400 mt-4">Henüz ticket yok.</p> : (
            <ul className="mt-4 space-y-3">
              {tickets.map((t) => (
                <li key={t._id} className="border border-slate-800 rounded p-3">
                  <div className="flex items-center justify-between gap-2">
                    <Link to={`/dashboard/tickets/${t._id}`} className="font-semibold hover:underline">{t.title}</Link>
                    <span className={`text-xs px-2 py-1 rounded ${t.status === 'open' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'}`}>{t.status}</span>
                  </div>
                  {t.status === 'open' && <button onClick={() => closeTicket(t._id)} className="mt-2 text-xs border border-slate-700 rounded px-2 py-1">Ticket Kapat</button>}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex items-center gap-2">
            <button disabled={ticketPage<=1} onClick={() => loadData(ticketPage-1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Önceki</button>
            <span className="text-xs text-slate-400">Sayfa {ticketPage} / {ticketTotalPages}</span>
            <button disabled={ticketPage>=ticketTotalPages} onClick={() => loadData(ticketPage+1)} className="text-xs border border-slate-700 px-2 py-1 rounded disabled:opacity-50">Sonraki</button>
          </div>
        </div>
      </section>
    </main>
  );
}
