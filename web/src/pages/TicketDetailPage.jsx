import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function loadTicket() {
    setLoading(true);
    setError('');
    try {
      const data = await api.ticketById(id);
      setTicket(data);
    } catch (err) {
      setError(err.message);
      setTicket(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadTicket();
    else {
      setLoading(false);
      setTicket(null);
    }
  }, [id, user]);

  async function sendMessage(e) {
    e.preventDefault();
    if (!message.trim()) return;
    setError('');
    setSending(true);
    try {
      await api.replyTicket(id, { message });
      setMessage('');
      await loadTicket();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (!user) return <main className="max-w-4xl mx-auto px-4 py-12">Bu sayfa için giriş yapmalısın.</main>;
  if (loading) return <main className="max-w-4xl mx-auto px-4 py-12">Yükleniyor...</main>;
  if (!ticket) return <main className="max-w-4xl mx-auto px-4 py-12">{error || 'Ticket bulunamadı'}</main>;

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <button onClick={() => navigate('/dashboard')} className="text-sm border border-slate-700 rounded px-3 py-1">← Dashboard</button>
      <h1 className="text-3xl font-bold mt-4">{ticket.title}</h1>
      <p className="text-sm text-slate-400 mt-1">Durum: {ticket.status}</p>

      <section className="mt-6 space-y-3">
        {ticket.messages?.map((m, idx) => (
          <div key={`${m.timestamp}-${idx}`} className="border border-slate-800 rounded p-3 bg-slate-900">
            <p className="text-xs text-slate-400">{new Date(m.timestamp).toLocaleString('tr-TR')}</p>
            <p className="mt-2">{m.message}</p>
          </div>
        ))}
      </section>

      {ticket.status === 'open' && (
        <form onSubmit={sendMessage} className="mt-6">
          <textarea
            className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 min-h-28"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Mesaj yaz..."
          />
          <button disabled={sending} className="mt-3 bg-cyan-500 disabled:opacity-50 text-slate-900 px-4 py-2 rounded font-semibold">
            {sending ? 'Gönderiliyor...' : 'Mesaj Gönder'}
          </button>
        </form>
      )}

      {error && <p className="text-rose-400 text-sm mt-3">{error}</p>}
    </main>
  );
}
