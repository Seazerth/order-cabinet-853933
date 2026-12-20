import { useEffect, useState } from 'react';
import { Download, ExternalLink, Eye, FileText, X } from 'lucide-react';
import { formatKopecks } from '../lib/format';
import type { OrderData } from '../types/order';

interface InvoiceCardProps {
  order: OrderData;
  hasSimulatedItems: boolean;
  onDownloadClick: () => void;
}

export function InvoiceCard({ order, hasSimulatedItems, onDownloadClick }: InvoiceCardProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewOpen]);

  return (
    <>
      <section
        aria-label="Учебный счёт на оплату"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#1E3A5F]">
              <FileText className="h-5 w-5" />
            </span>

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                  Учебный счёт {order.invoice.number}
                </h2>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                  {order.invoice.filename}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                В приложенном PDF зафиксированы 9 исходных подобранных позиций на сумму{' '}
                <strong className="font-semibold text-slate-900 tabular-nums">
                  {formatKopecks(order.totalKopecks)}
                </strong>{' '}
                (отдельное начисление НДС не предусмотрено). Позиция № 10 «Тройник DN160/110 45°»
                в счёт не включена. Банковские реквизиты не указаны — документ учебный.
              </p>
              {hasSimulatedItems && (
                <p className="text-xs font-medium text-indigo-800">
                  Примечание для демо-режима: файл PDF остаётся исходным (9 позиций / 131&nbsp;786&nbsp;₽).
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Eye className="h-4 w-4" />
              <span>Предпросмотр</span>
            </button>

            <a
              href={order.invoice.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex sm:hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <ExternalLink className="h-4 w-4" />
              <span>Открыть PDF</span>
            </a>

            <a
              href={order.invoice.url}
              download={order.invoice.filename}
              onClick={onDownloadClick}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A5F] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-[#172e4c]"
            >
              <Download className="h-4 w-4" />
              <span>Скачать PDF</span>
            </a>
          </div>
        </div>
      </section>

      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Предпросмотр счёта ${order.invoice.number}`}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-slate-900">
                  Учебный счёт {order.invoice.number}
                </div>
                <div className="text-[11px] text-slate-500">
                  Не для реальных платежей · {order.invoice.filename}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={order.invoice.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>В новой вкладке</span>
                </a>
                <a
                  href={order.invoice.url}
                  download={order.invoice.filename}
                  onClick={onDownloadClick}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A5F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172e4c]"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Скачать</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Закрыть предпросмотр"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <iframe
              title={`PDF счёт ${order.invoice.number}`}
              src={order.invoice.url}
              className="w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}
    </>
  );
}
