import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  UtensilsCrossed,
  ChevronDown,
  ChevronUp,
  BookOpen
} from 'lucide-react';
import {
  getVratsForYear,
  WEEKLY_NORMAL_VRATS,
  HINDI_MONTHS_GREG,
  MIN_YEAR,
  MAX_YEAR
} from '../engine/kashiPanchang';

const CATEGORIES = [
  { id: 'all', label: 'सभी व्रत' },
  { id: 'ekadashi', label: 'एकादशी' },
  { id: 'pradosh', label: 'प्रदोष' },
  { id: 'purnima', label: 'पूर्णिमा/अमावस्या' },
  { id: 'chaturthi', label: 'चतुर्थी/शिवरात्रि' },
  { id: 'major', label: 'प्रमुख पर्व' },
  { id: 'weekly', label: 'सामान्य साप्ताहिक' }
];

export default function VratTab({ activeYear, todayKey, onChangeYear }) {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [showPast, setShowPast] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  // Synchronized horizontal slider state for category chips (zero cutoff guarantee!)
  const chipRailRef = useRef(null);
  const [sliderVal, setSliderVal] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);

  const syncScrollMetrics = () => {
    const el = chipRailRef.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    setMaxScroll(max);
    setSliderVal(max > 0 ? Math.round((el.scrollLeft / max) * 100) : 0);
  };

  useEffect(() => {
    syncScrollMetrics();
    const timer = setTimeout(syncScrollMetrics, 250);
    window.addEventListener('resize', syncScrollMetrics);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && chipRailRef.current) {
      ro = new ResizeObserver(syncScrollMetrics);
      ro.observe(chipRailRef.current);
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', syncScrollMetrics);
      if (ro) ro.disconnect();
    };
  }, []);

  const handleChipScroll = () => {
    const el = chipRailRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setSliderVal(Math.round((el.scrollLeft / max) * 100));
  };

  const handleSliderChange = (e) => {
    const pct = Number(e.target.value);
    setSliderVal(pct);
    const el = chipRailRef.current;
    if (!el) return;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    el.scrollLeft = (pct / 100) * max;
  };

  const nudgeRail = (dir) => {
    const el = chipRailRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 150, behavior: 'smooth' });
  };

  const allYearVrats = useMemo(() => getVratsForYear(activeYear), [activeYear]);

  const filteredVrats = useMemo(() => {
    if (category === 'weekly') return [];
    const q = search.trim().toLowerCase();
    return allYearVrats.filter((v) => {
      if (category !== 'all' && v.category !== category) return false;
      if (!showPast && activeYear === Number(todayKey.slice(0, 4)) && v.dateKey < todayKey) {
        return false;
      }
      if (q) {
        const hay = `${v.name} ${v.maas} ${v.categoryLabel} ${HINDI_MONTHS_GREG[v.month - 1]}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [allYearVrats, category, search, showPast, activeYear, todayKey]);

  return (
    <div className="space-y-4 pb-6">
      {/* Search, Year Picker & Slider Filter Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-ivory-200 p-4 space-y-3">
        {/* Year selector */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-extrabold text-stone-900">व्रत एवं पारण सूची</span>
          <div className="flex items-center gap-1.5 bg-ivory-50 border border-ivory-200 rounded-xl px-2 py-1">
            <button
              onClick={() => onChangeYear(Math.max(MIN_YEAR, activeYear - 1))}
              className="p-1 text-stone-600 hover:text-saffron-700"
              aria-label="पिछला वर्ष"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <select
              value={activeYear}
              onChange={(e) => onChangeYear(Number(e.target.value))}
              className="bg-transparent text-sm font-extrabold text-saffron-700 focus:outline-none"
            >
              {Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i).map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
            <button
              onClick={() => onChangeYear(Math.min(MAX_YEAR, activeYear + 1))}
              className="p-1 text-stone-600 hover:text-saffron-700"
              aria-label="अगला वर्ष"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hindi search box */}
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="व्रत खोजें (जैसे एकादशी, प्रदोष, पूर्णिमा, शिवरात्रि...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-ivory-50 border border-ivory-200 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-saffron-500"
          />
        </div>

        {/* Category filter chips with left/right buttons + synchronized horizontal slider */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => nudgeRail(-1)}
              className="w-7 h-7 rounded-full bg-ivory-100 border border-ivory-200 flex items-center justify-center text-stone-700 shrink-0 active:scale-90"
              aria-label="बाएँ स्क्रॉल करें"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={chipRailRef}
              onScroll={handleChipScroll}
              className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-0.5"
            >
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition active:scale-95 ${
                    category === c.id
                      ? 'bg-saffron-600 text-white shadow-sm'
                      : 'bg-ivory-50 text-stone-700 border border-ivory-200 hover:border-saffron-400'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <button
              onClick={() => nudgeRail(1)}
              className="w-7 h-7 rounded-full bg-ivory-100 border border-ivory-200 flex items-center justify-center text-stone-700 shrink-0 active:scale-90"
              aria-label="दाएँ स्क्रॉल करें"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive synchronized horizontal slider bar */}
          {maxScroll > 0 && (
            <div className="flex items-center gap-2 px-2">
              <input
                type="range"
                min={0}
                max={100}
                value={sliderVal}
                onChange={handleSliderChange}
                aria-label="श्रेणी स्लाइडर"
                className="vrat-slider w-full"
              />
            </div>
          )}
        </div>

        {/* Count & past vrats toggle */}
        {category !== 'weekly' && (
          <div className="pt-2 border-t border-ivory-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-600">
              {filteredVrats.length} व्रत सूचीबद्ध ({activeYear})
            </span>
            {activeYear === Number(todayKey.slice(0, 4)) && (
              <button
                onClick={() => setShowPast((p) => !p)}
                className="px-3 py-1 rounded-full bg-saffron-50 text-saffron-700 font-bold border border-saffron-200"
              >
                {showPast ? 'केवल आगामी देखें' : 'संपन्न व्रत भी देखें'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results list */}
      {category === 'weekly' ? (
        <div className="space-y-3">
          {WEEKLY_NORMAL_VRATS.map((w) => (
            <div
              key={w.weekday}
              className="bg-white rounded-3xl shadow-sm border border-ivory-200 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-stone-900">{w.title}</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-saffron-100 text-saffron-800 text-xs font-bold">
                  प्रत्येक {w.dayName}
                </span>
              </div>
              <div className="bg-ivory-50 rounded-2xl p-3 space-y-1.5 text-xs">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                  <span><strong>व्रत प्रारंभ:</strong> {w.startRule}</span>
                </div>
                <div className="flex items-start gap-2">
                  <UtensilsCrossed className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-emerald-900"><strong>पारण नियम:</strong> {w.paranaRule}</span>
                </div>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">{w.vidhi}</p>
            </div>
          ))}
        </div>
      ) : filteredVrats.length === 0 ? (
        <div className="bg-white rounded-3xl border border-ivory-200 p-8 text-center text-sm text-stone-500">
          इस खोज के लिए कोई व्रत नहीं मिला।
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVrats.map((vrat) => {
            const isExpanded = expandedId === vrat.id;
            const isPast = vrat.dateKey < todayKey;
            return (
              <div
                key={vrat.id}
                className={`bg-white rounded-3xl shadow-sm border border-ivory-200 p-4 space-y-2.5 transition ${
                  isPast ? 'opacity-80' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-saffron-50 border border-saffron-200 flex flex-col items-center justify-center shrink-0">
                      <span className="text-base font-extrabold text-saffron-700 leading-none">
                        {vrat.day}
                      </span>
                      <span className="text-[10px] font-bold text-saffron-800 mt-0.5">
                        {HINDI_MONTHS_GREG[vrat.month - 1].slice(0, 3)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-stone-900">{vrat.name}</h3>
                      <p className="text-xs text-saffron-700 font-semibold mt-0.5">{vrat.maas}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-ivory-100 text-stone-700 text-[10px] font-bold shrink-0">
                    {vrat.categoryLabel}
                  </span>
                </div>

                {/* Vrat Start & Parana Highlights */}
                <div className="grid gap-2 text-xs">
                  <div className="bg-ivory-50 rounded-2xl p-2.5 border border-ivory-200 flex items-start gap-2">
                    <Clock className="w-4 h-4 text-saffron-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold text-stone-500">व्रत प्रारंभ</div>
                      <div className="text-stone-800 font-semibold">{vrat.startTime}</div>
                    </div>
                  </div>

                  <div className="bg-emerald-50/70 rounded-2xl p-2.5 border border-emerald-200 flex items-start gap-2">
                    <UtensilsCrossed className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold text-emerald-700">पारण समय (व्रत खोलें)</div>
                      <div className="text-emerald-950 font-bold">{vrat.paranaTime}</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setExpandedId(isExpanded ? null : vrat.id)}
                  className="w-full flex items-center justify-center gap-1 pt-1 text-xs font-bold text-saffron-700"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isExpanded ? 'विवरण छिपाएँ' : 'तिथि अवधि व पूजा विधि देखें'}</span>
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {isExpanded && (
                  <div className="pt-2 border-t border-ivory-200 space-y-1.5 text-xs text-stone-700">
                    <p><strong>पूर्ण तिथि अवधि:</strong> {vrat.tithiSpan}</p>
                    <p><strong>संक्षिप्त विधि:</strong> {vrat.vidhi}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
