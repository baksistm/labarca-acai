
import React from 'react';
import { CompanySettings } from '../types';

interface HeaderProps {
  currentView: 'customer' | 'admin';
  onNavigate: (view: 'customer' | 'admin') => void;
  settings: CompanySettings;
}

const Header: React.FC<HeaderProps> = ({ currentView, onNavigate, settings }) => {
  return (
    <header className="bg-gradient-to-r from-purple-900 to-purple-700 text-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center max-w-5xl">
        <div 
          className="flex items-center gap-3 mb-4 sm:mb-0 cursor-pointer" 
          onClick={() => onNavigate('customer')}
        >
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 overflow-hidden">
             {settings.logoUrl ? (
               <img src={settings.logoUrl} alt="Logo" className="w-full h-full object-contain" />
             ) : (
               <span className="text-purple-900 font-bold text-xl">
                 {settings.name.split(' ').map(n => n[0]).join('')}
               </span>
             )}
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{settings.name}</h1>
            <p className="text-xs text-purple-200 uppercase tracking-widest">Navegantes - SC</p>
          </div>
        </div>

        <nav className="flex gap-4">
          <button 
            onClick={() => onNavigate('customer')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${currentView === 'customer' ? 'bg-white text-purple-900 shadow-md' : 'hover:bg-purple-600'}`}
          >
            Fazer Pedido
          </button>
          <button 
            onClick={() => onNavigate('admin')}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${currentView === 'admin' ? 'bg-white text-purple-900 shadow-md' : 'hover:bg-purple-600'}`}
          >
            Administração
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;
