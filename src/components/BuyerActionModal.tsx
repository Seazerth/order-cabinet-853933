import { CheckCircle2, Info, X } from 'lucide-react';
import { formatKopecks } from '../lib/format';
import type { OrderSummaryMetrics } from '../lib/orderLogic';

interface BuyerActionModalProps {
  open: boolean;
  metrics: OrderSummaryMetrics;
  onClose: () => void;
  onConfirm: () => void;
}

export function BuyerActionModal({
  open,
  metrics,
  onClose,
  onConfirm,
}: BuyerActionModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Подтверждение состава заявки"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Подтвердить состав и сроки?
              </h3>
              <p className="text-xs text-slate-500">
                Демо-переход: «Согласование» → «Предложение и счёт готовы»
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 leading-relaxed">
          <li>
            • Позиций: <strong>{metrics.matchedCount} из {metrics.totalCount}</strong>, расчётная
            сумма <strong className="tabular-nums">{formatKopecks(metrics.totalKopecks)}</strong>.
          </li>
          <li>
            • В позиции № 1 согласуется марка <strong>ПВХ Sinikon DN110×3,2 (3000 мм)</strong>.
          </li>
          <li>
            • Отгрузка в две партии: 2–3 и 5–7 рабочих дней после оплаты.
          </li>
        </ul>

        <div className="flex items-start gap-2 text-[11px] text-slate-500 leading-snug">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-400" />
          <span>
            Это локальный фронтенд-прототип: переход выполняется через валидатор допустимых
            статусов (state machine) без отправки данных на сервер.
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            Подтвердить заявку
          </button>
        </div>
      </div>
    </div>
  );
}
