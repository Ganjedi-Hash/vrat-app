import React, { useEffect, useState } from 'react';
import { CalendarDays, Flame, MoonStar, ShieldCheck } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { getTodayIST } from './engine/kashiPanchang';
import CalendarTab from './components/CalendarTab';
import VratTab from './components/VratTab';
import TithiTab from './components/TithiTab';
import QaModal from './components/QaModal';

export default function App() {
  const today = getTodayIST();
  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' | 'vrat' | 'tithi'
  const [viewYear, setViewYear] = useState(today.year);
  const [viewMonth, setViewMonth] = useState(today.month);
  const [selectedKey, setSelectedKey] = useState(today.key);
  const [qaOpen, setQaOpen] = useState(false);

  // Configure native Android status bar, splash screen & hardware back button
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#C85A17' }).catch(() => {});
    SplashScreen.hide().catch(() => {});

    let listenerHandle = null;
    CapApp.addListener('backButton', () => {
      if (qaOpen) {
        setQaOpen(false);
      } else if (activeTab !== 'calendar') {
        setActiveTab('calendar');
      } else {
        CapApp.exitApp();
      }
    }).then((h) => {
      listenerHandle = h;
    });

    return () => {
      if (listenerHandle) listenerHandle.remove();
    };
  }, [activeTab, qaOpen]);

  const jumpToToday = () => {
    const t = getTodayIST();
    setViewYear(t.year);
    setViewMonth(t.month);
    setSelectedKey(t.key);
    setActiveTab('calendar');
  };

  return (
    <div className="min-h-screen bg-ivory-50 flex flex-col max-w-lg mx-auto shadow-xl relative">
      {/* Top Material 3 App Header */}
      <header className="sticky top-0 z-30 bg-saffron-600 text-white safe-top px-4 pb-3 shadow-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-lg font-extrabold">
              ॐ
            </div>
            <div>
              <h1 className="text-lg font-extrabold leading-tight tracking-wide">व्रत</h1>
              <p className="text-[11px] text-saffron-100 font-medium leading-none">
                काशी पंचांग • 1950–2100
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setQaOpen(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-700 text-white text-xs font-bold active:scale-95 transition"
              title="लाइव जाँच"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>जाँच</span>
            </button>
            <button
              onClick={jumpToToday}
              className="px-3 py-1.5 rounded-xl bg-white text-saffron-700 text-xs font-extrabold shadow-sm active:scale-95 transition"
            >
              आज
            </button>
          </div>
        </div>
      </header>

      {/* Main Scrollable Viewport */}
      <main className="flex-1 px-3.5 pt-3.5 pb-24">
        {activeTab === 'calendar' && (
          <CalendarTab
            viewYear={viewYear}
            viewMonth={viewMonth}
            selectedKey={selectedKey}
            todayKey={today.key}
            onChangeMonth={(y, m) => {
              setViewYear(y);
              setViewMonth(m);
            }}
            onSelectDate={(k) => setSelectedKey(k)}
          />
        )}

        {activeTab === 'vrat' && (
          <VratTab
            activeYear={viewYear}
            todayKey={today.key}
            onChangeYear={(y) => setViewYear(y)}
          />
        )}

        {activeTab === 'tithi' && <TithiTab />}
      </main>

      {/* Fixed Android Material 3 Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 max-w-lg mx-auto bg-white/95 backdrop-blur-md border-t border-ivory-200 safe-bottom px-3 pt-2 shadow-[0_-4px_16px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'calendar', label: 'कैलेंडर', Icon: CalendarDays },
            { id: 'vrat', label: 'व्रत व पारण', Icon: Flame },
            { id: 'tithi', label: 'तिथियाँ', Icon: MoonStar }
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className="flex flex-col items-center justify-center py-1 rounded-2xl active:scale-95 transition"
              >
                <div
                  className={`px-4 py-1 rounded-full transition ${
                    active ? 'bg-saffron-100 text-saffron-700' : 'text-stone-500'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[11px] mt-1 font-bold ${
                    active ? 'text-saffron-700' : 'text-stone-500'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <QaModal open={qaOpen} onClose={() => setQaOpen(false)} />
    </div>
  );
}
