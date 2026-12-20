import type { PaymentStatus, ProcessingStatus } from '../types/order';

export interface ProcessingStepMeta {
  id: Exclude<ProcessingStatus, 'cancelled'>;
  label: string;
  shortLabel: string;
  buyerHint: string;
  requiresActionByDefault: boolean;
}

export const LINEAR_STEPS: ProcessingStepMeta[] = [
  {
    id: 'received',
    label: 'Заявка получена',
    shortLabel: 'Получена',
    buyerHint: 'Документ зарегистрирован в учётной системе, назначаем менеджера.',
    requiresActionByDefault: false,
  },
  {
    id: 'matching',
    label: 'Подбираем товары',
    shortLabel: 'Подбор',
    buyerHint: 'Менеджер сопоставляет позиции с каталогом поставщиков, ценами и сроками.',
    requiresActionByDefault: false,
  },
  {
    id: 'awaiting_approval',
    label: 'Ждёт вашего подтверждения',
    shortLabel: 'Согласование',
    buyerHint: 'Покупатель проверяет аналоги, цены и сроки поставки перед фиксацией счёта.',
    requiresActionByDefault: true,
  },
  {
    id: 'invoiced',
    label: 'Предложение и счёт готовы',
    shortLabel: 'Счёт готов',
    buyerHint: 'Состав зафиксирован. Можно скачать итоговый счёт и оплатить по договору.',
    requiresActionByDefault: true,
  },
  {
    id: 'fulfillment',
    label: 'В отгрузке',
    shortLabel: 'Отгрузка',
    buyerHint: 'Позиции резервируются и комплектуются на складе согласно срокам поставки.',
    requiresActionByDefault: false,
  },
  {
    id: 'completed',
    label: 'Выполнена',
    shortLabel: 'Выполнена',
    buyerHint: 'Все позиции отгружены и получены покупателем.',
    requiresActionByDefault: false,
  },
];

export const ALLOWED_TRANSITIONS: Record<ProcessingStatus, ProcessingStatus[]> = {
  received: ['matching', 'cancelled'],
  matching: ['awaiting_approval', 'invoiced', 'cancelled'],
  awaiting_approval: ['matching', 'invoiced', 'cancelled'],
  invoiced: ['fulfillment', 'awaiting_approval', 'cancelled'],
  fulfillment: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export interface BadgeTone {
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export const PROCESSING_BADGES: Record<
  ProcessingStatus,
  { label: string; tone: BadgeTone }
> = {
  received: {
    label: 'Заявка получена',
    tone: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-200', dot: 'bg-slate-500' },
  },
  matching: {
    label: 'Подбираем товары',
    tone: { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-200', dot: 'bg-amber-500' },
  },
  awaiting_approval: {
    label: 'Ждёт вашего подтверждения',
    tone: { bg: 'bg-blue-50', text: 'text-blue-900', border: 'border-blue-200', dot: 'bg-blue-600' },
  },
  invoiced: {
    label: 'Предложение и счёт готовы',
    tone: { bg: 'bg-indigo-50', text: 'text-indigo-900', border: 'border-indigo-200', dot: 'bg-indigo-600' },
  },
  fulfillment: {
    label: 'В отгрузке',
    tone: { bg: 'bg-sky-50', text: 'text-sky-900', border: 'border-sky-200', dot: 'bg-sky-600' },
  },
  completed: {
    label: 'Выполнена',
    tone: { bg: 'bg-emerald-50', text: 'text-emerald-900', border: 'border-emerald-200', dot: 'bg-emerald-600' },
  },
  cancelled: {
    label: 'Отменена',
    tone: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', dot: 'bg-slate-500' },
  },
};

export const PAYMENT_META: Record<
  PaymentStatus,
  { label: string; shortHint: string; tone: BadgeTone }
> = {
  not_issued: {
    label: 'Счёт не выставлен',
    shortHint: 'Счёт формируется после согласования позиций.',
    tone: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400' },
  },
  unpaid: {
    label: 'Не оплачен',
    shortHint: 'Оплата по выставленному учебному счёту ещё не поступила.',
    tone: { bg: 'bg-amber-50', text: 'text-amber-900', border: 'border-amber-200', dot: 'bg-amber-500' },
  },
  partially_paid: {
    label: 'Частично оплачен',
    shortHint: 'Получена часть суммы (например, аванс по договору).',
    tone: { bg: 'bg-blue-50', text: 'text-blue-900', border: 'border-blue-200', dot: 'bg-blue-500' },
  },
  paid: {
    label: 'Оплачен',
    shortHint: 'Оплата подтверждена. Отсчёт срока отгрузки начат.',
    tone: { bg: 'bg-emerald-50', text: 'text-emerald-900', border: 'border-emerald-200', dot: 'bg-emerald-600' },
  },
};

export const PAYMENT_OPTIONS: PaymentStatus[] = [
  'not_issued',
  'unpaid',
  'partially_paid',
  'paid',
];

export const PROCESSING_OPTIONS: ProcessingStatus[] = [
  'received',
  'matching',
  'awaiting_approval',
  'invoiced',
  'fulfillment',
  'completed',
  'cancelled',
];

export function canTransition(
  from: ProcessingStatus,
  to: ProcessingStatus
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function getStepIndex(status: ProcessingStatus): number {
  return LINEAR_STEPS.findIndex((step) => step.id === status);
}
