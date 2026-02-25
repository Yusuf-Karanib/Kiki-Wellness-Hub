import React, { useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
//  Store.tsx  —  KIKI Health · Store Page
//
//  Integration into App.tsx:
//    1. Add to imports at the top:
//         import Store from './Store';
//    2. In renderPage() replace the 'store' ComingSoonScreen with:
//         case 'store':
//           return <Store />;
//
//  The component is fully self-contained — no external image files required.
//  It uses the same CSS custom-property tokens (--kiki-green, etc.) that are
//  injected by globalStyles in App.tsx.
// ─────────────────────────────────────────────────────────────────────────────

// ─── Types ────────────────────────────────────────────────────────────────────
type Category = 'All' | 'Supplements' | 'Equipment' | 'Apparel' | 'Nutrition';

interface Product {
  id:       number;
  name:     string;
  brand:    string;
  price:    number;
  category: Category;
  emoji:    string;           // used as the visual placeholder
  gradient: string;           // card accent gradient
  badge?:   string;           // optional flag: 'New', 'Popular', 'Sale'
  badgeBg?: string;
}

// ─── Catalogue ────────────────────────────────────────────────────────────────
const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Organic Whey Protein Powder',
    brand: 'KIKI Essentials',
    price: 49.99,
    category: 'Supplements',
    emoji: '💪',
    gradient: 'linear-gradient(135deg, #f0faf4 0%, #d1fae5 100%)',
    badge: 'Popular',
    badgeBg: '#6FCF97',
  },
  {
    id: 2,
    name: 'Daily Multivitamin Complete',
    brand: 'KIKI Essentials',
    price: 24.99,
    category: 'Supplements',
    emoji: '💊',
    gradient: 'linear-gradient(135deg, #f0faff 0%, #bfdbfe 100%)',
    badge: 'New',
    badgeBg: '#56CCF2',
  },
  {
    id: 3,
    name: 'Omega-3 Fish Oil Capsules',
    brand: 'KIKI Essentials',
    price: 19.99,
    category: 'Supplements',
    emoji: '🐟',
    gradient: 'linear-gradient(135deg, #fff7f0 0%, #fed7aa 100%)',
  },
  {
    id: 4,
    name: 'Pro Flow Yoga Mat',
    brand: 'FlowState',
    price: 45.00,
    category: 'Equipment',
    emoji: '🧘',
    gradient: 'linear-gradient(135deg, #fdf4ff 0%, #e9d5ff 100%)',
    badge: 'Popular',
    badgeBg: '#BB87FC',
  },
  {
    id: 5,
    name: 'Adjustable Resistance Bands Set',
    brand: 'FlowState',
    price: 32.00,
    category: 'Equipment',
    emoji: '🏋️',
    gradient: 'linear-gradient(135deg, #fefce8 0%, #fde68a 100%)',
  },
  {
    id: 6,
    name: 'Smart Hydration Bottle 1L',
    brand: 'KIKI Gear',
    price: 38.00,
    category: 'Equipment',
    emoji: '💧',
    gradient: 'linear-gradient(135deg, #f0faff 0%, #bae6fd 100%)',
    badge: 'New',
    badgeBg: '#56CCF2',
  },
  {
    id: 7,
    name: 'Performance Dry-Fit Tee',
    brand: 'KIKI Wear',
    price: 29.99,
    category: 'Apparel',
    emoji: '👕',
    gradient: 'linear-gradient(135deg, #f0faf4 0%, #bbf7d0 100%)',
  },
  {
    id: 8,
    name: 'Compression Leggings',
    brand: 'KIKI Wear',
    price: 54.99,
    category: 'Apparel',
    emoji: '🩱',
    gradient: 'linear-gradient(135deg, #fdf4ff 0%, #f5d0fe 100%)',
    badge: 'Sale',
    badgeBg: '#F2994A',
  },
  {
    id: 9,
    name: 'Overnight Oats Variety Pack',
    brand: 'KIKI Nutrition',
    price: 18.99,
    category: 'Nutrition',
    emoji: '🥣',
    gradient: 'linear-gradient(135deg, #fff7f0 0%, #fdba74 100%)',
    badge: 'Popular',
    badgeBg: '#6FCF97',
  },
  {
    id: 10,
    name: 'Collagen Peptides (Unflavoured)',
    brand: 'KIKI Essentials',
    price: 34.99,
    category: 'Supplements',
    emoji: '✨',
    gradient: 'linear-gradient(135deg, #fefce8 0%, #fef08a 100%)',
  },
];

// ─── Category pills config ────────────────────────────────────────────────────
const CATEGORIES: Category[] = ['All', 'Supplements', 'Equipment', 'Apparel', 'Nutrition'];

// ─── ProductCard ──────────────────────────────────────────────────────────────
interface ProductCardProps {
  product:  Product;
  onAddToCart: (id: number) => void;
  inCart:   boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, inCart }) => {
  const [pressed, setPressed] = useState(false);

  const handleAdd = () => {
    setPressed(true);
    onAddToCart(product.id);
    setTimeout(() => setPressed(false), 600);
  };

  return (
    <div
      style={{
        background: 'white',
        borderRadius: '1.5rem',
        border: '1.5px solid rgba(0,0,0,0.05)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 12px 32px rgba(0,0,0,0.1)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)';
      }}
      data-testid={`card-product-${product.id}`}
    >
      {/* Image placeholder */}
      <div style={{ position: 'relative', aspectRatio: '1 / 1', background: product.gradient }}>
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '3rem',
        }}>
          {product.emoji}
        </div>
        {/* Badge */}
        {product.badge && (
          <span style={{
            position: 'absolute', top: '0.6rem', left: '0.6rem',
            background: product.badgeBg ?? '#6FCF97',
            color: 'white',
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: '0.06em',
            padding: '0.2rem 0.55rem',
            borderRadius: '999px',
            textTransform: 'uppercase',
          }}>
            {product.badge}
          </span>
        )}
        {/* In-cart indicator */}
        {inCart && (
          <span style={{
            position: 'absolute', top: '0.6rem', right: '0.6rem',
            background: '#0f1923',
            color: 'white',
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: '0.06em',
            padding: '0.2rem 0.55rem',
            borderRadius: '999px',
          }}>
            ✓ Added
          </span>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
        <p style={{ fontSize: 9, fontWeight: 800, letterSpacing: '0.08em', color: 'var(--kiki-green)', textTransform: 'uppercase' }}>
          {product.brand}
        </p>
        <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--kiki-ink)', lineHeight: 1.35, flex: 1 }}
           className="line-clamp-2">
          {product.name}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
          {/* Price */}
          <span style={{ fontSize: 16, fontWeight: 800, color: 'var(--kiki-ink)', fontFamily: "'DM Serif Display', Georgia, serif" }}>
            ${product.price.toFixed(2)}
          </span>
          {/* Add to Cart button */}
          <button
            onClick={handleAdd}
            data-testid={`button-add-cart-${product.id}`}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: pressed
                ? 'var(--kiki-green-d)'
                : 'linear-gradient(135deg, var(--kiki-green), var(--kiki-green-d))',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: 18,
              fontWeight: 700,
              transition: 'background 0.15s ease, transform 0.15s ease',
              transform: pressed ? 'scale(0.88)' : 'scale(1)',
              boxShadow: '0 4px 12px rgba(111,207,151,0.4)',
            }}
            title={`Add ${product.name} to cart`}
            aria-label={`Add ${product.name} to cart`}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Store (default export) ───────────────────────────────────────────────────
const Store: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [cartItems,      setCartItems]      = useState<number[]>([]);   // product ids

  const handleAddToCart = (id: number) => {
    setCartItems(prev => [...prev, id]);
  };

  const cartCount = cartItems.length;

  const filtered = activeCategory === 'All'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === activeCategory);

  return (
    <div className="page-enter">

      {/* ── Title row ─────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h2 className="serif" style={{ fontSize: 30, color: 'var(--kiki-ink)', lineHeight: 1 }}>
            KIKI Store
          </h2>
          <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginTop: 2 }}>
            Wellness · Nutrition · Gear
          </p>
        </div>

        {/* Cart icon with badge */}
        <button
          data-testid="button-cart"
          style={{
            position: 'relative',
            width: 48, height: 48,
            borderRadius: '50%',
            background: 'white',
            border: '1.5px solid #e5e7eb',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
            transition: 'transform 0.2s ease',
          }}
          onMouseEnter={e => ((e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.08)')}
          onMouseLeave={e => ((e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)')}
          title="View cart"
          aria-label={`Shopping cart, ${cartCount} items`}
        >
          {/* Cart SVG */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
               stroke="var(--kiki-ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9"  cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          {/* Badge */}
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: 'linear-gradient(135deg, var(--kiki-green), var(--kiki-green-d))',
            color: 'white',
            fontSize: 10,
            fontWeight: 900,
            width: 20, height: 20,
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--kiki-mist)',
            lineHeight: 1,
          }}>
            {cartCount}
          </span>
        </button>
      </div>

      {/* ── Promo banner ──────────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #6FCF97 0%, #56CCF2 100%)',
        borderRadius: '1.25rem',
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase' }}>
            Free shipping
          </p>
          <p className="serif" style={{ fontSize: 18, color: 'white', lineHeight: 1.2, marginTop: 2 }}>
            Orders over $50
          </p>
        </div>
        <span style={{ fontSize: 36 }}>🚚</span>
      </div>

      {/* ── Category filter pills ──────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        gap: '0.45rem',
        overflowX: 'auto',
        paddingBottom: '0.25rem',
        marginBottom: '1.25rem',
        // hide scrollbar
        scrollbarWidth: 'none',
      }}>
        {CATEGORIES.map(cat => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                flexShrink: 0,
                padding: '0.5rem 1rem',
                borderRadius: '999px',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.04em',
                border: active ? 'none' : '1.5px solid #e5e7eb',
                background: active
                  ? 'linear-gradient(135deg, var(--kiki-green), var(--kiki-green-d))'
                  : 'white',
                color: active ? 'white' : '#6b7280',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                boxShadow: active ? '0 4px 12px rgba(111,207,151,0.35)' : 'none',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* ── Result count ─────────────────────────────────────────────────── */}
      <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '0.85rem' }}>
        {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
      </p>

      {/* ── Product grid ─────────────────────────────────────────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '0.85rem',
        marginBottom: '2rem',
      }}>
        {filtered.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={handleAddToCart}
            inCart={cartItems.includes(product.id)}
          />
        ))}
      </div>

      {/* ── Empty state ───────────────────────────────────────────────────── */}
      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <span style={{ fontSize: 48 }}>🛍️</span>
          <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--kiki-ink)', marginTop: '1rem' }}>
            Nothing here yet
          </p>
          <p style={{ fontSize: 13, color: '#9ca3af', marginTop: '0.4rem' }}>
            Check back soon for new {activeCategory.toLowerCase()} products.
          </p>
        </div>
      )}

      {/* ── Bottom CTA ───────────────────────────────────────────────────── */}
      <div style={{
        background: 'var(--kiki-green-l)',
        border: '1.5px solid #b8e8cc',
        borderRadius: '1.25rem',
        padding: '1.25rem',
        textAlign: 'center',
        marginBottom: '1rem',
      }}>
        <p style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--kiki-green)', textTransform: 'uppercase' }}>
          Member perk
        </p>
        <p className="serif" style={{ fontSize: 18, color: 'var(--kiki-ink)', marginTop: 4 }}>
          Save 15% on every order
        </p>
        <p style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
          Upgrade to KIKI Pro for exclusive discounts.
        </p>
        <button style={{
          marginTop: '0.85rem',
          padding: '0.6rem 1.5rem',
          borderRadius: '999px',
          background: 'linear-gradient(135deg, var(--kiki-green), var(--kiki-green-d))',
          color: 'white',
          fontSize: 12,
          fontWeight: 800,
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(111,207,151,0.4)',
        }}>
          Upgrade to Pro →
        </button>
      </div>
    </div>
  );
};

export default Store;