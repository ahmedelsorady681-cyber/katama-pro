import { useEffect, useState } from 'react';
import { Gem, Loader2, Info, MapPin, Wallet, ChevronDown, Phone, MessageCircle } from 'lucide-react';
import type { VipRequest, VipOffer, VipProjectType } from '@/lib/types';
import { fetchMyVipRequests, fetchOffersForRequests } from '@/lib/api';
import { navigate } from '@/lib/router';
import { useAuth } from '@/lib/auth';
import { EmptyState } from '@/components/ui';

const PROJECT_LABELS: Record<VipProjectType, string> = {
  villa: 'تأثيث فيلا / شقة كاملة',
  bedroom: 'غرفة نوم',
  salon: 'صالون / أنتريه',
  kitchen: 'مطبخ / دريسنج',
  custom: 'تنفيذ تصميم هندسي خاص',
};

export function MyRequestsPage({ onToast }: { onToast: (m: string) => void }) {
  const { user } = useAuth();
  const [requests, setRequests] = useState<VipRequest[]>([]);
  const [offers, setOffers] = useState<VipOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const reqs = await fetchMyVipRequests();
        setRequests(reqs);
        setOffers(await fetchOffersForRequests(reqs.map((r) => r.id)));
      } catch (err) {
        console.error(err);
        onToast('تعذر تحميل طلباتك');
      } finally {
        setLoading(false);
      }
    })();
  }, [user, onToast]);

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 pb-[154px] pt-12 text-center md:pb-12">
        <div className="card p-8">
          <Info className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">سجل دخولك لعرض طلباتك</h1>
          <p className="mt-2 text-sm text-slate-mid">لمتابعة عروض التسعير الواردة لطلبك، سجل دخولك بنفس الحساب الذي أرسلت منه الطلب.</p>
          <button onClick={() => navigate('login')} className="btn-gold mt-6 w-full py-3">تسجيل الدخول</button>
        </div>
      </div>
    );
  }

  if (loading) {
    return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-gold-500" /></div>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-[154px] pt-6 md:pb-12">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-950 ring-1 ring-gold-500/40">
          <Gem className="h-5 w-5 text-gold-500" />
        </div>
        <div>
          <h1 className="section-title">طلباتي</h1>
          <p className="text-xs text-slate-mid">قارن العروض الاحترافية الواردة لطلبك واختر الأنسب</p>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={Gem} title="لم ترسل أي طلب تسعير بعد" hint="اضغط «اطلب تصميمك الخاص / تسعير VIP» في الصفحة الرئيسية لتبدأ" />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((r) => {
            const mine = offers.filter((o) => o.request_id === r.id);
            const open = openId === r.id;
            return (
              <div key={r.id} className="card overflow-hidden">
                <button
                  onClick={() => setOpenId(open ? null : r.id)}
                  className="flex w-full items-center justify-between gap-3 p-5 text-right"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold text-walnut-950">{PROJECT_LABELS[r.project_type]}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-mid">
                      <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-gold-500" />{r.country === 'egypt' ? 'مصر' : 'الخليج'}{r.city ? ` — ${r.city}` : ''}</span>
                      {r.budget && <span className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5 text-gold-500" />{r.budget}</span>}
                    </p>
                    <p className="mt-1.5 text-xs font-bold text-gold-600">
                      {r.status === 'open' ? `${mine.length} عرض وارد` : 'الطلب مغلق'}
                    </p>
                  </div>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-slate-mid transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>

                {open && (
                  <div className="border-t border-cream-200 bg-cream-100/60 p-4">
                    {mine.length === 0 ? (
                      <p className="py-3 text-center text-sm text-slate-mid">لا توجد عروض بعد — سيصلك إشعار عند وصول أول عرض من المعارض الموثقة</p>
                    ) : (
                      <div className="space-y-3">
                        {mine.map((o) => (
                          <div key={o.id} className="rounded-xl bg-white p-4 shadow-soft">
                            <div className="flex items-center justify-between gap-3">
                              <button
                                onClick={() => o.vendor && navigate({ store: o.vendor.id })}
                                className="flex items-center gap-2.5 text-right"
                              >
                                {o.vendor?.image_url ? (
                                  <img src={o.vendor.image_url} alt={o.vendor.name} className="h-10 w-10 rounded-full object-cover ring-2 ring-gold-400/40" />
                                ) : (
                                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-walnut-800 text-gold-400">
                                    <Gem className="h-4 w-4" />
                                  </div>
                                )}
                                <div>
                                  <p className="text-sm font-extrabold text-walnut-950">{o.vendor?.name ?? 'معرض موثق'}</p>
                                  {o.vendor?.is_verified && <p className="text-[11px] font-bold text-gold-600">موثق في كتامة</p>}
                                </div>
                              </button>
                              <p className="shrink-0 rounded-full bg-gold-400/15 px-3 py-1 text-sm font-black text-gold-600 ring-1 ring-gold-400/40">
                                {o.price != null ? `${o.price.toLocaleString('en-US')} ج.م` : 'السعر عند التواصل'}
                              </p>
                            </div>
                            <p className="mt-2.5 text-sm leading-relaxed text-slate-dark">{o.message}</p>
                            {o.vendor && (
                              <div className="mt-3 grid grid-cols-2 gap-2">
                                <a href={`tel:${o.vendor.phone}`} className="btn-primary py-2 text-xs">
                                  <Phone className="h-4 w-4" /> اتصال مباشر
                                </a>
                                <a
                                  href={`https://wa.me/${o.vendor.whatsapp}?text=${encodeURIComponent(`مرحباً، بخصوص عرض التسعير المرسل على منصة سوق كتامة`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-whatsapp py-2 text-xs"
                                >
                                  <MessageCircle className="h-4 w-4" /> واتساب
                                </a>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
