
import React, { useState, useEffect } from 'react';
import { storageService } from '../services/storageService';
import { Product, Complement, PaymentMethod, Order, CompanySettings } from '../types';

interface CustomerAreaProps {
  settings: CompanySettings;
}

const CustomerArea: React.FC<CustomerAreaProps> = ({ settings }) => {
  const [step, setStep] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [complements, setComplements] = useState<Complement[]>([]);
  
  // Selection state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedComplements, setSelectedComplements] = useState<Complement[]>([]);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: ''
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pix');
  const [orderComplete, setOrderComplete] = useState(false);

  useEffect(() => {
    setProducts(storageService.getProducts().filter(p => p.available));
    setComplements(storageService.getComplements().filter(c => c.available));
  }, []);

  const toggleComplement = (comp: Complement) => {
    if (selectedComplements.find(c => c.id === comp.id)) {
      setSelectedComplements(selectedComplements.filter(c => c.id !== comp.id));
    } else {
      setSelectedComplements([...selectedComplements, comp]);
    }
  };

  const totalValue = (selectedProduct?.price || 0) + 
    selectedComplements.reduce((sum, c) => sum + c.price, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const needsAddress = paymentMethod === 'Pix' || paymentMethod === 'Dinheiro';
    
    if (!selectedProduct || !customerInfo.name || !customerInfo.phone || (needsAddress && !customerInfo.address)) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: customerInfo.name,
      phone: customerInfo.phone,
      address: paymentMethod === 'Retirada' ? 'RETIRADA NO LOCAL' : customerInfo.address,
      baseProduct: selectedProduct,
      complements: selectedComplements,
      totalValue,
      paymentMethod,
      status: 'Pendente',
      createdAt: new Date().toISOString()
    };

    storageService.saveOrder(newOrder);

    if (paymentMethod === 'Pix') {
      const complementNames = selectedComplements.map(c => c.name).join(', ') || 'Nenhum';
      const message = `*NOVO PEDIDO - ${settings.name.toUpperCase()}*%0A%0A` +
        `*Cliente:* ${newOrder.customerName}%0A` +
        `*Telefone:* ${newOrder.phone}%0A` +
        `*Endereço:* ${newOrder.address}%0A%0A` +
        `*Produto Base:* ${newOrder.baseProduct.name} (R$ ${newOrder.baseProduct.price.toFixed(2)})%0A` +
        `*Adicionais:* ${complementNames}%0A` +
        `*Total:* R$ ${newOrder.totalValue.toFixed(2)}%0A` +
        `*Pagamento:* PIX`;
      
      window.open(`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${message}`, '_blank');
    }

    setOrderComplete(true);
  };

  if (orderComplete) {
    return (
      <div className="bg-white p-8 rounded-3xl shadow-xl text-center animate-fadeIn">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h2 className="text-2xl font-bold mb-2">Pedido Enviado com Sucesso!</h2>
        <p className="text-slate-600 mb-6">
          {paymentMethod === 'Pix' 
            ? 'Obrigado! Estamos preparando seu açaí. Você foi redirecionado para o WhatsApp para finalizar o pagamento.' 
            : paymentMethod === 'Dinheiro'
            ? 'Obrigado! Seu pedido foi registrado para entrega e será pago em dinheiro no ato do recebimento.'
            : 'Obrigado! Seu pedido foi registrado para retirada. Aguardamos você em nossa loja!'}
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-purple-700 transition"
        >
          Fazer Novo Pedido
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-purple-900">Monte seu Açaí</h2>
        <div className="text-sm font-semibold bg-purple-100 text-purple-700 px-4 py-1 rounded-full">
          Passo {step} de 3
        </div>
      </div>

      {/* Step 1: Base Product */}
      {step === 1 && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="col-span-full">
               <h3 className="text-lg font-semibold mb-2">Escolha seu Copo ou Barca</h3>
            </div>
            {products.length > 0 ? products.map(product => (
              <button
                key={product.id}
                onClick={() => setSelectedProduct(product)}
                className={`p-6 rounded-2xl border-2 text-left transition-all ${
                  selectedProduct?.id === product.id 
                    ? 'border-purple-600 bg-purple-50 ring-4 ring-purple-100' 
                    : 'border-slate-200 hover:border-purple-300 bg-white'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold uppercase text-purple-500 mb-1 block">{product.type}</span>
                    <h4 className="font-bold text-lg">{product.name}</h4>
                  </div>
                  <span className="text-xl font-bold text-purple-900">R$ {product.price.toFixed(2)}</span>
                </div>
              </button>
            )) : (
              <p className="col-span-full text-center text-slate-500 py-10">Nenhum produto disponível no momento.</p>
            )}
          </div>
          <div className="flex justify-end">
            <button
              disabled={!selectedProduct}
              onClick={() => setStep(2)}
              className="bg-purple-600 disabled:bg-slate-300 text-white px-10 py-4 rounded-xl font-bold shadow-lg hover:bg-purple-700 transition transform hover:-translate-y-1"
            >
              Próximo Passo
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Complements */}
      {step === 2 && (
        <div className="space-y-6 animate-fadeIn">
          <h3 className="text-lg font-semibold">Adicione seus Complementos Favoritos</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {complements.map(comp => {
              const isSelected = selectedComplements.find(c => c.id === comp.id);
              return (
                <button
                  key={comp.id}
                  onClick={() => toggleComplement(comp)}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    isSelected 
                      ? 'border-purple-600 bg-purple-50' 
                      : 'border-slate-200 bg-white hover:border-purple-200'
                  }`}
                >
                  <p className="font-medium text-sm mb-1">{comp.name}</p>
                  <p className="text-purple-700 font-bold text-xs">+ R$ {comp.price.toFixed(2)}</p>
                </button>
              );
            })}
          </div>
          <div className="flex justify-between items-center pt-4">
            <button onClick={() => setStep(1)} className="text-purple-600 font-bold">Voltar</button>
            <div className="text-right">
              <p className="text-sm text-slate-500">Valor Parcial</p>
              <p className="text-2xl font-bold text-purple-900">R$ {totalValue.toFixed(2)}</p>
            </div>
            <button
              onClick={() => setStep(3)}
              className="bg-purple-600 text-white px-10 py-4 rounded-xl font-bold shadow-lg hover:bg-purple-700 transition"
            >
              Finalizar Pedido
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Checkout Info */}
      {step === 3 && (
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-lg animate-fadeIn space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-lg mb-4">Informações de Entrega</h3>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                <input
                  required
                  type="text"
                  className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 outline-none"
                  value={customerInfo.name}
                  onChange={e => setCustomerInfo({...customerInfo, name: e.target.value})}
                  placeholder="Seu nome"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Telefone / WhatsApp</label>
                <input
                  required
                  type="tel"
                  className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 outline-none"
                  value={customerInfo.phone}
                  onChange={e => setCustomerInfo({...customerInfo, phone: e.target.value})}
                  placeholder="(47) 99999-9999"
                />
              </div>
              {paymentMethod !== 'Retirada' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Endereço de Entrega</label>
                  <textarea
                    required
                    className="w-full p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-purple-500 outline-none h-24"
                    value={customerInfo.address}
                    onChange={e => setCustomerInfo({...customerInfo, address: e.target.value})}
                    placeholder="Rua, número, bairro e referências..."
                  />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-lg mb-4">Método de Pagamento</h3>
              <div className="grid grid-cols-1 gap-3">
                <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === 'Pix' ? 'border-purple-600 bg-purple-50' : 'border-slate-200'}`}>
                  <input
                    type="radio"
                    className="w-5 h-5 text-purple-600"
                    checked={paymentMethod === 'Pix'}
                    onChange={() => setPaymentMethod('Pix')}
                  />
                  <div>
                    <p className="font-bold">Pix (WhatsApp)</p>
                    <p className="text-xs text-slate-500">Envio automático para pagamento</p>
                  </div>
                </label>
                <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === 'Dinheiro' ? 'border-purple-600 bg-purple-50' : 'border-slate-200'}`}>
                  <input
                    type="radio"
                    className="w-5 h-5 text-purple-600"
                    checked={paymentMethod === 'Dinheiro'}
                    onChange={() => setPaymentMethod('Dinheiro')}
                  />
                  <div>
                    <p className="font-bold">Dinheiro (na entrega)</p>
                    <p className="text-xs text-slate-500">Pagamento no ato do recebimento</p>
                  </div>
                </label>
                <label className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${paymentMethod === 'Retirada' ? 'border-purple-600 bg-purple-50' : 'border-slate-200'}`}>
                  <input
                    type="radio"
                    className="w-5 h-5 text-purple-600"
                    checked={paymentMethod === 'Retirada'}
                    onChange={() => setPaymentMethod('Retirada')}
                  />
                  <div>
                    <p className="font-bold">Retirada no Local</p>
                    <p className="text-xs text-slate-500">Pague quando buscar seu pedido</p>
                  </div>
                </label>
              </div>

              <div className="mt-8 bg-purple-900 text-white p-6 rounded-2xl">
                <p className="text-purple-300 text-sm uppercase font-bold tracking-widest mb-1">Total do Pedido</p>
                <p className="text-4xl font-bold">R$ {totalValue.toFixed(2)}</p>
                <div className="mt-4 pt-4 border-t border-purple-800 text-sm text-purple-200 italic">
                  Inclui 1 {selectedProduct?.name} + {selectedComplements.length} complementos.
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-6">
            <button type="button" onClick={() => setStep(2)} className="text-purple-600 font-bold">Revisar Itens</button>
            <button
              type="submit"
              className="bg-green-600 text-white px-12 py-4 rounded-2xl font-bold text-lg shadow-xl hover:bg-green-700 transition transform hover:scale-105 active:scale-95"
            >
              Confirmar Pedido
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default CustomerArea;
