import { useState } from 'react';
import { Building2, Check, ChevronDown, ChevronUp, Copy, Mail, MapPin } from 'lucide-react';
import { DEMO_SUPPLIER_NAME } from '../data/demoScenarios';
import type { PayerInfo } from '../types/order';

interface PayerCardProps {
  payer: PayerInfo;
  copiedKey: string | null;
  onCopy: (text: string, key: string, label: string) => void;
}

export function PayerCard({ payer, copiedKey, onCopy }: PayerCardProps) {
  const [showExtra, setShowExtra] = useState(true);

  return (
    <section
      aria-label="Реквизиты покупателя и поставщика"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Building2 className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">
              Реквизиты покупателя / плательщика
            </h2>
            <p className="text-xs text-slate-500">{payer.note}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowExtra((v) => !v)}
          aria-expanded={showExtra}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 sm:hidden"
        >
          <span>{showExtra ? 'Скрыть' : 'Показать'}</span>
          {showExtra ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      <div className={`mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 ${showExtra ? '' : 'hidden sm:grid'}`}>
        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-slate-900">{payer.name}</div>
            {payer.isFictional && (
              <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500 ring-1 ring-slate-200">
                Вымышленные данные
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-700 tabular-nums">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">ИНН</span>
              <span className="font-mono font-medium text-slate-900">{payer.inn}</span>
              <button
                type="button"
                onClick={() => onCopy(payer.inn, 'inn', 'ИНН скопирован')}
                aria-label="Скопировать ИНН"
                className="rounded p-1 text-slate-400 transition hover:bg-white hover:text-slate-800"
              >
                {copiedKey === 'inn' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">КПП</span>
              <span className="font-mono font-medium text-slate-900">{payer.kpp}</span>
              <button
                type="button"
                onClick={() => onCopy(payer.kpp, 'kpp', 'КПП скопирован')}
                aria-label="Скопировать КПП"
                className="rounded p-1 text-slate-400 transition hover:bg-white hover:text-slate-800"
              >
                {copiedKey === 'kpp' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 space-y-2 text-xs text-slate-700">
          <div className="flex items-start gap-2">
            <MapPin className="h-3.5 w-3.5 mt-0.5 text-slate-400 shrink-0" />
            <span>{payer.address}</span>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <a
              href={`mailto:${payer.email}`}
              className="font-medium text-[#1E3A5F] hover:underline"
            >
              {payer.email}
            </a>
          </div>
          <div className="pt-1 border-t border-slate-200/70 text-[11px] text-slate-500">
            Поставщик в учебном счёте: <span className="font-medium text-slate-700">{DEMO_SUPPLIER_NAME}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
