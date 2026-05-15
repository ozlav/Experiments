import { useState } from 'react';
import { Dashboard } from './pages/Dashboard';
import { AssetsPage } from './pages/AssetsPage';
import { CashFlowPage } from './pages/CashFlowPage';
import { FreedomPage } from './pages/FreedomPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { useFinancialStore } from './hooks/useFinancialStore';

const TABS = [
  { id: 'dashboard', label: 'סקירה', icon: '🏠' },
  { id: 'assets', label: 'נכסים', icon: '🏦' },
  { id: 'cashflow', label: 'תזרים', icon: '💸' },
  { id: 'freedom', label: 'חופש פיננסי', icon: '🎯' },
  { id: 'simulator', label: 'סימולטור', icon: '⚡' },
];

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { data, updateSection, resetAll } = useFinancialStore();
  const [showReset, setShowReset] = useState(false);

  const handleReset = () => {
    resetAll();
    setShowReset(false);
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2">
              <span className="text-xl">💼</span>
              <span className="font-bold text-gray-800 text-base">תכנון פיננסי</span>
            </div>
            <button
              onClick={() => setShowReset(true)}
              className="text-xs text-gray-400 hover:text-red-400 transition-colors"
            >
              איפוס נתונים
            </button>
          </div>
          {/* Tabs */}
          <div className="flex gap-0 overflow-x-auto pb-0 -mb-px">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && <Dashboard data={data} />}
        {activeTab === 'assets' && <AssetsPage data={data} updateSection={updateSection} />}
        {activeTab === 'cashflow' && <CashFlowPage data={data} updateSection={updateSection} />}
        {activeTab === 'freedom' && <FreedomPage data={data} updateSection={updateSection} />}
        {activeTab === 'simulator' && <SimulatorPage data={data} />}
      </main>

      {/* Reset confirmation modal */}
      {showReset && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" dir="rtl">
          <div className="bg-white rounded-2xl p-6 max-w-sm mx-4 shadow-2xl">
            <h3 className="font-bold text-gray-800 text-lg mb-2">איפוס כל הנתונים?</h3>
            <p className="text-gray-500 text-sm mb-5">פעולה זו תמחק את כל הנתונים שהזנת. לא ניתן לבטל.</p>
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-medium hover:bg-red-600 transition-colors"
              >
                מחק הכל
              </button>
              <button
                onClick={() => setShowReset(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
