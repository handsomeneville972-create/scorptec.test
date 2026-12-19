import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ShopProvider } from './context/ShopContext';
import Header from './components/Header';
import Footer from './components/Footer';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Categories from './pages/Categories';
import ProductDetail from './pages/ProductDetail';
import Live from './pages/Live';
import Sell from './pages/Sell';
import Yard from './pages/Yard';
import Official from './pages/Official';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderDetail from './pages/OrderDetail';
import StorePage from './pages/StorePage';
import NotFound from './pages/NotFound';

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ShopProvider>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col overflow-x-clip bg-bone text-ink">
            <Header />
            <main className="flex-1 pb-16 lg:pb-0">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/category/:cat" element={<Home />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/live" element={<Live />} />
                <Route path="/sell" element={<Sell />} />
                <Route path="/yard" element={<Yard />} />
                <Route path="/official" element={<Official />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/orders/:id" element={<OrderDetail />} />
                <Route path="/store/:slug" element={<StorePage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
            <BottomNav />
          </div>
        </ShopProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
