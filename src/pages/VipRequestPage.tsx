import { useState } from 'react';
import { Gem, Loader2, CheckCircle2, Home, BedDouble, Sofa, CookingPot, DraftingCompass, ImageIcon } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/router';
import { uploadImage } from '@/lib/api';
import type { VipProjectType, VipCountry } from '@/lib/types';

const PROJECTS: { key: VipProjectType; label: string; icon: typeof Home }[] = [
  { key: 'villa', label: 'تأثيث فيلا / شقة كاملة', icon: Home },
  { key: 'bedroom', label: 'غرفة نوم', icon: BedDouble },
  { key: 'salon', label: 'صالون / أنتريه', icon: Sofa },
  { key: 'kitchen', label: 'مطبخ / دريسنج', icon: CookingPot },
  { key: 'custom', label: 'تنفيذ تصميم هندسي خاص', icon: DraftingCompass },
];

const COUNTRIES: { key: VipCountry; label: string }[] = [
  { key: 'egypt', label: 'مصر' },
  { key: 'gulf', label: 'دول الخليج العربي' },
];

export function VipRequestPage({ onToast }: { onToast: (m: string) => void }) {
  const { user } = useAuth();
  const [project, setProject] = useState<VipProjectType | ''>('');
  const [country, setCountry] = useState<VipCountry>('egypt');
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!project) {
      setError('اختر نوع المشروع أولاً');
      return;
    }
    setBusy(true);
    try {
      let imageUrl: string | null = null;
      if (images[0] && user) {
        imageUrl = await uploadImage(images[0], user.id);
      }
      const { error: err } = await supabase.from('vip_requests').insert({
        project_type: project,
        country,
        city: city.trim() || null,
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: (whatsapp.trim() || phone.trim()) || null,
        budget: budget.trim() || null,
        description: description.trim() || null,
        image_url: imageUrl,
      });
      if (err) throw err;
      setDone(true);
    } catch (err: any) {
      setError(err?.message ?? 'تعذر إرسال الطلب، حاول مرة أخرى');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-md px-4 pb-[154px] pt-12 text-center md:pb-12">
        <div className="card p-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-gold-500" />
          <h1 className="mt-4 text-xl font-black text-walnut-950">تم استلام طلبك بنجاح</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-mid">
            تم إرسال طلبك فوراً لنخبة المعارض والمصانع الموثقة المتخصصة في مشروعك. ستتواصل معك العروض الاحترافية مباشرة على رقمك.
          </p>
          {user && (
            <button onClick={() => navigate('my-requests')} className="btn-gold mt-6 w-full py-3">مقارنة العروض الواردة (طلباتي)</button>
          )}
          <button onClick={() => navigate('home')} className="btn-ghost mt-3 w-full py-3 text-sm">العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-[154px] pt-8 md:pb-12">
      <div className="card p-6 md:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-royal-950 ring-1 ring-gold-500/40">
            <Gem className="h-6 w-6 text-gold-500" />
          </div>
          <h1 className="mt-3 text-xl font-black text-walnut-950">تسعير VIP — تصميمك الخاص</h1>
          <p className="mt-1 text-sm text-slate-mid">
            أخبرنا بمشروعك وسيصل طلبك فوراً للمعارض والمصانع الموثقة فقط في نفس التخصص
          </p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="field-label">نوع المشروع</label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PROJECTS.map(({ key, label, icon: Icon }) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setProject(key)}
                  className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-right text-sm font-bold transition ${
                    project === key
                      ? 'border-gold-500 bg-gold-500/10 text-royal-950 ring-1 ring-gold-500/50'
                      : 'border-cream-300 bg-white text-slate-dark hover:border-gold-500/50'
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${project === key ? 'text-gold-500' : 'text-slate-mid'}`} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label">الدولة</label>
              <select value={country} onChange={(e) => setCountry(e.target.value as VipCountry)} className="field">
                {COUNTRIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">المدينة (اختياري)</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="field" placeholder="مثال: القاهرة الجديدة، الشيخ زايد، الرياض، دبي" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label">الاسم</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="field" placeholder="الاسم بالكامل" />
            </div>
            <div>
              <label className="field-label">رقم الهاتف / واتساب</label>
              <input required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className="field text-right" placeholder="+20 1xxxxxxxxx" />
            </div>
          </div>

          <div>
            <label className="field-label">الميزانية التقريبية (اختياري)</label>
            <input value={budget} onChange={(e) => setBudget(e.target.value)} className="field" placeholder="مثال: من 200,000 إلى 500,000 ج.م أو بالدينار الإماراتي" />
          </div>

          <div>
            <label className="field-label">تفاصيل المشروع</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="field" placeholder="اكتب تفاصيل مشروعك: عدد الغرف، الطراز المطلوب، موعد التسليم..." />
          </div>

          <div>
            <label className="field-label">صور التصميم (اختياري — يتطلب تسجيل دخول)</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setImages(Array.from(e.target.files ?? []).slice(0, 3))}
              className="w-full rounded-xl border border-dashed border-walnut-300 bg-cream-200/60 px-4 py-3 text-sm text-slate-mid file:ml-3 file:rounded-lg file:border-0 file:bg-royal-950 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-gold-200"
            />
            {images.length > 0 && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-gold-600">
                <ImageIcon className="h-3.5 w-3.5" />
                تم اختيار {images.length} صورة (تُرفق أول صورة مع الطلب)
              </p>
            )}
          </div>

          {error && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700">{error}</p>}

          <button type="submit" disabled={busy} className="btn-gold w-full py-3.5 text-base">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : 'إرسال طلب التسعير VIP'}
          </button>
        </form>
      </div>
    </div>
  );
}
