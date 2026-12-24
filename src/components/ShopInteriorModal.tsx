import { useEffect, useState } from 'react';
import { CheckCircle2, MapPin, ShoppingBag, Store, X } from 'lucide-react';
import { OPEN_SHOPS_CATALOG } from '../game/gtaUpdateLogic';
import { formatINR } from '../game/infiniteWorldLogic';

interface ShopInteriorModalProps {
  open: boolean;
  initialShopId: string | null;
  rupees: number;
  purchasedItemIds: string[];
  shopkeeperEarnings: Record<string, number>;
  onBuyProduct: (shopId: string, productId: string) => void;
  onTeleportToShop: (x: number, z: number) => void;
  onClose: () => void;
}

export function ShopInteriorModal({
  open,
  initialShopId,
  rupees,
  purchasedItemIds,
  shopkeeperEarnings,
  onBuyProduct,
  onTeleportToShop,
  onClose,
}: ShopInteriorModalProps) {
  const [selectedId, setSelectedId] = useState(initialShopId ?? OPEN_SHOPS_CATALOG[0].id);

  useEffect(() => {
    if (open && initialShopId) setSelectedId(initialShopId);
  }, [open, initialShopId]);

  if (!open) return null;

  const shop = OPEN_SHOPS_CATALOG.find((s) => s.id === selectedId) ?? OPEN_SHOPS_CATALOG[0];
  const earned = shopkeeperEarnings[shop.id] ?? 0;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/72 p-3">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/18 bg-[#0f1722] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Store className="h-5 w-5 text-[#f472b6]" />
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">
                Open Shops, Mall & Indian Market
              </h2>
              <p className="text-[11px] text-white/60">
                11 enterable locations · Buy products (every purchase unlocks a bonus ₹ ad!)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-[#4ade80]/40 bg-[#10261c] px-3 py-1 font-mono text-xs font-bold text-[#4ade80]">
              {formatINR(rupees)}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Shops"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-[#ef4444] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Shop Selector Strip */}
        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-black/25 px-4 py-2.5">
          {OPEN_SHOPS_CATALOG.map((s) => {
            const active = s.id === shop.id;
            const shortLabel =
              s.kind === 'car_showroom'
                ? 'CARS'
                : s.kind === 'truck_showroom'
                  ? 'TRUCKS'
                  : s.kind.replace('_', ' ').toUpperCase();
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#f0b43c] bg-[#f0b43c] text-[#111820]'
                    : 'border-white/12 bg-white/6 text-white/80 hover:bg-white/12'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>

        {/* Active Shop Details */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/5 p-4">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: shop.accentHex }}>
                Open Interior · Counter Active
              </div>
              <h3 className="text-xl font-bold text-white">{shop.name}</h3>
              <div className="mt-0.5 text-xs text-white/65">
                Shopkeeper: <strong className="text-white">{shop.shopkeeperName}</strong> · Counter Earnings:{' '}
                <span className="font-mono font-bold text-[#4ade80]">{formatINR(earned)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onTeleportToShop(shop.x, shop.z + 7);
                onClose();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-[#38bdf8]/60 bg-[#0d2436] px-4 py-2 text-xs font-bold text-[#7dd3fc] hover:bg-[#133550] cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" />
              Go to Shop
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {shop.products.map((prod) => {
              const owned = purchasedItemIds.includes(prod.id);
              const canAfford = rupees >= prod.priceInr;
              return (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between rounded-xl border border-white/12 bg-white/5 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase text-white/75">
                        {prod.category}
                      </span>
                      {owned && <CheckCircle2 className="h-4 w-4 text-[#4ade80]" />}
                    </div>
                    <h4 className="mt-2 text-sm font-bold text-white">{prod.name}</h4>
                    <p className="mt-1 text-xs text-white/65">{prod.description}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#f0b43c]">
                      {formatINR(prod.priceInr)}
                    </span>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuyProduct(shop.id, prod.id)}
                      className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                        canAfford
                          ? 'bg-[#4ade80] text-[#091710] hover:bg-[#6ee7b7]'
                          : 'cursor-not-allowed bg-white/10 text-white/40'
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {owned ? 'Buy Again' : 'Buy'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
