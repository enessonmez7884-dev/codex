import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function AuthPanel() {
  const { user, login, register, logout, loading } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');

  if (loading) return <div className="text-sm text-slate-400">Oturum kontrol ediliyor...</div>;
  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-300">{user.email}</span>
        <button className="text-xs border border-slate-700 rounded px-3 py-1" onClick={logout}>Çıkış</button>
      </div>
    );
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password });
      else await register(form);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
      {mode === 'register' && <input className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" placeholder="Ad" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} />}
      <input className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" placeholder="Email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} />
      <input type="password" className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs" placeholder="Şifre" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} />
      <button className="text-xs bg-cyan-500 text-slate-900 rounded px-3 py-1">{mode === 'login' ? 'Giriş' : 'Kayıt'}</button>
      <button type="button" className="text-xs border border-slate-700 rounded px-2 py-1" onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Kayıt ol':'Girişe dön'}</button>
      {error && <span className="text-xs text-rose-400">{error}</span>}
    </form>
  );
}
