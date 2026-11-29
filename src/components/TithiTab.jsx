import React, { useMemo, useState } from 'react';
import { Moon, ArrowRight, Sun, Sparkles } from 'lucide-react';
import {
  getLiveTithiStatus,
  getUpcomingTithis,
  formatJDDateTime,
  HINDI_MONTHS_GREG
} from '../engine/kashiPanchang';

function getMoonEmoji(tithiNum) {
  if (tithiNum === 15) return '🌕';
  if (tithiNum === 30) return '🌑';
  if (tithiNum < 7) return '🌒';
  if (tithiNum < 11) return '🌓';
  if (tithiNum < 15) return '🌔';
  if (tithiNum < 22) return '🌖';
  if (tithiNum < 26) return '🌗';
  return '🌘';
}

export default function TithiTab() {
  const [rangeDays, setRangeDays] = useState(15);
  const live = useMemo(() => getLiveTithiStatus(), []);
  const upcoming = useMemo(() => getUpcomingTithis(rangeDays), [rangeDays]);

  return (
    <div className="space-y-4 pb-6">
      {/* Live Ongoing Tithi Hero Card */}
      <div className="rounded-3xl bg-gradient-to-br from-saffron-600 to-saffron-800 text-white p-5 shadow-md space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
              <Moon className="w-3 h-3" /> वर्तमान चल रही तिथि (काशी)
            </span>
            <h2 className="text-2xl font-extrabold mt-2">
              {live.current.paksha} {live.current.tithiName}
            </h2>
            <p className="text-xs text-saffron-100 font-medium mt-0.5">
              {live.kashi.maasName} मास • विक्रम संवत {live.kashi.samvat} • नक्षत्र: {live.nakshatra}
            </p>
          </div>
          <div className="text-4xl leading-none bg-white/15 p-2.5 rounded-2xl">
            {getMoonEmoji(live.current.tithiNum)}
          </div>
        </div>

        {/* Tithi Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-saffron-100 font-semibold">
            <span>प्रारंभ: {formatJDDateTime(live.current.startJD)}</span>
            <span>{live.current.progressPct}% पूर्ण</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-300 transition-all"
              style={{ width: `${live.current.progressPct}%` }}
            />
          </div>
          <div className="text-xs font-bold text-amber-200">
            समाप्ति: {formatJDDateTime(live.current.endJD)}
          </div>
        </div>

        {/* Next Tithi Strip */}
        <div className="rounded-2xl bg-black/20 p-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <ArrowRight className="w-4 h-4 text-amber-300 shrink-0" />
            <div>
              <span className="text-saffron-100">अगली तिथि: </span>
              <strong className="text-white">
                {live.next.paksha} {live.next.tithiName}
              </strong>
            </div>
          </div>
          <span className="text-[11px] text-amber-200 font-semibold shrink-0">
            {formatJDDateTime(live.next.startJD)} से
          </span>
        </div>
      </div>

      {/* Upcoming 15 / 30 Days Tithi List */}
      <div className="bg-white rounded-3xl shadow-sm border border-ivory-200 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-stone-900">आगामी तिथियाँ (काशी सूर्योदय)</h3>
          <div className="flex bg-ivory-100 p-1 rounded-xl">
            {[15, 30].map((d) => (
              <button
                key={d}
                onClick={() => setRangeDays(d)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  rangeDays === d ? 'bg-saffron-600 text-white shadow-sm' : 'text-stone-600'
                }`}
              >
                {d} दिन
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {upcoming.map((day, idx) => (
            <div
              key={day.key}
              className={`p-3 rounded-2xl border flex items-start justify-between gap-3 ${
                idx === 0
                  ? 'bg-saffron-50/70 border-saffron-300'
                  : 'bg-ivory-50/60 border-ivory-200'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-white border border-ivory-200 flex flex-col items-center justify-center shrink-0">
                  <span className="text-sm font-extrabold text-stone-900 leading-none">{day.day}</span>
                  <span className="text-[10px] text-saffron-700 font-bold mt-0.5">
                    {HINDI_MONTHS_GREG[day.month - 1].slice(0, 3)}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-extrabold text-stone-900">
                      {day.tithi.paksha} {day.tithi.tithiName}
                    </span>
                    {idx === 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-saffron-600 text-white text-[9px] font-bold">
                        आज
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-stone-600 mt-0.5">
                    {day.kashi.maasName} मास • {day.weekdayName} • नक्षत्र: {day.nakshatra}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    समाप्ति: {formatJDDateTime(day.tithi.endJD)}
                  </div>
                  {day.vrats.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {day.vrats.map((v) => (
                        <span
                          key={v.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-saffron-100 text-saffron-800 text-[10px] font-bold"
                        >
                          <Sparkles className="w-2.5 h-2.5" /> {v.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-lg leading-none">{getMoonEmoji(day.tithi.tithiNum)}</div>
                <div className="text-[10px] text-stone-500 mt-1 flex items-center gap-0.5 justify-end">
                  <Sun className="w-3 h-3 text-amber-500" />
                  {day.sun.sunriseStr.replace('प्रातः ', '')}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
