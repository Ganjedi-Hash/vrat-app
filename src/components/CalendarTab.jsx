import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sun,
  Sunset,
  Sparkles,
  Clock,
  UtensilsCrossed,
  Star
} from 'lucide-react';
import {
  HINDI_MONTHS_GREG,
  HINDI_WEEKDAYS_SHORT,
  MIN_YEAR,
  MAX_YEAR,
  daysInMonth,
  getWeekday,
  getDayPanchang,
  getMonthKashiHeader,
  getVratsForYear,
  formatJDDateTime,
  WEEKLY_NORMAL_VRATS
} from '../engine/kashiPanchang';
import MonthYearModal from './MonthYearModal';

const DOT_STYLES = {
  saffron: 'bg-saffron-600',
  crimson: 'bg-red-700',
  purple: 'bg-purple-600',
  amber: 'bg-amber-500'
};

export default function CalendarTab({
  viewYear,
  viewMonth,
  selectedKey,
  todayKey,
  onChangeMonth,
  onSelectDate
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [listMode, setListMode] = useState('major'); // 'major' | 'normal'
  const touchStartX = useRef(null);

  const monthHeader = useMemo(
    () => getMonthKashiHeader(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const cells = useMemo(() => {
    const totalDays = daysInMonth(viewYear, viewMonth);
    const firstWd = getWeekday(viewYear, viewMonth, 1);
    const arr = [];
    for (let i = 0; i < firstWd; i++) arr.push(null);
    for (let d = 1; d <= totalDays; d++) {
      arr.push(getDayPanchang(viewYear, viewMonth, d));
    }
    return arr;
  }, [viewYear, viewMonth]);

  const selectedDay = useMemo(() => {
    const [y, m, d] = selectedKey.split('-').map(Number);
    return getDayPanchang(y, m, d);
  }, [selectedKey]);

  const monthVrats = useMemo(() => {
    return getVratsForYear(viewYear).filter((v) => v.month === viewMonth);
  }, [viewYear, viewMonth]);

  const handlePrev = () => {
    if (viewMonth === 1) {
      if (viewYear > MIN_YEAR) onChangeMonth(viewYear - 1, 12);
    } else {
      onChangeMonth(viewYear, viewMonth - 1);
    }
  };

  const handleNext = () => {
    if (viewMonth === 12) {
      if (viewYear < MAX_YEAR) onChangeMonth(viewYear + 1, 1);
    } else {
      onChangeMonth(viewYear, viewMonth + 1);
    }
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 55) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <div className="space-y-4 pb-6">
      {/* Main Calendar Card */}
      <div
        className="bg-white rounded-3xl shadow-sm border border-ivory-200 p-3.5 sm:p-4 select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Month navigation */}
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={handlePrev}
            className="w-10 h-10 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-center justify-center text-stone-700 active:scale-95"
            aria-label="पिछला माह"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => setPickerOpen(true)}
            className="flex flex-col items-center px-3 py-1 rounded-2xl hover:bg-ivory-50 active:scale-95 transition"
          >
            <div className="flex items-center gap-1 text-lg font-extrabold text-stone-900">
              <span>{HINDI_MONTHS_GREG[viewMonth - 1]} {viewYear}</span>
              <ChevronDown className="w-4 h-4 text-saffron-600" />
            </div>
            <span className="text-xs font-semibold text-saffron-700">{monthHeader}</span>
          </button>

          <button
            onClick={handleNext}
            className="w-10 h-10 rounded-2xl bg-ivory-50 border border-ivory-200 flex items-center justify-center text-stone-700 active:scale-95"
            aria-label="अगला माह"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 text-center mb-1.5">
          {HINDI_WEEKDAYS_SHORT.map((wd, i) => (
            <div
              key={wd}
              className={`text-xs font-bold py-1 ${i === 0 ? 'text-red-700' : 'text-stone-500'}`}
            >
              {wd}
            </div>
          ))}
        </div>

        {/* Date cells */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell, idx) => {
            if (!cell) return <div key={`empty-${idx}`} className="h-14" />;
            const isToday = cell.key === todayKey;
            const isSelected = cell.key === selectedKey;
            const isSunday = cell.weekday === 0;
            const isSpecialTithi = cell.tithi.tithiNum === 15 || cell.tithi.tithiNum === 30;
            const uniqueDots = [...new Set(cell.vrats.map((v) => v.dotColor))].slice(0, 3);

            return (
              <button
                key={cell.key}
                onClick={() => onSelectDate(cell.key)}
                className={`relative h-14 rounded-2xl flex flex-col items-center justify-center transition active:scale-95 ${
                  isSelected
                    ? 'bg-saffron-600 text-white shadow-md ring-2 ring-saffron-200'
                    : isToday
                    ? 'bg-saffron-100 text-saffron-800 ring-2 ring-saffron-500'
                    : 'hover:bg-ivory-50 text-stone-800'
                }`}
              >
                {isToday && !isSelected && (
                  <span className="absolute -top-1 px-1.5 py-[1px] rounded-full bg-saffron-600 text-[9px] font-bold text-white leading-tight">
                    आज
                  </span>
                )}
                <span
                  className={`text-sm font-bold leading-none ${
                    isSelected
                      ? 'text-white'
                      : isSunday
                      ? 'text-red-700'
                      : 'text-stone-900'
                  }`}
                >
                  {cell.day}
                </span>
                <span
                  className={`text-[10px] mt-0.5 leading-none font-medium ${
                    isSelected
                      ? 'text-saffron-100'
                      : isSpecialTithi
                      ? 'text-saffron-700 font-bold'
                      : 'text-stone-500'
                  }`}
                >
                  {cell.tithi.tithiShort}
                </span>

                {/* Vrat indicator dots */}
                <div className="flex items-center gap-0.5 mt-1 h-1.5">
                  {uniqueDots.map((color, dIdx) => (
                    <span
                      key={dIdx}
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-white' : DOT_STYLES[color] || 'bg-saffron-600'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Dot legend */}
        <div className="mt-3 pt-2.5 border-t border-ivory-200 flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 text-[11px] text-stone-600">
          <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-saffron-600 inline-block" />एकादशी</span>
          <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-red-700 inline-block" />प्रमुख पर्व</span>
          <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-purple-600 inline-block" />प्रदोष/शिवरात्रि</span>
          <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-amber-500 inline-block" />पूर्णिमा/अमावस्या</span>
        </div>
      </div>

      {/* Selected Day Kashi Panchang Details */}
      <div className="bg-white rounded-3xl shadow-sm border border-ivory-200 p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-stone-900">{selectedDay.hindiDateStr}</h2>
              {selectedDay.key === todayKey && (
                <span className="px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-700 text-[11px] font-bold">
                  आज
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-saffron-700 mt-0.5">
              काशी पंचांग: {selectedDay.kashi.maasName} मास, {selectedDay.kashi.paksha} • विक्रम संवत {selectedDay.kashi.samvat}
            </p>
          </div>
        </div>

        {/* Tithi & Sun summary grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-ivory-50 rounded-2xl p-3 border border-ivory-200">
            <div className="text-[11px] text-stone-500 font-medium">तिथि व नक्षत्र</div>
            <div className="text-sm font-bold text-stone-900 mt-0.5">
              {selectedDay.tithi.paksha} {selectedDay.tithi.tithiName}
            </div>
            <div className="text-[11px] text-stone-600 mt-1">
              समाप्ति: {formatJDDateTime(selectedDay.tithi.endJD)}
            </div>
            <div className="text-[11px] text-saffron-700 font-medium mt-0.5">
              नक्षत्र: {selectedDay.nakshatra}
            </div>
          </div>

          <div className="bg-ivory-50 rounded-2xl p-3 border border-ivory-200 flex flex-col justify-between">
            <div className="text-[11px] text-stone-500 font-medium">काशी सूर्योदय / सूर्यास्त</div>
            <div className="space-y-1.5 mt-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{selectedDay.sun.sunriseStr}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800">
                <Sunset className="w-4 h-4 text-saffron-600 shrink-0" />
                <span>{selectedDay.sun.sunsetStr}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Special Vrats on selected date */}
        {selectedDay.vrats.length > 0 ? (
          <div className="space-y-2.5">
            {selectedDay.vrats.map((vrat) => (
              <div
                key={vrat.id}
                className="rounded-2xl bg-saffron-50/80 border border-saffron-200 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-saffron-600 shrink-0" />
                    <span className="font-extrabold text-sm text-saffron-900">{vrat.name}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-white text-saffron-700 text-[10px] font-bold border border-saffron-200">
                    {vrat.categoryLabel}
                  </span>
                </div>
                <div className="grid gap-1.5 text-xs">
                  <div className="flex items-start gap-1.5 text-stone-700">
                    <Clock className="w-3.5 h-3.5 text-saffron-600 shrink-0 mt-0.5" />
                    <span><strong className="text-stone-900">व्रत प्रारंभ:</strong> {vrat.startTime}</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-stone-700">
                    <UtensilsCrossed className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong className="text-emerald-800">पारण समय:</strong> {vrat.paranaTime}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-ivory-50 border border-ivory-200 p-3 text-xs text-stone-600">
            इस तिथि पर कोई विशेष एकादशी/मासिक पर्व नहीं है। नीचे इस दिन का सामान्य साप्ताहिक व्रत देखें।
          </div>
        )}

        {/* Normal Weekly Vrat for selected day */}
        <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-800">
              सामान्य साप्ताहिक व्रत: {selectedDay.weeklyVrat.title}
            </span>
            <span className="text-[10px] font-semibold text-stone-500">
              {selectedDay.weeklyVrat.deity}
            </span>
          </div>
          <p className="text-[11px] text-stone-600 mt-1">
            <strong>पारण:</strong> {selectedDay.weeklyVrat.paranaRule}
          </p>
        </div>
      </div>

      {/* Month Vrat List Toggle: प्रमुख व्रत vs सामान्य साप्ताहिक व्रत */}
      <div className="bg-white rounded-3xl shadow-sm border border-ivory-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-stone-900">
            {HINDI_MONTHS_GREG[viewMonth - 1]} {viewYear} के व्रत
          </h3>
          <div className="flex bg-ivory-100 p-1 rounded-xl">
            <button
              onClick={() => setListMode('major')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                listMode === 'major' ? 'bg-saffron-600 text-white shadow-sm' : 'text-stone-600'
              }`}
            >
              प्रमुख व्रत ({monthVrats.length})
            </button>
            <button
              onClick={() => setListMode('normal')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                listMode === 'normal' ? 'bg-saffron-600 text-white shadow-sm' : 'text-stone-600'
              }`}
            >
              सामान्य व्रत
            </button>
          </div>
        </div>

        {listMode === 'major' ? (
          <div className="space-y-2">
            {monthVrats.map((vrat) => (
              <button
                key={vrat.id}
                onClick={() => onSelectDate(vrat.dateKey)}
                className={`w-full text-left p-3 rounded-2xl border transition flex items-center justify-between gap-3 active:scale-[0.99] ${
                  vrat.dateKey === selectedKey
                    ? 'bg-saffron-50 border-saffron-400'
                    : 'bg-ivory-50/70 border-ivory-200 hover:border-saffron-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-white border border-ivory-200 flex flex-col items-center justify-center shrink-0">
                    <span className="text-sm font-extrabold text-saffron-700 leading-none">{vrat.day}</span>
                    <span className="text-[10px] text-stone-500 mt-0.5">
                      {HINDI_MONTHS_GREG[vrat.month - 1].slice(0, 3)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-stone-900 truncate">{vrat.name}</div>
                    <div className="text-[11px] text-stone-600 truncate">{vrat.maas}</div>
                  </div>
                </div>
                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${DOT_STYLES[vrat.dotColor] || 'bg-saffron-600'}`} />
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {WEEKLY_NORMAL_VRATS.map((w) => (
              <div
                key={w.weekday}
                className="p-3 rounded-2xl bg-ivory-50/70 border border-ivory-200 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-saffron-600" />
                    {w.title}
                  </span>
                  <span className="text-[11px] font-semibold text-saffron-700">{w.dayName}</span>
                </div>
                <p className="text-[11px] text-stone-600"><strong>प्रारंभ:</strong> {w.startRule}</p>
                <p className="text-[11px] text-emerald-800"><strong>पारण:</strong> {w.paranaRule}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <MonthYearModal
        open={pickerOpen}
        year={viewYear}
        month={viewMonth}
        onSelect={(yr, mo) => onChangeMonth(yr, mo)}
        onClose={() => setPickerOpen(false)}
      />
    </div>
  );
}
