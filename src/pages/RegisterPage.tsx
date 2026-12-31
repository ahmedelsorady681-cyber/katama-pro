import { useState } from 'react';
import { Store, Loader2, CheckCircle2, Clock, LogOut, ShieldCheck } from 'lucide-react';
import { supabase, ADMIN_EMAIL } from '@/lib/supabase';
import { ROLE_OPTIONS, categoryMeta } from '@/lib/categories';
import type { VendorRole } from '@/lib/types';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/router';
import { uploadImage } from '@/lib/api';

export function RegisterPage() {
  const { user, vendor, signOut, isAdmin } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [bio, setBio] = useState('');
  const [role, setRole] = useState<VendorRole | ''>('');
  const [subcategory, setSubcategory] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<'pending' | 'approved' | 'admin' | null>(null);

  const isClient = role === 'client';
  const subOptions = role && !isClient ? categoryMeta(role).subcategories : [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!role) {
      setError('من فضلك اختر نوع النشاط');
      return;
    }
    setBusy(true);
    try {
      let userId = user?.id ?? null;
      if (!user) {
        const { data, error: authErr } = await supabase.auth.signUp({ email: email.trim(), password });
        if (authErr) {
          if (authErr.message.toLowerCase().includes('already')) {
            throw new Error('هذا البريد مسجل بالفعل، سجل الدخول ثم أكمل تسجيل متجرك');
          }
          throw new Error('تعذر إنشاء الحساب، تأكد من صحة البريد وكلمة المرور (6 أحرف على الأقل)');
        }
        userId = data.user?.id ?? null;
      }

      // The designated admin email becomes the Super Admin immediately:
      // no vendor profile, straight to the admin dashboard.
      if (email.trim().toLowerCase() === ADMIN_EMAIL) {
        const { data: ok } = await supabase.rpc('claim_admin');
        if (ok === true) {
          setDone('admin');
          navigate('admin');
          return;
        }
      }

      let imageUrl: string | null = null;
      if (image && userId) {
        imageUrl = await uploadImage(image, userId);
      }

      const clientAccount = role === 'client';

      const { error: insertErr } = await supabase.from('vendors').insert({
        name: name.trim(),
        role,
        subcategory: subcategory || subOptions[0] || null,
        phone: phone.trim() || '0000000000',
        whatsapp: (whatsapp.trim() || phone.trim() || '0000000000').replace(/^0/, '20'),
        address: address.trim() || 'كتامة',
        bio: bio.trim() || null,
        image_url: imageUrl,
        status: clientAccount ? 'approved' : 'pending',
      });
      if (insertErr) throw insertErr;

      if (clientAccount) {
        setDone('approved');
        navigate('home');
        return;
      }

      setDone('pending');
    } catch (err: any) {
      setError(err?.message ?? 'حدث خطأ غير متوقع، حاول مرة أخرى');
    } finally {
      setBusy(false);
    }
  }

  if (done === 'admin') {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <ShieldCheck className="mx-auto h-12 w-12 text-gold-500" />
          <h1 className="mt-4 text-xl font-black text-walnut-950">تم إنشاء حساب الإدارة</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-mid">
            تم تسجيل دخولك كمدير السوق وتحويلك إلى لوحة تحكم الإدارة.
          </p>
          <button onClick={() => navigate('admin')} className="btn-gold mt-6 w-full py-3">فتح لوحة الإدارة</button>
        </div>
      </div>
    );
  }

  if (done === 'approved') {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <CheckCircle2 className="mx-auto h-12 w-12 text-wagreen-500" />
          <h1 className="mt-4 text-xl font-black text-walnut-950">تم إنشاء حسابك كعميل</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-mid">
            حسابك جاهز — تصفح منشورات السوق، تفاعل مع المعارض والورش، واطلب تسعيرك مباشرة.
          </p>
          <button onClick={() => navigate('home')} className="btn-primary mt-6 w-full py-3">الذهاب للصفحة الرئيسية</button>
        </div>
      </div>
    );
  }

  if (done === 'pending') {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <Clock className="mx-auto h-12 w-12 text-gold-500" />
          <h1 className="mt-4 text-xl font-black text-walnut-950">تم استلام طلب التسجيل</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-mid">
            متجرك الآن في انتظار موافقة إدارة سوق كتامة. بمجرد الموافقة سيظهر في قسم «{role ? categoryMeta(role).label : ''}»
            وستتمكن من إضافة منتجاتك من لوحة تحكم التاجر.
          </p>
          <button onClick={() => navigate('home')} className="btn-primary mt-6 w-full py-3">العودة للرئيسية</button>
        </div>
      </div>
    );
  }

  if (user && vendor) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <CheckCircle2 className="mx-auto h-10 w-10 text-wagreen-500" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">لديك متجر مسجل بالفعل</h1>
          <p className="mt-2 text-sm text-slate-mid">{vendor.name}</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => navigate('dashboard')} className="btn-primary w-full py-3">لوحة تحكم التاجر</button>
          </div>
        </div>
      </div>
    );
  }

  if (user && isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <ShieldCheck className="mx-auto h-10 w-10 text-gold-500" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">أنت مسجل دخول كمدير</h1>
          <p className="mt-2 text-sm text-slate-mid">حساب المدير لا يحتاج لتسجيل متجر.</p>
          <button onClick={() => navigate('admin')} className="btn-gold mt-6 w-full py-3">فتح لوحة الإدارة</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 pb-[154px] pt-8">
      <div className="card p-6 md:p-8">
        <div className="text-center">
          <Store className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">أنشئ حسابك في سوق كتامة</h1>
          <p className="mt-1 text-sm text-slate-mid">اختر نوع حسابك ليتم توجيهك للقسم المخصص لك</p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          {!user && (
            <>
              <div>
                <label className="field-label">البريد الإلكتروني (للدخول لاحقاً)</label>
                <input type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className="field text-right" placeholder="example@mail.com" />
              </div>
              <div>
                <label className="field-label">كلمة المرور</label>
                <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="field" placeholder="6 أحرف على الأقل" />
              </div>
            </>
          )}

          <div>
            <label className="field-label">{isClient ? 'الاسم الكامل' : 'اسم المعرض أو الورشة'}</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
              placeholder={isClient ? 'اكتب اسمك بالكامل' : 'مثال: معرض النور للأثاث'}
            />
          </div>

          <div>
            <label className="field-label">نوع النشاط (يحدد القسم الذي سيظهر فيه متجرك)</label>
            <select
              required
              value={role}
              onChange={(e) => {
                setRole(e.target.value as VendorRole);
                setSubcategory('');
              }}
              className="field"
            >
              <option value="" disabled>اختر نوع النشاط...</option>
              {ROLE_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            {!isClient && role && (
              <div className="mt-2">
                <label className="field-label">التخصص</label>
                <select value={subcategory} onChange={(e) => setSubcategory(e.target.value)} className="field">
                  <option value="">اختر التخصص...</option>
                  {subOptions.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label">{isClient ? 'رقم الهاتف / واتساب' : 'رقم الهاتف'}</label>
              <input required type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} className="field text-right" placeholder="01xxxxxxxxx" />
            </div>
            {!isClient && (
              <div>
                <label className="field-label">رقم الواتساب</label>
                <input required type="tel" dir="ltr" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="field text-right" placeholder="01xxxxxxxxx" />
              </div>
            )}
          </div>

          {!isClient && (
            <>
              <div>
                <label className="field-label">العنوان / علامة مميزة في كتامة</label>
                <input required value={address} onChange={(e) => setAddress(e.target.value)} className="field" placeholder="مثال: شارع المحطة - قبالة الصيدلية" />
              </div>

              <div>
                <label className="field-label">نبذة عن متجرك (اختياري)</label>
                <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="field" placeholder="اكتب نبذة قصيرة عن خدماتك وأسعارك..." />
              </div>

              <div>
                <label className="field-label">صورة المعرض (اختياري)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files?.[0] ?? null)}
                  className="w-full rounded-xl border border-dashed border-walnut-300 bg-cream-200/60 px-4 py-3 text-sm text-slate-mid file:ml-3 file:rounded-lg file:border-0 file:bg-walnut-800 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-cream-100"
                />
              </div>
            </>
          )}

          {error && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700">{error}</p>}

          <button type="submit" disabled={busy} className="btn-primary w-full py-3.5 text-base">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : 'إرسال طلب التسجيل'}
          </button>

          {user && (
            <button type="button" onClick={signOut} className="btn-ghost w-full text-sm text-slate-mid">
              <LogOut className="h-4 w-4" /> تسجيل الخروج
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
