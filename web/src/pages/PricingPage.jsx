import React from 'react';

export default function PricingPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold">Discord Bot Lisans Paketleri</h1>
      <div className="grid md:grid-cols-3 gap-6 mt-8">
        {[
          ['Starter', '₺199/ay', '1 Sunucu, temel özellikler'],
          ['Growth', '₺499/ay', '5 Sunucu, öncelikli destek'],
          ['Enterprise', '₺1499/ay', 'Sınırsız sunucu, özel SLA']
        ].map(([name, price, desc]) => (
          <div key={name} className="border border-slate-800 bg-slate-900 rounded-xl p-6">
            <h2 className="text-xl font-bold">{name}</h2>
            <p className="text-2xl text-cyan-400 font-black mt-2">{price}</p>
            <p className="text-slate-300 mt-3">{desc}</p>
            <button className="mt-5 w-full border border-cyan-400 text-cyan-400 py-2 rounded-md">Paketi Seç</button>
          </div>
        ))}
      </div>
    </main>
  );
}
