import { useEffect, useMemo, useRef, useState } from 'react';
import { Package } from 'lucide-react';
import { BuyerActionModal } from './components/BuyerActionModal';
import { DemoControls } from './components/DemoControls';
import { InvoiceCard } from './components/InvoiceCard';
import { ItemsSection } from './components/ItemsSection';
import { OrderHeader } from './components/OrderHeader';
import { PayerCard } from './components/PayerCard';
import { StatusTimeline } from './components/StatusTimeline';
import { SummaryCards } from './components/SummaryCards';
import { Toast, type ToastMessage } from './components/Toast';
import {
  DEMO_SCENARIOS,
  ORIGINAL_ORDER,
  SCENARIO_BY_ID,
  buildItemsForScenario,
} from './data/demoScenarios';
import { computeOrderMetrics } from './lib/orderLogic';
import {
  PAYMENT_OPTIONS,
  PROCESSING_OPTIONS,
  canTransition,
} from './lib/statuses';
import type {
  HistoryEvent,
  PaymentStatus,
  ProcessingStatus,
} from './types/order';

function readInitialParams(): {
  processing: ProcessingStatus;
  payment: PaymentStatus;
} {
  const params = new URLSearchParams(window.location.search);
  const rawDemo = params.get('demo') as ProcessingStatus | null;
  const rawPay = params.get('pay') as PaymentStatus | null;

  const processing: ProcessingStatus =
    rawDemo && PROCESSING_OPTIONS.includes(rawDemo) ? rawDemo : 'matching';
  const scenario = SCENARIO_BY_ID[processing];
  const payment: PaymentStatus =
    rawPay && PAYMENT_OPTIONS.includes(rawPay)
      ? rawPay
      : processing === 'matching'
        ? ORIGINAL_ORDER.paymentStatus
        : scenario.defaultPaymentStatus;

  return { processing, payment };
}

export default function App() {
  const initial = useMemo(() => readInitialParams(), []);
  const [processingStatus, setProcessingStatus] = useState<ProcessingStatus>(
    initial.processing
  );
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(
    initial.payment
  );
  const [demoOpen, setDemoOpen] = useState(true);
  const [extraEvents, setExtraEvents] = useState<HistoryEvent[]>([]);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const scenario = SCENARIO_BY_ID[processingStatus];
  const items = useMemo(
    () => buildItemsForScenario(scenario.itemsMode),
    [scenario.itemsMode]
  );
  const metrics = useMemo(() => computeOrderMetrics(items), [items]);
  const combinedHistory = useMemo(
    () => [...scenario.history, ...extraEvents],
    [scenario.history, extraEvents]
  );

  const isDefaultState =
    processingStatus === 'matching' &&
    paymentStatus === ORIGINAL_ORDER.paymentStatus &&
    extraEvents.length === 0;

  useEffect(() => {
    const url = new URL(window.location.href);
    if (processingStatus === 'matching' && paymentStatus === ORIGINAL_ORDER.paymentStatus) {
      url.searchParams.delete('demo');
      url.searchParams.delete('pay');
    } else {
      url.searchParams.set('demo', processingStatus);
      url.searchParams.set('pay', paymentStatus);
    }
    window.history.replaceState({}, '', url.toString());
  }, [processingStatus, paymentStatus]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setApprovalModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showToast = (text: string, tone: ToastMessage['tone'] = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    setCopiedKey(key);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
    showToast(label, 'success');
  };

  const handleSelectProcessing = (next: ProcessingStatus) => {
    setProcessingStatus(next);
    setPaymentStatus(SCENARIO_BY_ID[next].defaultPaymentStatus);
    setExtraEvents([]);
  };

  const handleReset = () => {
    setProcessingStatus('matching');
    setPaymentStatus(ORIGINAL_ORDER.paymentStatus);
    setExtraEvents([]);
    showToast('Возвращены исходные данные из order.json', 'info');
  };

  const handleConfirmApproval = () => {
    if (!canTransition(processingStatus, 'invoiced')) return;
    setApprovalModalOpen(false);
    setProcessingStatus('invoiced');
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setExtraEvents([
      {
        id: `buyer-confirm-${Date.now()}`,
        timestamp: `Сегодня · ${hh}:${mm}`,
        title: 'Вы подтвердили состав заявки в прототипе',
        description:
          'Выполнен переход awaiting_approval → invoiced через таблицу допустимых переходов.',
        kind: 'buyer',
      },
    ]);
    showToast('Состав подтверждён — статус обновлён на «Предложение и счёт готовы»', 'success');
  };

  const handleDownloadClick = () => {
    showToast(`Загрузка ${ORIGINAL_ORDER.invoice.filename}`, 'info');
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top minimal brand bar */}
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E3A5F] text-white">
              <Package className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-900">
                Кабинет покупателя
              </div>
              <div className="hidden sm:block text-[11px] text-slate-500">
                Отслеживание заявки, подбор позиций и счёт
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900">
              Демо-прототип · не для оплаты
            </span>
          </div>
        </div>
      </div>

      {/* Main container */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-7 space-y-5">
        <DemoControls
          isOpen={demoOpen}
          onToggleOpen={() => setDemoOpen((v) => !v)}
          processingStatus={processingStatus}
          paymentStatus={paymentStatus}
          isDefaultState={isDefaultState}
          onSelectProcessing={handleSelectProcessing}
          onSelectPayment={setPaymentStatus}
          onReset={handleReset}
        />

        <OrderHeader
          order={ORIGINAL_ORDER}
          processingStatus={processingStatus}
          paymentStatus={paymentStatus}
          copiedKey={copiedKey}
          hasSimulatedItems={metrics.hasSimulatedItems}
          onCopy={handleCopy}
          onDownloadClick={handleDownloadClick}
        />

        <StatusTimeline
          paymentStatus={paymentStatus}
          scenario={scenario}
          currentStatus={processingStatus}
          history={combinedHistory}
          onOpenApprovalModal={() => setApprovalModalOpen(true)}
        />

        <SummaryCards metrics={metrics} />

        <PayerCard
          payer={ORIGINAL_ORDER.payer}
          copiedKey={copiedKey}
          onCopy={handleCopy}
        />

        <ItemsSection items={items} metrics={metrics} />

        <InvoiceCard
          order={ORIGINAL_ORDER}
          hasSimulatedItems={metrics.hasSimulatedItems}
          onDownloadClick={handleDownloadClick}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            Учебный прототип кабинета покупателя по заявке № {ORIGINAL_ORDER.number} (
            {DEMO_SCENARIOS.length} состояний обработки, 4 статуса оплаты).
          </span>
          <span>Все реквизиты и PDF-счёт вымышленные и не предназначены для реальных платежей.</span>
        </div>
      </footer>

      <BuyerActionModal
        open={approvalModalOpen}
        metrics={metrics}
        onClose={() => setApprovalModalOpen(false)}
        onConfirm={handleConfirmApproval}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
