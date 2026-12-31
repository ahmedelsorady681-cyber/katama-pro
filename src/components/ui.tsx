import { Armchair, Hammer, TreePine, Wrench, BadgeCheck, MapPin, Phone, MessageCircle } from 'lucide-react';
import type { Vendor } from '@/lib/types';
import { categoryMeta, formatEGP } from '@/lib/categories';
import { navigate } from '@/lib/router';

const ICONS = { Armchair, Hammer, TreePine, Wrench } as const;

export function VerifiedBadge({ small }: { small?: boolean }) {
  return (
    <span className={`badge bg-gold-400/15 text-gold-600 ring-1 ring-gold-400/40 ${small ? '' : 'px-3 py-1 text-sm'}`}>
      <BadgeCheck className={small ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      موثق في كتامة
    </span>
  );
}

export function CategoryBadge({ role }: { role: Vendor['role'] }) {
  const meta = categoryMeta(role);
  const Icon = ICONS[meta.icon as keyof typeof ICONS];
  return (
    <span className="badge bg-walnut-100 text-walnut-800">
      <Icon className="h-3.5 w-3.5" />
      {meta.label}
    </span>
  );
}

export function StoreCard({ vendor }: { vendor: Vendor }) {
  const meta = categoryMeta(vendor.role);
  const Icon = ICONS[meta.icon as keyof typeof ICONS];
  return (
    <button
      onClick={() => navigate({ store: vendor.id })}
      className="card group overflow-hidden text-right transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative h-44 w-full overflow-hidden bg-cream-200">
        {vendor.image_url ? (
          <img
            src={vendor.image_url}
            alt={vendor.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon className="h-12 w-12 text-walnut-300" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-walnut-950/50 via-transparent to-transparent" />
        {vendor.is_verified && (
          <div className="absolute top-2.5 right-2.5">
            <span className="badge bg-white/95 text-gold-600 shadow-soft ring-1 ring-gold-400/50">
              <BadgeCheck className="h-3.5 w-3.5" />
              موثق ✓
            </span>
          </div>
        )}
        <div className="absolute bottom-2.5 right-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span className="badge bg-walnut-800/85 text-cream-100 backdrop-blur-sm">{meta.label}</span>
          {vendor.subcategory && (
            <span className="badge bg-white/85 text-walnut-900 backdrop-blur-sm">{vendor.subcategory}</span>
          )}
        </div>
      </div>
      <div className="p-4">
        <h3 className="truncate font-extrabold text-walnut-950">{vendor.name}</h3>
        <p className="mt-2 flex items-center gap-1 text-xs text-slate-mid">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-500" />
          <span className="truncate">{vendor.address}</span>
        </p>
      </div>
    </button>
  );
}

export function ProductCard({
  product,
  vendorName,
  onStoreClick,
}: {
  product: { id: string; title: string; price: number | null; price_on_contact: boolean; image_url: string };
  vendorName?: string;
  onStoreClick?: () => void;
}) {
  return (
    <div className="card group overflow-hidden text-right transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative h-40 w-full overflow-hidden bg-cream-200 sm:h-48">
        <img
          src={product.image_url}
          alt={product.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-walnut-950/40 to-transparent" />
        <div className="absolute bottom-2.5 right-2.5">
          {product.price_on_contact || product.price == null ? (
            <span className="badge bg-wagreen-500/95 text-white shadow-soft">السعر عند التواصل</span>
          ) : (
            <span className="badge bg-gold-400/95 text-walnut-950 shadow-soft">
              {formatEGP(product.price)}
            </span>
          )}
        </div>
      </div>
      <div className="p-3.5">
        <h3 className="truncate text-sm font-extrabold text-walnut-950">{product.title}</h3>
        {vendorName && onStoreClick && (
          <button onClick={onStoreClick} className="mt-1 text-xs font-bold text-walnut-600 hover:text-gold-500 hover:underline">
            {vendorName}
          </button>
        )}
      </div>
    </div>
  );
}

export function ContactButtons({ vendor }: { vendor: Vendor }) {
  const message = encodeURIComponent(`مرحباً، أتواصل معكم من موقع سوق كتامة بخصوص خدماتكم.`);
  return (
    <div className="grid grid-cols-2 gap-3">
      <a
        href={`https://wa.me/${vendor.whatsapp}?text=${message}`}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-whatsapp py-3.5 text-base"
      >
        <MessageCircle className="h-5 w-5" />
        تواصل واتساب
      </a>
      <a href={`tel:${vendor.phone}`} className="btn-primary py-3.5 text-base">
        <Phone className="h-5 w-5" />
        اتصال مباشر
      </a>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, hint }: { icon: typeof Armchair; title: string; hint?: string }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
      <Icon className="h-10 w-10 text-walnut-300" />
      <p className="font-extrabold text-walnut-900">{title}</p>
      {hint && <p className="text-sm text-slate-mid">{hint}</p>}
    </div>
  );
}
