export type ProcessingStatus =
  | 'received'
  | 'matching'
  | 'awaiting_approval'
  | 'invoiced'
  | 'fulfillment'
  | 'completed'
  | 'cancelled';

export type PaymentStatus =
  | 'not_issued'
  | 'unpaid'
  | 'partially_paid'
  | 'paid';

export type ItemStatus = 'matched' | 'pending';

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: ItemStatus;
  /** Флаг исключительно для демо-сценариев, когда моделируется подбор 10-й позиции */
  isSimulated?: boolean;
  /** Пояснение для покупателя о нюансах подбора */
  matchNote?: string;
}

export interface PayerInfo {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface InvoiceInfo {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderData {
  number: string;
  paymentStatus: PaymentStatus;
  processedCount: number;
  totalCount: number;
  currency: 'RUB';
  totalKopecks: number;
  payer: PayerInfo;
  invoice: InvoiceInfo;
  items: OrderItem[];
  processingNote: string;
}

export interface HistoryEvent {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  kind: 'system' | 'manager' | 'buyer' | 'payment' | 'shipping';
}

export interface DemoScenario {
  id: ProcessingStatus;
  shortLabel: string;
  label: string;
  description: string;
  defaultPaymentStatus: PaymentStatus;
  isOriginalData?: boolean;
  stoppedAtStep?: Exclude<ProcessingStatus, 'cancelled'>;
  actionTitle: string;
  actionDescription: string;
  requiresAction: boolean;
  cancellationReason?: string;
  itemsMode: 'empty' | 'original' | 'all_matched_demo';
  history: HistoryEvent[];
}

export type ItemFilter = 'all' | 'matched' | 'pending' | 'eta_fast' | 'eta_slow';
export type ItemSort = 'order' | 'total_desc' | 'eta_asc';
