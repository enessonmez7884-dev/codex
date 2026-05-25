import React from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import PricingPage from './pages/PricingPage';
import DashboardPage from './pages/DashboardPage';
import TicketDetailPage from './pages/TicketDetailPage';
import MyPurchasesPage from './pages/MyPurchasesPage';
import SellerAssetsPage from './pages/SellerAssetsPage';
import SellerCreateProductPage from './pages/SellerCreateProductPage';
import SellerProductsPage from './pages/SellerProductsPage';
import AdminPurchasesPage from './pages/AdminPurchasesPage';
import AdminTicketsPage from './pages/AdminTicketsPage';
import AdminProductsPage from './pages/AdminProductsPage';
import { AuthProvider, useAuth } from './hooks/useAuth';
import AuthPanel from './components/AuthPanel';

function Nav() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const canSell = user?.role === 'admin' || user?.role === 'seller';

  return (
    <header className="border-b border-slate-800 sticky top-0 bg-slate-950/90 backdrop-blur z-50">
      <nav className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <Link to="/" className="text-xl font-bold text-cyan-400">Nexora</Link>
        <div className="flex gap-6 text-sm flex-wrap">
          <Link to="/marketplace">Pazaryeri</Link>
          <Link to="/pricing">Lisans</Link>
          <Link to="/dashboard">Panel</Link>
          {user && <Link to="/purchases">Satın Aldıklarım</Link>}
          {canSell && <Link to="/seller/assets">Varlık Yönetimi</Link>}
          {canSell && <Link to="/seller/create">Ürün Oluştur</Link>}
          {canSell && <Link to="/seller/products">Ürünlerim</Link>}
          {isAdmin && <Link to="/admin/purchases">Admin Satın Almalar</Link>}
          {isAdmin && <Link to="/admin/tickets">Admin Ticketlar</Link>}
          {isAdmin && <Link to="/admin/products">Admin Ürünler</Link>}
        </div>
        <AuthPanel />
      </nav>
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div>
        <Nav />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/dashboard/tickets/:id" element={<TicketDetailPage />} />
          <Route path="/purchases" element={<MyPurchasesPage />} />
          <Route path="/seller/assets" element={<SellerAssetsPage />} />
          <Route path="/seller/create" element={<SellerCreateProductPage />} />
          <Route path="/seller/products" element={<SellerProductsPage />} />
          <Route path="/admin/purchases" element={<AdminPurchasesPage />} />
          <Route path="/admin/tickets" element={<AdminTicketsPage />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
