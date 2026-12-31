import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  MapPin,
  Loader2,
  BadgeCheck,
  Info,
  Star,
  Heart,
  MessageSquare,
  Share2,
} from 'lucide-react';
import type { Vendor, Product, VendorPost, StoreReview } from '@/lib/types';
import {
  fetchVendor,
  fetchProductsByVendor,
  fetchVendorPosts,
  fetchVendorReviews,
  addReview,
  toggleLike,
} from '@/lib/api';
import { formatEGP } from '@/lib/categories';
import { navigate } from '@/lib/router';
import { useAuth } from '@/lib/auth';
import { VerifiedBadge, CategoryBadge, ProductCard, ContactButtons, EmptyState } from '@/components/ui';

export function StorePage({ vendorId, onToast }: { vendorId: string; onToast: (m: string) => void }) {
  const { user } = useAuth();
  const [vendor, setVendor] = useState<Vendor | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [posts, setPosts] = useState<VendorPost[]>([]);
  const [reviews, setReviews] = useState<StoreReview[]>([]);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    (async () => {
      try {
        const v = await fetchVendor(vendorId);
        if (!v || v.status !== 'approved') {
          setNotFound(true);
          return;
        }
        setVendor(v);
        const [p, vp, rv] = await Promise.all([
          fetchProductsByVendor(vendorId),
          fetchVendorPosts(vendorId),
          fetchVendorReviews(vendorId),
        ]);
        setProducts(p);
        setPosts(vp);
        setReviews(rv);
      } catch (err) {
        console.error(err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [vendorId]);

  if (loading) {
    return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-gold-500" /></div>;
  }

  if (notFound || !vendor) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-10">
        <EmptyState icon={Info} title="هذا المعرض غير متاح حالياً" hint="ربما لم تتم الموافقة عليه بعد من قبل الإدارة." />
      </div>
    );
  }

  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="pb-[154px] md:pb-12">
      {/* Cover + logo (Facebook-style) */}
      <div className="relative">
        <div className="h-44 w-full overflow-hidden bg-walnut-900 sm:h-72">
          {vendor.image_url && (
            <img src={vendor.image_url} alt={vendor.name} className="h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-walnut-950/80 via-walnut-950/30 to-walnut-950/10" />
        </div>
        <button
          onClick={() => navigate('home')}
          className="absolute top-4 right-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-walnut-900 shadow-soft transition hover:bg-white"
        >
          <ChevronLeft className="h-4 w-4" /> رجوع
        </button>

        <div className="mx-auto max-w-3xl px-4">
          <div className="relative -mt-12 flex items-end gap-4">
            <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-4 border-white bg-cream-200 shadow-lift sm:h-28 sm:w-28">
              {vendor.image_url && (
                <img src={vendor.image_url} alt={vendor.name} className="h-full w-full object-cover" />
              )}
            </div>
            {avgRating > 0 && (
              <div className="mb-2 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 shadow-soft">
                <Star className="h-4 w-4 fill-current text-gold-400" />
                <span className="text-sm font-black text-walnut-950">{avgRating.toFixed(1)}</span>
                <span className="text-xs text-slate-mid">({reviews.length})</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4">
        {/* profile header card */}
        <div className="mt-3 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-cream-200">
          <h1 className="text-xl font-black text-walnut-950 md:text-2xl">{vendor.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <CategoryBadge role={vendor.role} />
            {vendor.subcategory && <span className="badge bg-cream-200 text-walnut-900 ring-1 ring-cream-300">{vendor.subcategory}</span>}
            {vendor.is_verified && <VerifiedBadge small />}
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <p className="flex items-start gap-2 text-slate-dark">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
              {vendor.address}
            </p>
            {vendor.bio && (
              <p className="flex items-start gap-2 leading-relaxed text-slate-mid">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                {vendor.bio}
              </p>
            )}
          </div>

          <div className="mt-4 md:hidden">
            <ContactButtons vendor={vendor} />
          </div>
        </div>

        {/* stats strip */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { n: posts.length, label: 'منشور' },
            { n: products.length, label: 'منتج / شغل' },
            { n: reviews.length, label: 'تقييم' },
          ].map(({ n, label }) => (
            <div key={label} className="card px-3 py-3 text-center">
              <p className="text-lg font-black text-walnut-900">{n}</p>
              <p className="text-xs font-bold text-slate-mid">{label}</p>
            </div>
          ))}
        </div>

        {/* posts feed */}
        {posts.length > 0 && (
          <section className="mt-8">
            <h2 className="section-title gold-divider">منشورات {vendor.name}</h2>
            <div className="mt-5 space-y-4">
              {posts.map((p) => (
                <VendorPostCard
                  key={p.id}
                  post={p}
                  vendor={vendor}
                  liked={likedPosts.has(p.id)}
                  onLike={async () => {
                    const was = likedPosts.has(p.id);
                    setLikedPosts((prev) => {
                      const next = new Set(prev);
                      if (was) next.delete(p.id);
                      else next.add(p.id);
                      return next;
                    });
                    try {
                      await toggleLike(p.id, was);
                    } catch {
                      onToast('سجل دخولك أولاً للإعجاب');
                    }
                  }}
                  onShare={() => {
                    const url = `${window.location.origin}${window.location.pathname}#/store/${vendor.id}`;
                    if (navigator.share) navigator.share({ title: vendor.name, url }).catch(() => {});
                    else navigator.clipboard?.writeText(url).then(() => onToast('تم نسخ الرابط')).catch(() => {});
                  }}
                  onToast={onToast}
                />
              ))}
            </div>
          </section>
        )}

        {/* products */}
        <section className="mt-10">
          <h2 className="section-title gold-divider">
            {vendor.role === 'materials' || vendor.role === 'craftsman' ? 'الشغل والمنتجات' : 'منتجات وأعمال المعرض'}
          </h2>
          {products.length === 0 ? (
            <div className="mt-5"><EmptyState icon={BadgeCheck} title="لم يضف هذا المعرض منتجات بعد" /></div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {/* reviews */}
        <ReviewsSection vendorId={vendor.id} reviews={reviews} canReview={!!user} vendorName={vendor.name} onToast={onToast} />
      </div>

      {/* Sticky mobile contact bar */}
      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-cream-200 bg-white/95 p-3 shadow-lift backdrop-blur md:hidden">
        <div className="mx-auto max-w-lg">
          <ContactButtons vendor={vendor} />
        </div>
      </div>
    </div>
  );
}

function VendorPostCard({
  post,
  vendor,
  liked,
  onLike,
  onShare,
  onToast,
}: {
  post: VendorPost;
  vendor: Vendor;
  liked: boolean;
  onLike: () => void;
  onShare: () => void;
  onToast: (m: string) => void;
}) {
  return (
    <article className="card overflow-hidden">
      {post.content && <p className="whitespace-pre-line px-4 pt-3.5 text-sm leading-relaxed text-walnut-950">{post.content}</p>}
      {post.image_url && <img src={post.image_url} alt="" loading="lazy" className="mt-3 max-h-80 w-full bg-cream-200 object-cover" />}
      <div className="flex items-center gap-1 border-t border-cream-200 p-2 text-sm font-bold text-slate-mid">
        <button onClick={onLike} className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition hover:bg-cream-200/60 ${liked ? 'text-red-500' : ''}`}>
          <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ''}`} />
          إعجاب
        </button>
        <button onClick={() => onToast('التعليقات متاحة من صفحة المنشورات الرئيسية')} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition hover:bg-cream-200/60">
          <MessageSquare className="h-5 w-5" />
          تعليق
        </button>
        <button onClick={onShare} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition hover:bg-cream-200/60">
          <Share2 className="h-5 w-5" />
          مشاركة
        </button>
      </div>
    </article>
  );
}

function ReviewsSection({
  vendorId,
  reviews,
  canReview,
  vendorName,
  onToast,
}: {
  vendorId: string;
  reviews: StoreReview[];
  canReview: boolean;
  vendorName: string;
  onToast: (m: string) => void;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState(reviews);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canReview) {
      onToast('سجل دخولك أولاً لإضافة تقييمك');
      return;
    }
    setBusy(true);
    try {
      const author = name.trim() || 'عميل';
      await addReview(vendorId, rating, comment, author);
      setList((prev) => [
        { id: `tmp-${Date.now()}`, vendor_id: vendorId, rating, comment: comment || null, author_name: author, created_at: new Date().toISOString(), user_id: null },
        ...prev,
      ]);
      setComment('');
      onToast('تم إضافة تقييمك، شكراً لك');
    } catch {
      onToast('تعذر إضافة التقييم، حاول مرة أخرى');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10">
      <h2 className="section-title gold-divider">تقييمات العملاء</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {list.length === 0 ? (
          <p className="text-sm text-slate-mid">لا توجد تقييمات بعد — كن أول من يقيّم {vendorName}</p>
        ) : (
          list.map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-extrabold text-walnut-950">{r.author_name}</p>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? 'fill-current text-gold-400' : 'text-cream-300'}`} />
                  ))}
                </div>
              </div>
              {r.comment && <p className="mt-1.5 text-sm leading-relaxed text-slate-mid">{r.comment}</p>}
            </div>
          ))
        )}
      </div>

      <form onSubmit={submit} className="card mt-5 space-y-3 p-5">
        <p className="text-sm font-extrabold text-walnut-950">أضف تقييمك</p>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((s) => (
            <button type="button" key={s} onClick={() => setRating(s)} aria-label={`${s} نجوم`}>
              <Star className={`h-7 w-7 transition ${s <= rating ? 'fill-current text-gold-400' : 'text-cream-300 hover:text-gold-300'}`} />
            </button>
          ))}
        </div>
        {!canReview && (
          <input value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="اسمك" />
        )}
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          className="field"
          placeholder="شاركنا رأيك في هذا المعرض..."
        />
        <button type="submit" disabled={busy} className="btn-primary w-full py-2.5 text-sm">
          إرسال التقييم
        </button>
      </form>
    </section>
  );
}
