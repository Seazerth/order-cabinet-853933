import { describe, expect, it } from 'vitest';
import { ORIGINAL_ORDER, buildItemsForScenario } from '../data/demoScenarios';
import {
  computeOrderMetrics,
  filterAndSortItems,
  validateLineMath,
} from '../lib/orderLogic';
import { formatKopecks } from '../lib/format';
import { canTransition } from '../lib/statuses';

describe('Order data integrity (order.json)', () => {
  it('validates every line item arithmetic in integer kopecks', () => {
    for (const item of ORIGINAL_ORDER.items) {
      expect(validateLineMath(item)).toBe(true);
    }
  });

  it('computes exact total 131 786 ₽ from 9 matched items and excludes pending item #10', () => {
    const metrics = computeOrderMetrics(ORIGINAL_ORDER.items);
    expect(metrics.totalCount).toBe(10);
    expect(metrics.matchedCount).toBe(9);
    expect(metrics.pendingCount).toBe(1);
    expect(metrics.totalKopecks).toBe(13_178_600);
    expect(metrics.totalKopecks).toBe(ORIGINAL_ORDER.totalKopecks);
    expect(metrics.fastEtaCount).toBe(7);
    expect(metrics.fastEtaKopecks).toBe(6_584_400);
    expect(metrics.slowEtaCount).toBe(2);
    expect(metrics.slowEtaKopecks).toBe(6_594_200);
    expect(metrics.hasPendingItems).toBe(true);
    expect(metrics.hasSimulatedItems).toBe(false);
  });

  it('formats whole rubles cleanly without trailing ,00', () => {
    expect(formatKopecks(13_178_600).replace(/\u00a0/g, ' ')).toBe('131 786 ₽');
    expect(formatKopecks(203_850).replace(/\u00a0/g, ' ')).toBe('2 038,50 ₽');
  });

  it('keeps pending items at the bottom when sorting by total descending', () => {
    const sorted = filterAndSortItems(ORIGINAL_ORDER.items, '', 'all', 'total_desc');
    expect(sorted[0].supplierSku).toBe('DEMO-008');
    expect(sorted[sorted.length - 1].id).toBe(10);
    expect(sorted[sorted.length - 1].lineTotalKopecks).toBeNull();
  });

  it('filters correctly by ETA group and search query', () => {
    const slow = filterAndSortItems(ORIGINAL_ORDER.items, '', 'eta_slow', 'order');
    expect(slow.map((i) => i.id)).toEqual([8, 9]);

    const sinikon = filterAndSortItems(ORIGINAL_ORDER.items, 'sinikon', 'all', 'order');
    expect(sinikon.map((i) => i.id)).toEqual([1]);

    const empty = buildItemsForScenario('empty');
    const emptyMetrics = computeOrderMetrics(empty);
    expect(emptyMetrics.matchedCount).toBe(0);
    expect(emptyMetrics.pendingCount).toBe(10);
    expect(emptyMetrics.totalKopecks).toBe(0);
  });

  it('enforces valid processing status transitions', () => {
    expect(canTransition('received', 'matching')).toBe(true);
    expect(canTransition('matching', 'awaiting_approval')).toBe(true);
    expect(canTransition('awaiting_approval', 'invoiced')).toBe(true);
    expect(canTransition('invoiced', 'fulfillment')).toBe(true);
    expect(canTransition('fulfillment', 'completed')).toBe(true);
    expect(canTransition('completed', 'matching')).toBe(false);
    expect(canTransition('cancelled', 'invoiced')).toBe(false);
  });
});
