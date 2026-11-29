import React, { useEffect, useState } from 'react';
import { X, Calendar } from 'lucide-react';
import { HINDI_MONTHS_GREG, MIN_YEAR, MAX_YEAR } from '../engine/kashiPanchang';

export default function MonthYearModal({ open, year, month, onSelect, onClose }) {
  const [selectedYear, setSelectedYear] = useState(year);

  useEffect(() => {
    if (open) setSelectedYear(year);
  }, [open, year]);

  if (!open) return null;

  const quickYears = [2026, 2027, 2028, 2030, 2035, 2040, 2050];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-3">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-ivory-200 overflow-hidden animate-in">
        <div className="flex items-center justify-between px-5 py-4 bg-ivory-50 border-b border-ivory-200">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-saffron-600" />
            <h3 className="text-base font-bold text-stone-900">माह एवं वर्ष चुनें ({MIN_YEAR}–{MAX_YEAR})</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-ivory-200 text-stone-600"
            aria-label="बंद करें"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Year selector row */}
          <div className="flex items-center justify-between gap-3 bg-ivory-50 p-3 rounded-2xl border border-ivory-200">
            <button
              onClick={() => setSelectedYear((y) => Math.max(MIN_YEAR, y - 1))}
              className="w-10 h-10 rounded-xl bg-white border border-ivory-200 font-bold text-lg text-stone-700 active:scale-95"
            >
              −
            </button>
            <div className="flex flex-col items-center">
              <span className="text-xs text-stone-500">चयनित वर्ष</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="text-xl font-extrabold text-saffron-700 bg-transparent focus:outline-none text-center"
              >
                {Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MIN_YEAR + i).map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setSelectedYear((y) => Math.min(MAX_YEAR, y + 1))}
              className="w-10 h-10 rounded-xl bg-white border border-ivory-200 font-bold text-lg text-stone-700 active:scale-95"
            >
              +
            </button>
          </div>

          {/* Quick year pills */}
          <div className="flex flex-wrap gap-1.5 justify-center">
            {quickYears.map((qy) => (
              <button
                key={qy}
                onClick={() => setSelectedYear(qy)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  selectedYear === qy
                    ? 'bg-saffron-600 text-white shadow-sm'
                    : 'bg-ivory-100 text-stone-700 hover:bg-ivory-200'
                }`}
              >
                {qy}
              </button>
            ))}
          </div>

          {/* 12 months grid */}
          <div className="grid grid-cols-3 gap-2">
            {HINDI_MONTHS_GREG.map((mName, idx) => {
              const mNum = idx + 1;
              const isCurrent = selectedYear === year && mNum === month;
              return (
                <button
                  key={mName}
                  onClick={() => {
                    onSelect(selectedYear, mNum);
                    onClose();
                  }}
                  className={`py-2.5 px-2 rounded-xl text-sm font-semibold transition active:scale-95 ${
                    isCurrent
                      ? 'bg-saffron-600 text-white shadow-md'
                      : 'bg-ivory-50 text-stone-800 border border-ivory-200 hover:border-saffron-500'
                  }`}
                >
                  {mName}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
