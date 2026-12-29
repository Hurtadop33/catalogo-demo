import React, { useState, useEffect } from 'react';
import {
  ShoppingBag, Search, Plus, Minus, Trash2, X, Lock,
  LogOut, Edit3, Check, MessageCircle, ArrowLeft, Package
} from 'lucide-react';

// CONFIGURACIÓN DE LA TIENDA (Cambia esto para cada cliente)
const STORE_CONFIG = {
  name: "AURA PARFUMS",
  tagline: "Alta perfumería y fragancias árabes originales en Colombia",
  whatsapp: "573215003445", // Cambia por tu número con código de país (57)
  adminPin: "1234",         // PIN temporal para entrar al panel /admin
};

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Lattafa Khamrah EDP 100ml",
    price: 195000,
    category: "Dulce / Especiado",
    description: "Notas de canela, dátiles, vainilla y praliné. Excelente fijación para clima frío.",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80",
    inStock: true
  },
  {
    id: 2,
    name: "Afnan Turathi Blue EDP 90ml",
    price: 210000,
    category: "Fresco / Cítrico",
    description: "Cítricos vibrantes, ámbar y maderas. Versátil para uso diario y oficina.",
    image: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600&q=80",
    inStock: true
  },
  {
    id: 3,
    name: "Armaf Odyssey Mandarin Sky 100ml",
    price: 165000,
    category: "Dulce / Especiado",
    description: "Salida de mandarina y azafrán con fondo de caramelo y haba tonka.",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&q=80",
    inStock: true
  },
  {
    id: 4,
    name: "Versace Eros EDT 100ml",
    price: 360000,
    category: "Fresco / Cítrico",
    description: "Menta, manzana verde y vainilla. Un clásico para noche y salidas.",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80",
    inStock: true
  },
  {
    id: 5,
    name: "JPG Le Male Elixir 125ml",
    price: 540000,
    category: "Amaderado / Noche",
    description: "Lavanda, miel, tabaco y vainilla. Proyección intensa y duradera.",
    image: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=600&q=80",
    inStock: true
  },
  {
    id: 6,
    name: "Afnan 9 AM Dive EDP 100ml",
    price: 185000,
    category: "Fresco / Cítrico",
    description: "Acuático, fresco y limpio con notas de limón, menta y grosellas.",
    image: "https://images.unsplash.com/photo-1615634260167-c8cdede054de?w=600&q=80",
    inStock: false
  }
];

const formatCOP = (value) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);

export default function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('store_products_v1');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addedId, setAddedId] = useState(null);
  const [search, setSearch] = useState('');
const [selectedCategory, setSelectedCategory] = useState('Todos');
  // Datos del cliente para el pedido
  const [customer, setCustomer] = useState({ name: '', city: '', address: '', payment: 'Transferencia / Nequi' });

  // Estados de Admin
  const [view, setView] = useState('store'); // 'store' | 'login' | 'admin'
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '', price: '', category: 'Dulce / Especiado', description: '', image: '', inStock: true
  });

  useEffect(() => {
    localStorage.setItem('store_products_v1', JSON.stringify(products));
  }, [products]);

  const categories = ['Todos', ...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(p => {
    const matchCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                        p.description.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  // Funciones de carrito
  const addToCart = (product) => {
  setCart(prev => {
    const exists = prev.find(item => item.id === product.id);
    if (exists) {
      return prev.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
    }
    return [...prev, { ...product, qty: 1 }];
  });
  setAddedId(product.id);
  setTimeout(() => setAddedId(null), 1200);
};

  const updateQty = (id, delta) => {
    setCart(prev =>
      prev.map(item => item.id === id ? { ...item, qty: item.qty + delta } : item)
          .filter(item => item.qty > 0)
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const sendWhatsAppOrder = () => {
    if (!customer.name.trim()) {
      alert('Por favor ingresa tu nombre para armar el pedido.');
      return;
    }
    const itemsText = cart
      .map(i => `• ${i.qty}x ${i.name} (${formatCOP(i.price * i.qty)})`)
      .join('\n');

    const msg = `Hola *${STORE_CONFIG.name}*, quiero hacer el siguiente pedido:\n\n${itemsText}\n\n*Total:* ${formatCOP(cartTotal)}\n\n*Datos de envío:*\nNombre: ${customer.name}\nCiudad: ${customer.city || 'No indicada'}\nDirección: ${customer.address || 'Por confirmar'}\nPago: ${customer.payment}`;

    window.open(`https://wa.me/${STORE_CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  // Funciones Admin
  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput === STORE_CONFIG.adminPin) {
      setView('admin');
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) return;

    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? {
        ...newProduct, id: editingProduct.id, price: Number(newProduct.price)
      } : p));
      setEditingProduct(null);
    } else {
      setProducts(prev => [{
        ...newProduct,
        id: Date.now(),
        price: Number(newProduct.price),
        image: newProduct.image || 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80'
      }, ...prev]);
    }
    setNewProduct({ name: '', price: '', category: 'Dulce / Especiado', description: '', image: '', inStock: true });
  };

  const startEdit = (product) => {
    setEditingProduct(product);
    setNewProduct(product);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleStock = (id) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, inStock: !p.inStock } : p));
  };

  const deleteProduct = (id) => {
    if (window.confirm('¿Eliminar este producto del catálogo?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  // VISTA: LOGIN ADMIN
  if (view === 'login') {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <button onClick={() => setView('store')} className="text-zinc-400 hover:text-white flex items-center gap-2 text-sm mb-6">
            <ArrowLeft size={16} /> Volver a la tienda
          </button>
          <div className="flex items-center gap-2 mb-2">
            <Lock size={20} className="text-amber-400" />
            <h1 className="text-xl font-bold">Panel Administrador</h1>
          </div>
          <p className="text-sm text-zinc-400 mb-6">Ingresa tu PIN para gestionar productos. (Demo PIN: <b>1234</b>)</p>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN de acceso"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-400"
            />
            {pinError && <p className="text-red-400 text-xs">PIN incorrecto. Intenta con 1234.</p>}
            <button type="submit" className="w-full bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold py-3 rounded-xl transition">
              Entrar al Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  // VISTA: PANEL ADMIN
  if (view === 'admin') {
    return (
      <div className="min-h-screen bg-zinc-950 text-white p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 border-b border-zinc-800 pb-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <Package className="text-amber-400" /> Admin — {STORE_CONFIG.name}
              </h1>
              <p className="text-sm text-zinc-400">Agrega, edita o marca productos como agotados.</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setView('store')} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-sm flex items-center gap-2">
                <ArrowLeft size={16} /> Ver Tienda
              </button>
              <button onClick={() => setView('store')} className="px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl text-sm flex items-center gap-2">
                <LogOut size={16} /> Salir
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Formulario */}
            <form onSubmit={handleSaveProduct} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 h-fit">
              <h2 className="font-semibold text-lg">{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <input
                type="text"
                placeholder="Nombre del producto"
                required
                value={newProduct.name}
                onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm"
              />
              <input
                type="number"
                placeholder="Precio en COP (ej: 195000)"
                required
                value={newProduct.price}
                onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Categoría (ej: Dulce / Especiado)"
                value={newProduct.category}
                onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm"
              />
              <input
                type="url"
                placeholder="URL de la imagen (opcional)"
                value={newProduct.image}
                onChange={e => setNewProduct({ ...newProduct, image: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm"
              />
              <textarea
                placeholder="Descripción corta"
                rows={3}
                value={newProduct.description}
                onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm"
              />
              <label className="flex items-center gap-2 text-sm text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newProduct.inStock}
                  onChange={e => setNewProduct({ ...newProduct, inStock: e.target.checked })}
                  className="accent-amber-400"
                />
                Disponible en stock
              </label>
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-1">
                  <Check size={16} /> {editingProduct ? 'Guardar' : 'Agregar'}
                </button>
                {editingProduct && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setNewProduct({ name: '', price: '', category: 'Dulce / Especiado', description: '', image: '', inStock: true });
                    }}
                    className="px-4 bg-zinc-800 rounded-xl text-sm"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            {/* Lista de productos */}
            <div className="md:col-span-2 space-y-3">
              {products.map(p => (
                <div key={p.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center gap-4">
                  <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover bg-zinc-800" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{p.name}</h3>
                    <p className="text-amber-400 text-sm font-medium">{formatCOP(p.price)}</p>
                    <span className="text-xs text-zinc-400">{p.category}</span>
                  </div>
                  <button
                    onClick={() => toggleStock(p.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium ${p.inStock ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}
                  >
                    {p.inStock ? 'En stock' : 'Agotado'}
                  </button>
                  <button onClick={() => startEdit(p)} className="p-2 text-zinc-400 hover:text-white"><Edit3 size={18} /></button>
                  <button onClick={() => deleteProduct(p.id)} className="p-2 text-zinc-400 hover:text-red-400"><Trash2 size={18} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VISTA: TIENDA PÚBLICA
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Barra de anuncios */}
    <div className="bg-amber-400 text-zinc-950 text-center text-xs font-semibold py-2 px-4 tracking-wide">
      Envíos gratis en compras mayores a $250.000 COP • Pago contra entrega disponible
    </div>
      {/* Header */}
      <header className="sticky top-0 z-30 bg-zinc-950/85 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div>
            <h1 className="font-bold tracking-wider text-lg">{STORE_CONFIG.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setView('login')}
              className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-800"
            >
              <Lock size={13} /> Admin
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative bg-amber-400 hover:bg-amber-300 text-zinc-950 font-semibold px-4 py-2 rounded-full text-sm flex items-center gap-2 transition"
            >
              <ShoppingBag size={16} />
              <span>Carrito</span>
              {cartCount > 0 && (
                <span className="bg-zinc-950 text-amber-400 text-xs px-2 py-0.5 rounded-full">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-6 text-center">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
          {STORE_CONFIG.name}
        </h2>
        <p className="text-zinc-400 max-w-xl mx-auto text-sm md:text-base mb-6">
          {STORE_CONFIG.tagline}
        </p>

        {/* Buscador y Filtros */}
        <div className="max-w-xl mx-auto relative mb-5">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
          <input
            type="text"
            placeholder="Buscar fragancia..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-full pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-amber-400"
          />
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
                selectedCategory === cat
                  ? 'bg-amber-400 text-zinc-950'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Grid de Productos */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => (
            <div key={product.id} className="bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col">
              <div className="group bg-zinc-900/70 border border-zinc-800 hover:border-amber-400/60 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-amber-400/10 transition-all duration-300 rounded-2xl overflow-hidden flex flex-col">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                {!product.inStock && (
                  <span className="absolute top-3 right-3 bg-red-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Agotado
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-xs text-amber-400 font-medium mb-1">{product.category}</span>
                <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                <p className="text-zinc-400 text-xs mb-4 flex-1">{product.description}</p>
                <div className="group bg-zinc-900/70 border border-zinc-800 hover:border-amber-400/60 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-amber-400/10 transition-all duration-300 rounded-2xl overflow-hidden flex flex-col">
                  <span className="text-lg font-bold">{formatCOP(product.price)}</span>
                  <button
                  disabled={!product.inStock}
                  onClick={() => addToCart(product)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1 ${
                    addedId === product.id
                      ? 'bg-emerald-500 text-zinc-950'
                      : 'bg-white text-zinc-950 hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-zinc-500'
                  }`}
                >
                  {addedId === product.id ? (
                    <>
                      <Check size={14} /> Agregado
                    </>
                  ) : (
                    <>
                      <Plus size={14} /> Agregar
                    </>
                  )}
                </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
     {/* Botón flotante de WhatsApp */}
    <a
      href={`https://wa.me/${STORE_CONFIG.whatsapp}?text=${encodeURIComponent(`Hola ${STORE_CONFIG.name}, tengo una consulta sobre una fragancia.`)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribir por WhatsApp"
      className="fixed bottom-5 right-5 z-40 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 p-3.5 rounded-full shadow-lg shadow-emerald-500/30 hover:scale-110 transition-transform duration-200 flex items-center justify-center"
    >
      <MessageCircle size={24} />
    </a>

      {/* Drawer del Carrito */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="group bg-zinc-900/70 border border-zinc-800 hover:border-amber-400/60 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-amber-400/10 transition-all duration-300 rounded-2xl overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <h3 className="font-bold text-lg">Tu Pedido</h3>
              <button onClick={() => setIsCartOpen(false)} className="text-zinc-400 hover:text-white"><X /></button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cart.length === 0 ? (
                <p className="text-zinc-500 text-sm text-center py-10">Tu carrito está vacío.</p>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex items-center gap-3 bg-zinc-900 p-3 rounded-xl border border-zinc-800">
                    <img src={item.image} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold truncate">{item.name}</h4>
                      <p className="text-xs text-amber-400">{formatCOP(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-950 rounded-lg p-1 border border-zinc-800">
                      <button onClick={() => updateQty(item.id, -1)} className="p-1 hover:text-amber-400"><Minus size={14} /></button>
                      <span className="text-xs w-4 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, 1)} className="p-1 hover:text-amber-400"><Plus size={14} /></button>
                    </div>
                  </div>
                ))
              )}

              {cart.length > 0 && (
                <div className="pt-4 border-t border-zinc-800 space-y-3">
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Datos para el envío</p>
                  <input
                    type="text"
                    placeholder="Tu nombre completo *"
                    value={customer.name}
                    onChange={e => setCustomer({ ...customer, name: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Ciudad"
                    value={customer.city}
                    onChange={e => setCustomer({ ...customer, city: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Dirección o barrio"
                    value={customer.address}
                    onChange={e => setCustomer({ ...customer, address: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm"
                  />
                  <select
                    value={customer.payment}
                    onChange={e => setCustomer({ ...customer, payment: e.target.value })}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm"
                  >
                    <option>Transferencia / Nequi</option>
                    <option>Bancolombia</option>
                    <option>Pago contra entrega</option>
                  </select>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-4 border-t border-zinc-800 space-y-3">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-amber-400">{formatCOP(cartTotal)}</span>
                </div>
                <button
                  onClick={sendWhatsAppOrder}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle size={18} /> Enviar pedido por WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}