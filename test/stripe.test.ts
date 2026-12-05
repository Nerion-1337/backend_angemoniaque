import { describe, test, expect } from 'vitest';
import { verifyWebhook, signWebhook } from '../src/lib/stripe';
import { slotLimit, tierPrice } from '../src/game/shop';
describe('Webhook Stripe : signature', () => {
  const raw = JSON.stringify({ id: 'evt_1', type: 'checkout.session.completed', data: { object: { id: 'cs_1' } } }), sec = 'whsec_test', now = 1_800_000_000;
  test('signature valide → événement', () => expect(verifyWebhook(raw, signWebhook(raw, sec, now), sec, now)?.id).toBe('evt_1'));
  test('corps modifié, mauvais secret, trop vieux, en-tête absent → null', () => {
    expect(verifyWebhook(raw.replace('cs_1', 'cs_2'), signWebhook(raw, sec, now), sec, now)).toBeNull();
    expect(verifyWebhook(raw, signWebhook(raw, 'autre', now), sec, now)).toBeNull();
    expect(verifyWebhook(raw, signWebhook(raw, sec, now - 301), sec, now)).toBeNull();
    expect(verifyWebhook(raw, undefined, sec, now)).toBeNull();
    expect(verifyWebhook(raw, signWebhook(raw, sec, now), '', now)).toBeNull();
    expect(verifyWebhook(raw, `t=${now},v1=zz`, sec, now)).toBeNull();
  });
  test('plusieurs v1 (rotation du secret) : une seule valide suffit', () => {
    const h = signWebhook(raw, sec, now); expect(verifyWebhook(raw, `${h},v1=${'0'.repeat(64)}`, sec, now)).not.toBeNull();
  });
});
describe('Places de personnage', () => {
  test('limite = base + achats, bornée par le plafond, jamais sous la base ; base illimitée', () => {
    expect(slotLimit(3, 2, null)).toBe(5); expect(slotLimit(3, 2, 4)).toBe(4); expect(slotLimit(3, 0, 1)).toBe(3); expect(slotLimit(null, 5, 2)).toBeNull();
  });
  test('prix : palier n, sinon le dernier défini avant n ; aucun → null', () => {
    const t = [{ slot: 1, price_cents: 300 }, { slot: 3, price_cents: 900 }];
    expect(tierPrice(t, 1)).toBe(300); expect(tierPrice(t, 2)).toBe(300); expect(tierPrice(t, 3)).toBe(900); expect(tierPrice(t, 7)).toBe(900); expect(tierPrice([], 1)).toBeNull();
    expect(tierPrice([{ slot: 2, price_cents: 100 }], 1)).toBeNull();
  });
});
