import { Check, Copy, Download, ExternalLink, FileText, ShieldAlert } from 'lucide-react';
import { PaymentBadge, ProcessingBadge } from './StatusBadges';
import { PAYMENT_META } from '../lib/statuses';
import type { OrderData, PaymentStatus, ProcessingStatus } from '../types/order';

interface OrderHeaderProps {
  order: OrderData;
  processingStatus: ProcessingStatus;
  paymentStatus: PaymentStatus;
  copiedKey: string | null;
  hasSimulatedItems: boolean;
  onCopy: (text: string, key: string, label: string) => void;
  onDownloadClick: () => void;
}

export function OrderHeader({
  order,
  processingStatus,
  paymentStatus,
  copiedKey,
  hasSimulatedItems,
  onCopy,
  onDownloadClick,
}: OrderHeaderProps) {
  return (
    <header className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-600">Заявка на поставку</span>
            <span>·</span>
            <span className="font-mono text-slate-600">Счёт {order.invoice.number}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
              <ShieldAlert className="h-3 w-3 text-slate-500" />
              Учебные данные
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
              Заявка № {order.number}
            </h1>
            <button
              type="button"
              onClick={() => onCopy(order.number, 'order-number', 'Номер заявки скопирован')}
              title="Скопировать номер заявки"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {copiedKey === 'order-number' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Копировать</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center pt-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Обработка
              </span>
              <ProcessingBadge status={processingStatus} />
            </div>

            <span className="hidden sm:inline text-slate-300">|</span>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Оплата
              </span>
              <PaymentBadge status={paymentStatus} />
            </div>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
            {PAYMENT_META[paymentStatus].shortHint}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row lg:flex-col lg:items-end shrink-0">
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <a
              href={order.invoice.url}
              download={order.invoice.filename}
              onClick={onDownloadClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#172e4c] focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]/40"
            >
              <Download className="h-4 w-4 shrink-0" />
              <span>Скачать счёт (PDF)</span>
            </a>

            <a
              href={order.invoice.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>Открыть</span>
            </a>
          </div>

          <div className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-500 lg:text-right max-w-xs">
            <FileText className="h-3.5 w-3.5 mt-0.5 shrink-0 text-slate-400 lg:hidden" />
            <span>
              {order.invoice.note} В PDF — 9 подобранных позиций на 131&nbsp;786&nbsp;₽.
              {hasSimulatedItems && ' Смоделированная поз. № 10 в PDF не входит.'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
