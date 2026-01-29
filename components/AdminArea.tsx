
import React, { useState, useEffect, useRef } from 'react';
import { storageService } from '../services/storageService';
import { Order, Product, Complement, AdminStats, CompanySettings } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AdminAreaProps {
  onSettingsUpdate: () => void;
}

const AdminArea: React.FC<AdminAreaProps> = ({ onSettingsUpdate }) => {
  const [isLogged, setIsLogged] = useState(() => sessionStorage.getItem('labarca_admin_auth') === 'true');
  const [passwordInput, setPasswordInput] = useState('');
  const [activeTab, setActiveTab] = useState<'orders' | 'config' | 'stats' | 'settings'>('orders');
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [complements, setComplements] = useState<Complement[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(storageService.getSettings());
  
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [editingComplement, setEditingComplement] = useState<Partial<Complement> | null>(null);

  const lastOrderCount = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
  }, []);

  const fetchData = () => {
    const freshOrders = storageService.getOrders();
    const freshProducts = storageService.getProducts();
    const freshComplements = storageService.getComplements();
    const freshSettings = storageService.getSettings();

    if (freshOrders.length > lastOrderCount.current && lastOrderCount.current > 0) {
      audioRef.current?.play().catch(e => console.log('Audio error:', e));
    }

    setOrders(freshOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setProducts(freshProducts);
    setComplements(freshComplements);
    setSettings(freshSettings);
    lastOrderCount.current = freshOrders.length;
  };

  useEffect(() => {
    if (isLogged) {
      fetchData();
      const interval = setInterval(fetchData, 5000);
      return () => clearInterval(interval);
    }
  }, [isLogged]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const currentSettings = storageService.getSettings();
    if (passwordInput.trim() === currentSettings.adminPassword) {
      setIsLogged(true);
      sessionStorage.setItem('labarca_admin_auth', 'true');
    } else {
      alert('Senha incorreta! Tente novamente.');
      setPasswordInput('');
    }
  };

  const handleLogout = () => {
    setIsLogged(false);
    sessionStorage.removeItem('labarca_admin_auth');
  };

  const toggleProductAvailability = (id: string) => {
    const updated = products.map(p => p.id === id ? {...p, available: !p.available} : p);
    setProducts(updated);
    storageService.saveProducts(updated);
  };

  const deleteProduct = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
      const updated = products.filter(p => p.id !== id);
      setProducts(updated);
      storageService.saveProducts(updated);
    }
  };

  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    
    let updated: Product[];
    if (editingProduct.id) {
      updated = products.map(p => p.id === editingProduct.id ? (editingProduct as Product) : p);
    } else {
      const newProduct: Product = {
        ...editingProduct as Product,
        id: Math.random().toString(36).substr(2, 9),
        available: true
      };
      updated = [...products, newProduct];
    }
    setProducts(updated);
    storageService.saveProducts(updated);
    setEditingProduct(null);
  };

  const toggleComplementAvailability = (id: string) => {
    const updated = complements.map(c => c.id === id ? {...c, available: !c.available} : c);
    setComplements(updated);
    storageService.saveComplements(updated);
  };

  const deleteComplement = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este complemento?')) {
      const updated = complements.filter(c => c.id !== id);
      setComplements(updated);
      storageService.saveComplements(updated);
    }
  };

  const saveComplement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingComplement) return;

    let updated: Complement[];
    if (editingComplement.id) {
      updated = complements.map(c => c.id === editingComplement.id ? (editingComplement as Complement) : c);
    } else {
      const newComplement: Complement = {
        ...editingComplement as Complement,
        id: Math.random().toString(36).substr(2, 9),
        available: true
      };
      updated = [...complements, newComplement];
    }
    setComplements(updated);
    storageService.saveComplements(updated);
    setEditingComplement(null);
  };

  const handleSettingsSave = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.saveSettings(settings);
    onSettingsUpdate();
    alert('Configurações salvas com sucesso!');
  };

  const updateStatus = (orderId: string, status: Order['status']) => {
    storageService.updateOrderStatus(orderId, status);
    fetchData();
  };

  const getStats = (): AdminStats => ({
    totalOrders: orders.length,
    completedOrders: orders.filter(o => o.status === 'Concluído').length,
    totalRevenue: orders.filter(o => o.status === 'Concluído').reduce((sum, o) => sum + o.totalValue, 0)
  });

  if (!isLogged) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-3xl shadow-xl border border-purple-100">
        <h2 className="text-2xl font-bold mb-2 text-center text-purple-900">Acesso Restrito</h2>
        <p className="text-center text-slate-500 text-sm mb-6">Área exclusiva para administração</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            autoFocus
            type="password"
            className="w-full p-4 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-purple-500"
            value={passwordInput}
            onChange={e => setPasswordInput(e.target.value)}
            placeholder="Senha de Admin"
          />
          <button className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold hover:bg-purple-700 transition">
            Entrar no Dashboard
          </button>
        </form>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-slate-100 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Painel Administrativo</h2>
          <p className="text-xs text-slate-500">Gestão Total: {settings.name}</p>
        </div>
        <div className="flex flex-wrap justify-center items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl overflow-x-auto">
            {['orders', 'config', 'stats', 'settings'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition whitespace-nowrap ${activeTab === tab ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-500 hover:text-purple-400'}`}
              >
                {tab === 'orders' ? 'Pedidos' : tab === 'config' ? 'Cardápio' : tab === 'stats' ? 'Relatórios' : 'Ajustes'}
              </button>
            ))}
          </div>
          <button onClick={handleLogout} className="text-red-500 p-2 hover:bg-red-50 rounded-lg transition">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          </button>
        </div>
      </div>

      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-slate-500 text-sm font-bold mb-2">Pedidos</p>
            <p className="text-4xl font-bold text-purple-600">{stats.totalOrders}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-slate-500 text-sm font-bold mb-2">Concluídos</p>
            <p className="text-4xl font-bold text-green-600">{stats.completedOrders}</p>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-slate-500 text-sm font-bold mb-2">Faturamento</p>
            <p className="text-4xl font-bold text-slate-800">R$ {stats.totalRevenue.toFixed(2)}</p>
          </div>
          <div className="md:col-span-3 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: 'Total', value: stats.totalOrders }, { name: 'Concluídos', value: stats.completedOrders }, { name: 'Pendentes', value: stats.totalOrders - stats.completedOrders }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                   {[0,1,2].map((_, i) => <Cell key={i} fill={i === 1 ? '#16a34a' : i === 2 ? '#d97706' : '#7c3aed'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4 animate-fadeIn">
          {orders.length === 0 ? (
            <div className="bg-white p-20 rounded-3xl text-center border-2 border-dashed border-slate-200">
              <p className="text-slate-400">Nenhum pedido ainda.</p>
            </div>
          ) : (
            orders.map(order => (
              <div key={order.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between gap-6 hover:shadow-md transition">
                <div className="flex-grow space-y-2">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.status === 'Pendente' ? 'bg-amber-100 text-amber-700' : order.status === 'Concluído' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {order.status}
                    </span>
                    <span className="text-slate-400 text-sm">{new Date(order.createdAt).toLocaleString('pt-BR')}</span>
                  </div>
                  <h4 className="font-bold text-xl">{order.customerName}</h4>
                  <p className="text-sm text-slate-600">{order.address}</p>
                  <p className="text-sm font-semibold text-purple-700">{order.baseProduct.name} - R$ {order.totalValue.toFixed(2)} ({order.paymentMethod})</p>
                  <p className="text-xs text-slate-500">Adicionais: {order.complements.map(c => c.name).join(', ') || 'Nenhum'}</p>
                </div>
                <div className="flex gap-2 items-center">
                  {order.status === 'Pendente' && (
                    <button onClick={() => updateStatus(order.id, 'Concluído')} className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-bold">Concluir</button>
                  )}
                  <button onClick={() => updateStatus(order.id, order.status === 'Pendente' ? 'Cancelado' : 'Pendente')} className="text-slate-400 hover:text-slate-600 text-xs font-bold underline">
                    {order.status === 'Pendente' ? 'Cancelar' : 'Reabrir'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'config' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fadeIn">
          {/* Products Section */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Base (Copos/Barcas)</h3>
              <button onClick={() => setEditingProduct({ name: '', price: 0, type: 'Copo' })} className="bg-purple-600 text-white px-4 py-2 rounded-xl text-xs font-bold">+ Novo</button>
            </div>
            
            {editingProduct && (
              <form onSubmit={saveProduct} className="mb-6 p-4 bg-purple-50 rounded-2xl space-y-3">
                <input required placeholder="Nome (Ex: Copo 500ml)" className="w-full p-2 rounded-lg border" value={editingProduct.name} onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} />
                <div className="grid grid-cols-2 gap-2">
                  <input required type="number" step="0.01" placeholder="Preço" className="p-2 rounded-lg border" value={editingProduct.price} onChange={e => setEditingProduct({...editingProduct, price: parseFloat(e.target.value)})} />
                  <select className="p-2 rounded-lg border" value={editingProduct.type} onChange={e => setEditingProduct({...editingProduct, type: e.target.value as any})}>
                    <option value="Copo">Copo</option>
                    <option value="Barca">Barca</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="flex-grow bg-purple-600 text-white py-2 rounded-lg font-bold">Salvar</button>
                  <button type="button" onClick={() => setEditingProduct(null)} className="px-4 bg-slate-200 py-2 rounded-lg font-bold">Cancelar</button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {products.map(p => (
                <div key={p.id} className="flex justify-between items-center p-3 border rounded-xl">
                  <div>
                    <p className="font-bold text-sm">{p.name} <span className="text-[10px] text-purple-500 uppercase">({p.type})</span></p>
                    <p className="text-xs text-slate-500">R$ {p.price.toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => toggleProductAvailability(p.id)} className={`p-2 rounded-lg ${p.available ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                    </button>
                    <button onClick={() => setEditingProduct(p)} className="p-2 text-blue-600 bg-blue-50 rounded-lg">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    </button>
                    <button onClick={() => deleteProduct(p.id)} className="p-2 text-red-600 bg-red-50 rounded-lg">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Complements Section */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Complementos</h3>
              <button onClick={() => setEditingComplement({ name: '', price: 0 })} className="bg-purple-600 text-white px-4 py-2 rounded-xl text-xs font-bold">+ Novo</button>
            </div>

            {editingComplement && (
              <form onSubmit={saveComplement} className="mb-6 p-4 bg-purple-50 rounded-2xl space-y-3">
                <input required placeholder="Nome do Adicional" className="w-full p-2 rounded-lg border" value={editingComplement.name} onChange={e => setEditingComplement({...editingComplement, name: e.target.value})} />
                <input required type="number" step="0.01" placeholder="Preço" className="w-full p-2 rounded-lg border" value={editingComplement.price} onChange={e => setEditingComplement({...editingComplement, price: parseFloat(e.target.value)})} />
                <div className="flex gap-2">
                  <button type="submit" className="flex-grow bg-purple-600 text-white py-2 rounded-lg font-bold">Salvar</button>
                  <button type="button" onClick={() => setEditingComplement(null)} className="px-4 bg-slate-200 py-2 rounded-lg font-bold">Cancelar</button>
                </div>
              </form>
            )}

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {complements.map(c => (
                <div key={c.id} className="flex justify-between items-center p-3 border rounded-xl">
                  <div>
                    <p className="font-bold text-sm">{c.name}</p>
                    <p className="text-xs text-slate-500">R$ {c.price.toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => toggleComplementAvailability(c.id)} className={`p-2 rounded-lg ${c.available ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}>
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>
                    </button>
                    <button onClick={() => setEditingComplement(c)} className="p-2 text-blue-600 bg-blue-50 rounded-lg">
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    </button>
                    <button onClick={() => deleteComplement(c.id)} className="p-2 text-red-600 bg-red-50 rounded-lg">
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <form onSubmit={handleSettingsSave} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 max-w-2xl mx-auto space-y-6 animate-fadeIn">
          <h3 className="text-xl font-bold mb-4">Configurações da Loja</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-full">
              <label className="block text-sm font-semibold mb-1">Nome da Açaiteria (Logo)</label>
              <input required className="w-full p-3 rounded-xl border" value={settings.name} onChange={e => setSettings({...settings, name: e.target.value})} />
            </div>
            <div className="col-span-full">
              <label className="block text-sm font-semibold mb-1">URL da Logo (Opcional)</label>
              <input placeholder="https://..." className="w-full p-3 rounded-xl border" value={settings.logoUrl} onChange={e => setSettings({...settings, logoUrl: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">WhatsApp de Vendas</label>
              <input required className="w-full p-3 rounded-xl border" value={settings.whatsapp} onChange={e => setSettings({...settings, whatsapp: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Senha de Admin</label>
              <input required type="password" placeholder="Nova senha" className="w-full p-3 rounded-xl border" value={settings.adminPassword} onChange={e => setSettings({...settings, adminPassword: e.target.value})} />
            </div>
            <div className="col-span-full">
              <label className="block text-sm font-semibold mb-1">Endereço (Rodapé)</label>
              <textarea required className="w-full p-3 rounded-xl border h-24" value={settings.address} onChange={e => setSettings({...settings, address: e.target.value})} />
            </div>
          </div>
          
          <button type="submit" className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold hover:bg-purple-700 shadow-lg transition">
            Salvar Alterações
          </button>
        </form>
      )}
    </div>
  );
};

export default AdminArea;
