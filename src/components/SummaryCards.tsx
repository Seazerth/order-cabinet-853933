import { HelpCircle, PackageCheck, Truck, Wallet } from 'lucide-react';
import { formatKopecks, pluralizePositions } from '../lib/format';
import type { OrderSummaryMetrics } from '../lib/orderLogic';

interface SummaryCardsProps {
  metrics: OrderSummaryMetrics;
}

export function SummaryCards({ metrics }: SummaryCardsProps) {
  const showEmptyTotal = metrics.matchedCount === 0;

  return (
    <section
      aria-label="Сводка по заявке"
      className="grid grid-cols-1 gap-4 md:grid-cols-3"
    >
      {/* 1. Progress */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Подбор позиций
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-bold text-slate-900">
                {metrics.matchedCount} из {metrics.totalCount}
              </span>
              <span className="text-xs font-medium text-slate-500">
                ({metrics.progressPercent}%)
              </span>
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <PackageCheck className="h-[18px] w-[18px]" />
          </span>
        </div>

        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                metrics.pendingCount === 0 ? 'bg-emerald-500' : 'bg-[#1E3A5F]'
              }`}
              style={{ width: `${metrics.progressPercent}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            {metrics.pendingCount > 0 ? (
              <>
                Ожидает подбора:{' '}
                <span className="font-semibold text-amber-800">
                  {metrics.pendingCount} {pluralizePositions(metrics.pendingCount)}
                </span>{' '}
                (помечена ниже)
              </>
            ) : (
              'Все позиции оценены и связаны с товарами поставщиков'
            )}
          </p>
        </div>
      </div>

      {/* 2. Amount */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {metrics.hasPendingItems ? 'Оценённая сумма' : 'Сумма позиций'}
            </p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2 tabular-nums">
              {showEmptyTotal ? (
                <span className="text-2xl font-bold text-slate-400">Рассчитывается</span>
              ) : (
                <span className="text-2xl font-bold text-slate-900">
                  {formatKopecks(metrics.totalKopecks)}
                </span>
              )}
              {!showEmptyTotal && metrics.hasPendingItems && (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                  Предварительно
                </span>
              )}
              {metrics.hasSimulatedItems && (
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800 ring-1 ring-indigo-200">
                  Демо-расчёт
                </span>
              )}
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Wallet className="h-[18px] w-[18px]" />
          </span>
        </div>

        <div className="flex items-start gap-1.5 text-xs text-slate-500 leading-snug">
          <HelpCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-400" />
          {showEmptyTotal ? (
            <span>Цены появятся после подбора товаров у поставщиков — это не «0 ₽».</span>
          ) : metrics.hasPendingItems ? (
            <span>
              Вне расчёта: {metrics.pendingCount} {pluralizePositions(metrics.pendingCount)} в
              подборе. Итог изменится после получения цены и согласования. Без отдельного НДС.
            </span>
          ) : (
            <span>
              Сумма по всем {metrics.totalCount} позициям. В учебном PDF зафиксированы 9 исходных
              позиций (131&nbsp;786&nbsp;₽).
            </span>
          )}
        </div>
      </div>

      {/* 3. Shipping ETA split */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card flex flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Сроки отгрузки
            </p>
            <div className="mt-1.5 text-base font-bold text-slate-900">
              {showEmptyTotal ? 'Уточняются' : '2 партии после оплаты'}
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Truck className="h-[18px] w-[18px]" />
          </span>
        </div>

        {showEmptyTotal ? (
          <p className="text-xs text-slate-500 leading-snug">
            Сроки поставки рассчитываются после подтверждения наличия на складах поставщиков.
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs tabular-nums">
            <li className="flex items-center justify-between gap-2">
              <span className="text-slate-600">2–3 раб. дня ({metrics.fastEtaCount} поз.)</span>
              <span className="font-semibold text-slate-900">
                {formatKopecks(metrics.fastEtaKopecks)}
              </span>
            </li>
            <li className="flex items-center justify-between gap-2">
              <span className="text-slate-600">5–7 раб. дней ({metrics.slowEtaCount} поз.)</span>
              <span className="font-semibold text-slate-900">
                {formatKopecks(metrics.slowEtaKopecks)}
              </span>
            </li>
            {metrics.pendingCount > 0 && (
              <li className="flex items-center justify-between gap-2 text-amber-800">
                <span>Уточняется ({metrics.pendingCount} поз.)</span>
                <span className="font-medium">—</span>
              </li>
            )}
          </ul>
        )}
      </div>
    </section>
  );
}
