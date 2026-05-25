import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-14">
      <section className="grid lg:grid-cols-2 gap-8 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-black leading-tight">Minecraft Plugin Pazaryeri + Discord Bot SaaS</h1>
          <p className="text-slate-300 mt-5">Nexora ile eklentilerini sat, lisanslarını yönet, güvenli indirme ve otomatik Discord abonelik altyapısını kullan.</p>
          <div className="mt-8 flex gap-4">
            <Link className="bg-cyan-500 text-slate-900 px-5 py-3 rounded-lg font-semibold" to="/marketplace">Pazaryeri</Link>
            <Link className="border border-slate-700 px-5 py-3 rounded-lg font-semibold" to="/pricing">Fiyatlandırma</Link>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 p-6 bg-slate-900">
          <h2 className="text-xl font-bold">Öne Çıkan Özellikler</h2>
          <ul className="mt-4 space-y-3 text-slate-300">
            <li>• 120 saniyelik presigned güvenli indirme linkleri</li>
            <li>• Discord guild bazlı lisans takibi ve otomatik sonlandırma</li>
            <li>• Satıcı paneli, bilet sistemi ve webhook tabanlı ödeme aktivasyonu</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
