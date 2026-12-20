import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  History,
  Package,
  Truck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { LINEAR_STEPS, getStepIndex } from '../lib/statuses';
import type { DemoScenario, HistoryEvent, PaymentStatus, ProcessingStatus } from '../types/order';

interface StatusTimelineProps {
  scenario: DemoScenario;
  currentStatus: ProcessingStatus;
  paymentStatus?: PaymentStatus;
  history: HistoryEvent[];
  onOpenApprovalModal: () => void;
}

function EventIcon({ kind }: { kind: HistoryEvent['kind'] }) {
  const cls = 'h-3.5 w-3.5';
  switch (kind) {
    case 'buyer':
      return <UserCheck className={`${cls} text-blue-600`} />;
    case 'payment':
      return <CreditCard className={`${cls} text-emerald-600`} />;
    case 'shipping':
      return <Truck className={`${cls} text-sky-600`} />;
    case 'manager':
      return <Package className={`${cls} text-amber-600`} />;
    default:
      return <Clock className={`${cls} text-slate-500`} />;
  }
}

export function StatusTimeline({
  scenario,
  currentStatus,
  paymentStatus,
  history,
  onOpenApprovalModal,
}: StatusTimelineProps) {
  const [historyOpen, setHistoryOpen] = useState(false);

  const isCancelled = currentStatus === 'cancelled';
  const activeIndex = isCancelled
    ? getStepIndex(scenario.stoppedAtStep ?? 'matching')
    : getStepIndex(currentStatus);

  const nextStep =
    !isCancelled && activeIndex >= 0 && activeIndex < LINEAR_STEPS.length - 1
      ? LINEAR_STEPS[activeIndex + 1]
      : null;

  const isActionBox = scenario.requiresAction && !isCancelled;
  const effectivePayment = paymentStatus ?? scenario.defaultPaymentStatus;

  let bannerTitle = scenario.actionTitle;
  let bannerDescription = scenario.actionDescription;
  let displayHistory = history;

  if (currentStatus === 'fulfillment' && effectivePayment !== 'paid') {
    const copyByPayment: Record<
      Exclude<PaymentStatus, 'paid'>,
      { title: string; description: string; eventTitle: string; eventDesc: string; eventKind: HistoryEvent['kind'] }
    > = {
      unpaid: {
        title: 'Комплектуем заказ на складе (постоплата)',
        description:
          'Отгрузка выполняется до поступления оплаты. Плановые сроки: 7 позиций — 2–3 рабочих дня, 3 позиции (включая демо-поз. № 10) — 5–7 рабочих дней.',
        eventTitle: 'Оплата пока не поступила',
        eventDesc: 'Статус оплаты «Не оплачен» не блокирует комплектацию и отгрузку.',
        eventKind: 'system',
      },
      partially_paid: {
        title: 'Комплектуем заказ при частичной оплате',
        description:
          'Получена часть суммы по счёту, сборка уже идёт. Плановые сроки: 7 позиций — 2–3 рабочих дня, 3 позиции (включая демо-поз. № 10) — 5–7 рабочих дней.',
        eventTitle: 'Получена частичная оплата',
        eventDesc: 'Комплектация и отгрузка продолжаются при статусе «Частично оплачен».',
        eventKind: 'payment',
      },
      not_issued: {
        title: 'Комплектуем заказ до выставления счёта',
        description:
          'Обработка и оплата ведутся раздельно. Плановые сроки: 7 позиций — 2–3 рабочих дня, 3 позиции (включая демо-поз. № 10) — 5–7 рабочих дней.',
        eventTitle: 'Счёт пока не выставлен',
        eventDesc: 'Статус оплаты «Счёт не выставлен» ведётся независимо от этапа отгрузки.',
        eventKind: 'system',
      },
    };
    const copy = copyByPayment[effectivePayment];
    bannerTitle = copy.title;
    bannerDescription = copy.description;
    displayHistory = history.map((event) =>
      event.id === 'h-ful-1'
        ? { ...event, title: copy.eventTitle, description: copy.eventDesc, kind: copy.eventKind }
        : event
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-5">
      {/* Contextual "what is happening now / next" banner */}
      <div
        className={`rounded-xl border p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
          isCancelled
            ? 'border-slate-300 bg-slate-50'
            : isActionBox
              ? 'border-blue-200 bg-blue-50/70'
              : currentStatus === 'completed'
                ? 'border-emerald-200 bg-emerald-50/70'
                : 'border-amber-200 bg-amber-50/60'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              isCancelled
                ? 'bg-slate-200 text-slate-700'
                : isActionBox
                  ? 'bg-blue-600 text-white'
                  : currentStatus === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-500 text-white'
            }`}
          >
            {isCancelled ? (
              <XCircle className="h-[18px] w-[18px]" />
            ) : currentStatus === 'completed' ? (
              <CheckCircle2 className="h-[18px] w-[18px]" />
            ) : isActionBox ? (
              <AlertCircle className="h-[18px] w-[18px]" />
            ) : (
              <Clock className="h-[18px] w-[18px]" />
            )}
          </div>

          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                {bannerTitle}
              </h2>
              {isActionBox ? (
                <span className="rounded-md bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                  Требуется действие
                </span>
              ) : !isCancelled && currentStatus !== 'completed' ? (
                <span className="rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200">
                  Действий от вас не требуется
                </span>
              ) : null}
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {bannerDescription}
            </p>
            {nextStep && (
              <p className="text-xs text-slate-500 pt-0.5">
                Далее: <span className="font-medium text-slate-700">{nextStep.label}</span> —{' '}
                {nextStep.buyerHint}
              </p>
            )}
            {isCancelled && scenario.cancellationReason && (
              <p className="text-xs text-slate-600 pt-0.5">
                Причина: <span className="font-medium">{scenario.cancellationReason}</span>
              </p>
            )}
          </div>
        </div>

        {currentStatus === 'awaiting_approval' && (
          <button
            type="button"
            onClick={onOpenApprovalModal}
            className="shrink-0 inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            Подтвердить состав
          </button>
        )}
      </div>

      {/* Desktop horizontal stepper */}
      <div className="hidden md:block pt-1">
        <ol className="grid grid-cols-6 gap-2" aria-label="Этапы обработки заявки">
          {LINEAR_STEPS.map((step, idx) => {
            const isDone = !isCancelled && (idx < activeIndex || currentStatus === 'completed');
            const isStoppedHere = isCancelled && idx === activeIndex;
            const isPastBeforeCancel = isCancelled && idx < activeIndex;
            const isCurrent = !isCancelled && idx === activeIndex && currentStatus !== 'completed';

            return (
              <li key={step.id} className="relative flex flex-col items-start">
                <div className="flex w-full items-center gap-2">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${
                      isDone || isPastBeforeCancel
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                          ? 'bg-[#1E3A5F] text-white ring-4 ring-blue-100'
                          : isStoppedHere
                            ? 'bg-slate-600 text-white ring-4 ring-slate-200'
                            : 'bg-slate-100 text-slate-400 ring-1 ring-slate-200'
                    }`}
                  >
                    {isDone || isPastBeforeCancel ? (
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    ) : isStoppedHere ? (
                      <XCircle className="h-3.5 w-3.5" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  {idx < LINEAR_STEPS.length - 1 && (
                    <div
                      className={`h-0.5 flex-1 rounded-full ${
                        isDone || isPastBeforeCancel ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>

                <div className="mt-2.5 pr-2">
                  <div
                    className={`text-xs font-semibold leading-snug ${
                      isCurrent
                        ? 'text-slate-900'
                        : isDone || isPastBeforeCancel
                          ? 'text-slate-700'
                          : isStoppedHere
                            ? 'text-slate-800'
                            : 'text-slate-400'
                    }`}
                  >
                    {step.shortLabel}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                    {isStoppedHere
                      ? 'Остановлено здесь'
                      : isDone || isPastBeforeCancel
                        ? 'Пройдено'
                        : isCurrent
                          ? 'Текущий этап'
                          : step.requiresActionByDefault
                            ? 'С вашим участием'
                            : 'Ожидается'}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Mobile vertical stepper */}
      <ol className="md:hidden space-y-2.5" aria-label="Этапы обработки заявки">
        {LINEAR_STEPS.map((step, idx) => {
          const isDone = !isCancelled && (idx < activeIndex || currentStatus === 'completed');
          const isStoppedHere = isCancelled && idx === activeIndex;
          const isPastBeforeCancel = isCancelled && idx < activeIndex;
          const isCurrent = !isCancelled && idx === activeIndex && currentStatus !== 'completed';

          return (
            <li key={step.id} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold ${
                    isDone || isPastBeforeCancel
                      ? 'bg-emerald-600 text-white'
                      : isCurrent
                        ? 'bg-[#1E3A5F] text-white ring-4 ring-blue-100'
                        : isStoppedHere
                          ? 'bg-slate-600 text-white'
                          : 'bg-slate-100 text-slate-400 ring-1 ring-slate-200'
                  }`}
                >
                  {isDone || isPastBeforeCancel ? (
                    <Check className="h-3 w-3 stroke-[2.5]" />
                  ) : isStoppedHere ? (
                    <XCircle className="h-3 w-3" />
                  ) : (
                    idx + 1
                  )}
                </div>
                {idx < LINEAR_STEPS.length - 1 && (
                  <div
                    className={`mt-1 h-4 w-0.5 ${
                      isDone || isPastBeforeCancel ? 'bg-emerald-500' : 'bg-slate-200'
                    }`}
                  />
                )}
              </div>
              <div className="pt-0.5">
                <span
                  className={`text-sm font-medium ${
                    isCurrent
                      ? 'text-slate-900 font-semibold'
                      : isDone || isPastBeforeCancel
                        ? 'text-slate-700'
                        : isStoppedHere
                          ? 'text-slate-800 font-semibold'
                          : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
                {isCurrent && (
                  <p className="text-xs text-slate-500 mt-0.5">{step.buyerHint}</p>
                )}
                {isStoppedHere && (
                  <p className="text-xs text-slate-500 mt-0.5">Обработка остановлена на этом этапе</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Collapsible history */}
      <div className="border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => setHistoryOpen((v) => !v)}
          aria-expanded={historyOpen}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 transition hover:text-slate-900"
        >
          <History className="h-3.5 w-3.5 text-slate-400" />
          <span>История обработки ({displayHistory.length})</span>
          {historyOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {historyOpen && (
          <ul className="mt-3 space-y-2.5 border-l border-slate-200 pl-4 ml-1.5">
            {displayHistory.map((event) => (
              <li key={event.id} className="relative">
                <span className="absolute -left-[26px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white ring-1 ring-slate-200">
                  <EventIcon kind={event.kind} />
                </span>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-xs font-semibold text-slate-800">{event.title}</span>
                  <span className="text-[11px] font-mono text-slate-400">{event.timestamp}</span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{event.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
