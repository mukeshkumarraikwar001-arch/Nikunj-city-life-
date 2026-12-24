import { useState } from 'react';
import { Check, ShoppingBag, Sparkles, X } from 'lucide-react';
import { formatINR } from '../game/infiniteWorldLogic';

interface MarketItem {
  id: string;
  category: 'south_indian' | 'veg_fruit' | 'non_veg' | 'grocery' | 'sweets' | 'lifestyle';
  name: string;
  shopkeeper: string;
  price: number;
  hpRestore?: number;
  badge: string;
}

const MARKET_CATEGORIES: Array<{ id: MarketItem['category']; label: string }> = [
  { id: 'south_indian', label: 'Idli & Dosa' },
  { id: 'veg_fruit', label: 'Veg & Fruits' },
  { id: 'non_veg', label: 'Non-Veg' },
  { id: 'grocery', label: 'Grocery' },
  { id: 'sweets', label: 'Sweets & Food' },
  { id: 'lifestyle', label: 'Clothes & Tech' },
];

export const INDIAN_MARKET_ITEMS: MarketItem[] = [
  // Idli, Dosa, Sambar & Coconut Chutney
  { id: 'mkt_idli', category: 'south_indian', name: 'Hot Idli (4 pcs) + Sambar & Chutney', shopkeeper: 'Anna Murugan', price: 80, hpRestore: 22, badge: 'Fresh' },
  { id: 'mkt_dosa', category: 'south_indian', name: 'Crispy Masala Dosa + Coconut Chutney', shopkeeper: 'Anna Murugan', price: 120, hpRestore: 30, badge: 'Popular' },
  { id: 'mkt_vada', category: 'south_indian', name: 'Medu Vada Plate + Hot Sambar', shopkeeper: 'Anna Murugan', price: 90, hpRestore: 20, badge: 'Hot' },
  { id: 'mkt_uttapam', category: 'south_indian', name: 'Onion Uttapam + Coconut Chutney', shopkeeper: 'Anna Murugan', price: 140, hpRestore: 28, badge: 'Chef Special' },
  // Vegetables & Fruits
  { id: 'mkt_veg_basket', category: 'veg_fruit', name: 'Fresh Sabzi Basket (Tomato, Onion, Potato)', shopkeeper: 'Kamla Devi', price: 220, hpRestore: 12, badge: 'Organic' },
  { id: 'mkt_fruits', category: 'veg_fruit', name: 'Mango, Apple & Banana Fruit Box', shopkeeper: 'Kamla Devi', price: 350, hpRestore: 25, badge: 'Sweet' },
  { id: 'mkt_greens', category: 'veg_fruit', name: 'Palak, Coriander & Green Chilli Pack', shopkeeper: 'Kamla Devi', price: 110, hpRestore: 10, badge: 'Farm Fresh' },
  // Chicken, Mutton & Non-Veg
  { id: 'mkt_chicken', category: 'non_veg', name: 'Fresh Chicken Curry Cut (1 kg)', shopkeeper: 'Salim Qureshi', price: 320, hpRestore: 35, badge: 'Halal Fresh' },
  { id: 'mkt_mutton', category: 'non_veg', name: 'Premium Tender Mutton (1 kg)', shopkeeper: 'Salim Qureshi', price: 780, hpRestore: 48, badge: 'Top Quality' },
  { id: 'mkt_biryani', category: 'non_veg', name: 'Royal Chicken Biryani Handi', shopkeeper: 'Salim Qureshi', price: 290, hpRestore: 40, badge: 'Hot' },
  { id: 'mkt_fish', category: 'non_veg', name: 'Coastal Masala Fish Fry Plate', shopkeeper: 'Salim Qureshi', price: 340, hpRestore: 32, badge: 'Crispy' },
  // Grocery & Household
  { id: 'mkt_atta_rice', category: 'grocery', name: 'Basmati Rice (5 kg) & Atta (5 kg)', shopkeeper: 'Ramesh Gupta', price: 650, badge: 'Household' },
  { id: 'mkt_spices', category: 'grocery', name: 'Masala Box (Haldi, Mirchi, Garam Masala)', shopkeeper: 'Ramesh Gupta', price: 240, badge: 'Pure' },
  { id: 'mkt_oil_dairy', category: 'grocery', name: 'Cooking Oil, Milk & Paneer Pack', shopkeeper: 'Ramesh Gupta', price: 420, hpRestore: 14, badge: 'Daily Need' },
  // Sweet Shops & Food Stalls
  { id: 'mkt_gulab', category: 'sweets', name: 'Warm Gulab Jamun Box (1 kg)', shopkeeper: 'Halwai Shyam', price: 380, hpRestore: 22, badge: 'Festive' },
  { id: 'mkt_jalebi', category: 'sweets', name: 'Kesar Jalebi & Rabri', shopkeeper: 'Halwai Shyam', price: 180, hpRestore: 18, badge: 'Sweet' },
  { id: 'mkt_chaat', category: 'sweets', name: 'Pani Puri & Chole Bhature Combo', shopkeeper: 'Halwai Shyam', price: 150, hpRestore: 24, badge: 'Street Hit' },
  { id: 'mkt_cake', category: 'sweets', name: 'Christmas Plum Cake & Cookies', shopkeeper: 'Halwai Shyam', price: 520, hpRestore: 35, badge: 'Christmas' },
  // Clothes, Electronics & Furniture
  { id: 'mkt_jacket', category: 'lifestyle', name: 'Designer Festive Jacket & Jeans', shopkeeper: 'Priya Verma', price: 2400, badge: 'Fashion' },
  { id: 'mkt_phone', category: 'lifestyle', name: 'Ultra 5G Smartphone', shopkeeper: 'Vikash Tech', price: 18500, badge: 'Electronics' },
  { id: 'mkt_tv', category: 'lifestyle', name: '65" 4K Smart Living Room TV', shopkeeper: 'Vikash Tech', price: 24000, badge: 'Home' },
  { id: 'mkt_sofa', category: 'lifestyle', name: 'Luxury Velvet Sofa Set', shopkeeper: 'Furniture Hub', price: 15000, badge: 'Furniture' },
];

interface IndianMarketModalProps {
  open: boolean;
  onClose: () => void;
  rupees: number;
  ownedIds: string[];
  onBuy: (item: MarketItem) => boolean;
}

export function IndianMarketModal({
  open,
  onClose,
  rupees,
  ownedIds,
  onBuy,
}: IndianMarketModalProps) {
  const [cat, setCat] = useState<MarketItem['category']>('south_indian');
  const [statusMsg, setStatusMsg] = useState<string>('Namaste! Welcome to Nikunj Grand Indian Market.');

  if (!open) return null;
  const visible = MARKET_CATEGORIES.find((c) => c.id === cat);
  const items = INDIAN_MARKET_ITEMS.filter((i) => i.category === cat);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-3">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#f0b43c]/40 bg-[#0d1520] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f0b43c]/20 text-[#f0b43c]">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Nikunj Grand Indian Market</h2>
              <p className="text-[11px] text-white/60">
                {visible?.label} · Wallet:{' '}
                <span className="font-mono font-bold text-[#4ade80]">{formatINR(rupees)}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Market"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Shopkeeper Greeting Strip */}
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#142030] px-4 py-2 text-xs text-[#fde68a]">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f0b43c]" />
          <span>{statusMsg}</span>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-white/10 px-3 py-2.5">
          {MARKET_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                cat === c.id
                  ? 'bg-[#f0b43c] text-[#111820]'
                  : 'bg-white/8 text-white/75 hover:bg-white/15'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Product List */}
        <div className="grid grid-cols-1 gap-2.5 overflow-y-auto p-3 sm:grid-cols-2">
          {items.map((item) => {
            const isLifestyle = item.category === 'lifestyle';
            const owned = isLifestyle && ownedIds.includes(item.id);
            const canAfford = rupees >= item.price;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-white/5 p-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-white">{item.name}</div>
                    <span className="shrink-0 rounded-md bg-white/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#f0b43c]">
                      {item.badge}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-white/60">
                    Shopkeeper: {item.shopkeeper}
                    {item.hpRestore ? ` · +${item.hpRestore} HP` : ''}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-sm font-bold text-[#4ade80]">
                    {formatINR(item.price)}
                  </span>
                  <button
                    type="button"
                    disabled={owned || !canAfford}
                    onClick={() => {
                      const ok = onBuy(item);
                      if (ok) {
                        setStatusMsg(`${item.shopkeeper}: "Dhanyawad! Enjoy your ${item.name}."`);
                      } else {
                        setStatusMsg(`Need ${formatINR(item.price)} cash in wallet!`);
                      }
                    }}
                    className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                      owned
                        ? 'bg-[#14532d] text-[#86efac]'
                        : canAfford
                        ? 'bg-[#f0b43c] text-[#111820] hover:bg-[#f6c45b] cursor-pointer'
                        : 'bg-white/10 text-white/40 cursor-not-allowed'
                    }`}
                  >
                    {owned ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Owned
                      </>
                    ) : (
                      'Buy Now'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
