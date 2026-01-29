
import React, { useState, useEffect } from 'react';
import CustomerArea from './components/CustomerArea';
import AdminArea from './components/AdminArea';
import Header from './components/Header';
import Footer from './components/Footer';
import { storageService } from './services/storageService';
import { CompanySettings } from './types';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'customer' | 'admin'>('customer');
  const [settings, setSettings] = useState<CompanySettings>(storageService.getSettings());

  const refreshSettings = () => {
    setSettings(storageService.getSettings());
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f4ff] text-slate-800">
      <Header settings={settings} currentView={currentView} onNavigate={setCurrentView} />
      
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        {currentView === 'customer' ? (
          <CustomerArea settings={settings} />
        ) : (
          <AdminArea onSettingsUpdate={refreshSettings} />
        )}
      </main>

      <Footer settings={settings} />
    </div>
  );
};

export default App;
