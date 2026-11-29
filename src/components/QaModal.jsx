import React, { useMemo } from 'react';
import { X, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { runRigorousQA } from '../engine/qaTests';

export default function QaModal({ open, onClose }) {
  const results = useMemo(() => (open ? runRigorousQA() : []), [open]);
  if (!open) return null;

  const passed = results.filter((r) => r.pass).length;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-3">
      <div className="w-full max-w-md max-h-[85vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-ivory-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 bg-emerald-50 border-b border-emerald-100">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <div>
              <h3 className="text-base font-bold text-emerald-950">लाइव गुणवत्ता जाँच (QA)</h3>
              <p className="text-xs text-emerald-700">{passed}/{results.length} परीक्षण सफल</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-emerald-100 text-emerald-800"
            aria-label="बंद करें"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5">
          {results.map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-2xl border flex items-start gap-3 ${
                item.pass
                  ? 'bg-emerald-50/60 border-emerald-200'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              {item.pass ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="text-sm font-bold text-stone-900">{item.title}</div>
                <div className="text-xs text-stone-600 mt-0.5 break-words">{item.detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 bg-ivory-50 border-t border-ivory-200">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-saffron-600 text-white font-bold text-sm active:scale-[0.99]"
          >
            ठीक है
          </button>
        </div>
      </div>
    </div>
  );
}
