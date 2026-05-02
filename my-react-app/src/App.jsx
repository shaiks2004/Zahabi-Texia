import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Footer from "./Components/Footer";
import Header from "./Components/Header";
import Categories from "./Components/Categories";
import "./App.css";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminApp from "./admin/AdminApp";
import { getPublicProducts } from './lib/publicApi';

function PublicApp() {
  const [view, setView] = useState('home');
  const [authMode, setAuthMode] = useState('login');
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const handleSuccess = () => setView('home');
  const handleEnquiry = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    document.body.classList.toggle('modal-open', view === 'auth');
    return () => document.body.classList.remove('modal-open');
  }, [view]);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setProductsLoading(true);
      const { data } = await getPublicProducts({ limit: 12 });
      if (!active) return;
      setProducts(data || []);
      setProductsLoading(false);
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setView('auth');
  };

  const closeAuth = () => setView('home');

  return (
    <div className="site-shell">
      <Header
        onAuth={() => openAuth('login')}
        onEnquiry={handleEnquiry}
      />

      <main className="site-main">
        {view === 'home' && (
          <div className="home-content">
            <section className="category-section" id="category">
              <p className="home-section__label">Category</p>
              <h2>Shop by Category</h2>
              <Categories />
            </section>

            <section className="py-16 px-6 md:px-12 lg:px-20 bg-[#f5efe6]" id="products">
              <div className="text-center mb-12">
                <p className="text-xs tracking-[0.4em] text-yellow-700 mb-3 uppercase">
                  Handmade. Elegant. Timeless.
                </p>

                <h2 className="text-4xl md:text-5xl font-serif text-[#3b2a1e] mb-4">
                  Featured Products
                </h2>

                <p className="max-w-xl mx-auto text-sm text-gray-600">
                  Discover products uploaded by the admin. New items appear here automatically.
                </p>
              </div>

              {productsLoading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="animate-pulse">
                      <div className="rounded-xl bg-black/5 h-56" />
                      <div className="mt-3 space-y-2">
                        <div className="h-4 bg-black/5 rounded w-3/4 mx-auto" />
                        <div className="h-3 bg-black/5 rounded w-1/3 mx-auto" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : products.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                  {products.map((product) => (
                    <article key={product.id} className="group cursor-pointer">
                      <div className="relative overflow-hidden rounded-xl shadow-md bg-white">
                        <img
                          src={product.image_url || 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=60'}
                          alt={product.name}
                          className="w-full h-56 object-cover transition duration-500 group-hover:scale-105"
                        />

                        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition" />
                      </div>

                      <div className="mt-3 text-center">
                        <h3 className="text-sm font-medium text-[#3b2a1e]">
                          {product.name}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {product.categories?.name || 'Handmade Textile'}
                        </p>
                        <p className="text-xs text-gray-500">₹{Number(product.price || 0).toLocaleString('en-IN')}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#c9a84c55] bg-white/60 p-10 text-center">
                  <p className="text-sm text-[#3b2a1e]">No products have been uploaded yet.</p>
                  <p className="mt-2 text-xs text-gray-500">Once the admin adds products, they will show up here automatically.</p>
                </div>
              )}

              <div className="text-center mt-12">
                <button className="px-6 py-3 bg-[#3b2a1e] text-white rounded-xl hover:opacity-90 transition">
                  View All Products
                </button>
              </div>
            </section>
          </div>
        )}

        {view === 'auth' && (
          <div className="auth-modal" role="dialog" aria-modal="true" aria-label="Authentication popup">
            <div className="auth-modal__backdrop" onClick={closeAuth} />
            <div className="auth-modal__panel">
              {authMode === 'login' ? (
                <Login
                  onSwitch={() => setAuthMode('register')}
                  onSuccess={handleSuccess}
                  onClose={closeAuth}
                />
              ) : (
                <Register
                  onSwitch={() => setAuthMode('login')}
                  onSuccess={handleSuccess}
                  onClose={closeAuth}
                />
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

function App() {
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) {
    return <AdminApp />;
  }

  return <PublicApp />;
}

export default App;

