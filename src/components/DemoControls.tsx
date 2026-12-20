import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { DEMO_SCENARIOS } from '../data/demoScenarios';
import { PAYMENT_META, PAYMENT_OPTIONS } from '../lib/statuses';
import type { PaymentStatus, ProcessingStatus } from '../types/order';

interface DemoControlsProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  isDefaultState: boolean;
  onSelectProcessing: (status: ProcessingStatus) => void;
  onSelectPayment: (status: PaymentStatus) => void;
  onReset: () => void;
}

export function DemoControls({
  isOpen,
  onToggleOpen,
  processingStatus,
  paymentStatus,
  isDefaultState,
  onSelectProcessing,
  onSelectPayment,
  onReset,
}: DemoControlsProps) {
  return (
    <section
      aria-label="Панель демонстрации состояний"
      className="no-print rounded-2xl border border-dashed border-slate-300 bg-slate-100/80 px-4 py-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={isOpen}
          className="inline-flex items-center gap-2 text-left text-sm font-medium text-slate-700 transition hover:text-slate-950"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-slate-700 shadow-sm ring-1 ring-slate-200">
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </span>
          <span>Предпросмотр состояний (демо)</span>
          <span className="hidden sm:inline text-xs font-normal text-slate-500">
            · обработка и оплата переключаются независимо
          </span>
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {!isDefaultState && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-slate-50 hover:text-slate-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Вернуть исходные данные</span>
          </button>
        )}
      </div>

      {isOpen && (
        <div className="mt-3.5 space-y-3 border-t border-slate-200/80 pt-3.5">
          <div>
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>1. Статус обработки заявки</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_SCENARIOS.map((scenario) => {
                const active = scenario.id === processingStatus;
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => onSelectProcessing(scenario.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[#1E3A5F] text-white shadow-sm'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span>{scenario.shortLabel}</span>
                    {scenario.isOriginalData && (
                      <span
                        className={`rounded px-1 py-0.5 text-[10px] leading-none ${
                          active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        JSON
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>2. Статус оплаты (независимая ось)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PAYMENT_OPTIONS.map((option) => {
                const active = option === paymentStatus;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onSelectPayment(option)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {PAYMENT_META[option].label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Пример проверки раздельных осей: выберите «В отгрузке» + «Не оплачен» (постоплата) или
            «Подбор · 9/10» + «Частично оплачен» (аванс). Выбранное состояние отражается в URL.
          </p>
        </div>
      )}
    </section>
  );
}
