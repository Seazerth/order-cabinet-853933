import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Clock,
  Info,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { formatKopecks, pluralizePositions, shortEtaLabel } from '../lib/format';
import {
  describeItemMatch,
  filterAndSortItems,
  type OrderSummaryMetrics,
} from '../lib/orderLogic';
import type { ItemFilter, ItemSort, OrderItem } from '../types/order';

interface ItemsSectionProps {
  items: OrderItem[];
  metrics: OrderSummaryMetrics;
}

export function ItemsSection({ items, metrics }: ItemsSectionProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ItemFilter>('all');
  const [sort, setSort] = useState<ItemSort>('order');

  const visibleItems = useMemo(
    () => filterAndSortItems(items, query, filter, sort),
    [items, query, filter, sort]
  );

  const filterChips: { id: ItemFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Все', count: metrics.totalCount },
    { id: 'matched', label: 'Подобрано', count: metrics.matchedCount },
    { id: 'pending', label: 'Ожидает подбора', count: metrics.pendingCount },
    ...(metrics.fastEtaCount > 0
      ? [{ id: 'eta_fast' as const, label: '2–3 раб. дня', count: metrics.fastEtaCount }]
      : []),
    ...(metrics.slowEtaCount > 0
      ? [{ id: 'eta_slow' as const, label: '5–7 раб. дней', count: metrics.slowEtaCount }]
      : []),
  ];

  const hasActiveFilters = query.trim().length > 0 || filter !== 'all';

  return (
    <section
      aria-label="Товарные позиции заявки"
      className="rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="p-5 sm:p-6 border-b border-slate-100 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-slate-900">
              Товарные позиции
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Для каждой строки показано исходное название из вашей заявки и подобранный товар
              поставщика с артикулом.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по названию или артикулу…"
                aria-label="Поиск по товарным позициям"
                className="w-full sm:w-64 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1E3A5F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Очистить поиск"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as ItemSort)}
              aria-label="Сортировка позиций"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-[#1E3A5F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/15"
            >
              <option value="order">По номеру строки</option>
              <option value="total_desc">Сначала дорогие</option>
              <option value="eta_asc">По сроку отгрузки</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setFilter(chip.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-[#1E3A5F] text-white shadow-sm'
                    : chip.id === 'pending' && chip.count > 0
                      ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                <span>{chip.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-600'
                  }`}
                >
                  {chip.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty search state */}
      {visibleItems.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700">
            По заданным фильтрам позиции не найдены
          </p>
          <p className="text-xs text-slate-500">
            Попробуйте изменить запрос или сбросить фильтр.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="mt-2 inline-flex items-center rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-3 pl-6 pr-3 w-12">№</th>
                  <th className="py-3 px-3">Запрос клиента → Предложение поставщика</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Кол-во</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Цена за ед.</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Сумма</th>
                  <th className="py-3 pl-3 pr-6 whitespace-nowrap w-48">Срок отгрузки</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleItems.map((item) => {
                  const isPending = item.status !== 'matched';
                  const match = describeItemMatch(item);

                  return (
                    <tr
                      key={item.id}
                      className={`align-top transition ${
                        isPending
                          ? 'bg-amber-50/50 hover:bg-amber-50/80'
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-4 pl-6 pr-3 text-xs font-mono text-slate-400 tabular-nums">
                        {item.id}
                      </td>

                      <td className="py-4 px-3 max-w-xl">
                        <div className="space-y-1.5">
                          {/* Client requested name */}
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                              Заявка
                            </span>
                            <span className="text-xs sm:text-[13px] font-medium text-slate-600 leading-snug">
                              {item.clientName}
                            </span>
                          </div>

                          {/* Supplier offer or pending explanation */}
                          {isPending ? (
                            <div className="flex items-start gap-2 rounded-lg border border-dashed border-amber-300 bg-white/80 px-3 py-2">
                              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                              <div className="space-y-0.5">
                                <span className="text-xs font-semibold text-amber-900">
                                  Ожидает подбора поставщика
                                </span>
                                <p className="text-[11px] text-amber-800/80 leading-snug">
                                  Цена и срок уточняются. Позиция не является бесплатной и пока не
                                  включена в итог.
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex items-start gap-1.5">
                                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-[#1E3A5F]" />
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold text-slate-900 leading-snug">
                                    {item.supplierName}
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                                      {item.supplierSku}
                                    </span>

                                    {item.isSimulated ? (
                                      <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-200">
                                        <Sparkles className="h-3 w-3" />
                                        {match.label}
                                      </span>
                                    ) : match.kind === 'clarified_spec' ? (
                                      <span
                                        title={match.details ?? undefined}
                                        className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-800 ring-1 ring-blue-200"
                                      >
                                        {match.label}
                                      </span>
                                    ) : (
                                      <span className="text-[11px] text-slate-400">
                                        {match.label}
                                      </span>
                                    )}
                                  </div>
                                  {(match.kind === 'clarified_spec' || item.isSimulated) &&
                                    match.details && (
                                      <p className="mt-1 text-[11px] text-slate-500">
                                        {match.details}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap text-sm font-medium text-slate-800 tabular-nums">
                        {item.quantity} <span className="text-xs text-slate-500">{item.unit}</span>
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap text-sm tabular-nums">
                        {isPending || item.unitPriceKopecks === null ? (
                          <span className="text-amber-800/70 font-medium" title="Цена уточняется">
                            —
                          </span>
                        ) : (
                          <span className="text-slate-700">
                            {formatKopecks(item.unitPriceKopecks)}
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-3 text-right whitespace-nowrap text-sm tabular-nums">
                        {isPending || item.lineTotalKopecks === null ? (
                          <span className="inline-block rounded bg-amber-100/70 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                            Уточняется
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-900">
                            {formatKopecks(item.lineTotalKopecks)}
                          </span>
                        )}
                      </td>

                      <td className="py-4 pl-3 pr-6 text-xs leading-snug">
                        {isPending || !item.shippingEta ? (
                          <span className="text-amber-800/80 font-medium">Уточняется</span>
                        ) : (
                          <div className="space-y-0.5">
                            <span
                              className={`inline-flex rounded-md px-2 py-0.5 font-medium ${
                                item.shippingEta.startsWith('2-3')
                                  ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                                  : 'bg-sky-50 text-sky-800 ring-1 ring-sky-200'
                              }`}
                            >
                              {shortEtaLabel(item.shippingEta)}
                            </span>
                            <div className="text-[11px] text-slate-400">после оплаты</div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Cards */}
          <ul className="lg:hidden divide-y divide-slate-100">
            {visibleItems.map((item) => {
              const isPending = item.status !== 'matched';
              const match = describeItemMatch(item);

              return (
                <li
                  key={item.id}
                  className={`p-4 space-y-3 ${
                    isPending ? 'bg-amber-50/60' : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-600 tabular-nums">
                        № {item.id}
                      </span>
                      {item.supplierSku && (
                        <span className="rounded-md bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-500 ring-1 ring-slate-200">
                          {item.supplierSku}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                      {item.quantity} {item.unit}
                    </span>
                  </div>

                  {/* Link: Client request -> Supplier offer */}
                  <div className="space-y-2">
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        В вашей заявке
                      </div>
                      <div className="text-xs font-medium text-slate-700 leading-snug mt-0.5">
                        {item.clientName}
                      </div>
                    </div>

                    {isPending ? (
                      <div className="flex items-start gap-2 rounded-xl border border-dashed border-amber-300 bg-white/85 p-3">
                        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        <div className="space-y-0.5">
                          <div className="text-xs font-semibold text-amber-900">
                            Ожидает подбора поставщика
                          </div>
                          <p className="text-[11px] text-amber-800/85 leading-snug">
                            Не бесплатный товар: цена и срок уточняются и не включены в сумму.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 space-y-1.5">
                        <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#1E3A5F]">
                          <ArrowDown className="h-3 w-3" />
                          <span>Подобранный товар</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-900 leading-snug">
                          {item.supplierName}
                        </div>
                        {item.isSimulated ? (
                          <span className="inline-flex items-center gap-1 rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-indigo-200">
                            <Sparkles className="h-3 w-3" />
                            {match.label}
                          </span>
                        ) : match.kind === 'clarified_spec' ? (
                          <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-800 ring-1 ring-blue-200">
                            {match.label}
                          </span>
                        ) : null}
                        {(match.kind === 'clarified_spec' || item.isSimulated) && match.details && (
                          <p className="text-[11px] text-slate-500 leading-snug">{match.details}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Numbers row */}
                  {!isPending && item.unitPriceKopecks !== null && item.lineTotalKopecks !== null && (
                    <div className="grid grid-cols-3 gap-2 pt-1 text-xs tabular-nums">
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-slate-400">Цена</div>
                        <div className="font-medium text-slate-700 mt-0.5">
                          {formatKopecks(item.unitPriceKopecks)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-slate-400">Сумма</div>
                        <div className="font-semibold text-slate-900 mt-0.5">
                          {formatKopecks(item.lineTotalKopecks)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase tracking-wide text-slate-400">Отгрузка</div>
                        <div className="font-medium text-slate-700 mt-0.5">
                          {shortEtaLabel(item.shippingEta)}
                        </div>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Totals footer */}
      <div className="border-t border-slate-200 bg-slate-50/90 px-5 sm:px-6 py-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2 text-xs text-slate-600 leading-snug">
          <Info className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
          <span>
            {metrics.matchedCount === 0
              ? 'Итог появится после подбора товаров поставщиков.'
              : metrics.hasPendingItems
                ? `В сумму включены ${metrics.matchedCount} из ${metrics.totalCount} позиций. Ещё ${metrics.pendingCount} ${pluralizePositions(metrics.pendingCount)} ожидает расчёта — итог может измениться.`
                : `Учтены все ${metrics.totalCount} позиций.`}
          </span>
        </div>

        <div className="flex items-baseline gap-2 shrink-0 tabular-nums self-end sm:self-auto">
          <span className="text-xs font-medium text-slate-500">
            {metrics.hasPendingItems ? 'Итого по оценённым:' : 'Итого:'}
          </span>
          <span className="text-lg sm:text-xl font-bold text-slate-900">
            {metrics.matchedCount === 0 ? '—' : formatKopecks(metrics.totalKopecks)}
          </span>
        </div>
      </div>
    </section>
  );
}
