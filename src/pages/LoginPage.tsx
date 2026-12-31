import { useState } from 'react';
import { LogIn, Loader2, Store, LayoutDashboard, Info, ShieldCheck, UserRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { navigate } from '@/lib/router';

export function LoginPage() {
  const { user, vendor, isAdmin, session } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { data, error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (err) {
      setError(
        err.message.includes('Invalid login') || err.message.includes('credentials')
          ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
          : 'حدث خطأ غير متوقع، حاول مرة أخرى'
      );
      return;
    }
    // Route the signed-in user straight to their workspace
    const userId = data.user?.id;
    if (!userId) return;
    const { data: isAdminUser } = await supabase.rpc('claim_admin');
    if (isAdminUser === true) {
      navigate('admin');
      return;
    }
    const { data: v } = await supabase.from('vendors').select('id').eq('user_id', userId).maybeSingle();
    navigate(v ? 'dashboard' : 'register');
  }

  if (session && user && isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <ShieldCheck className="mx-auto h-10 w-10 text-gold-500" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">أهلاً بك أيها المدير</h1>
          <p className="mt-2 text-sm text-slate-mid">هذا الحساب مصرح له بإدارة سوق كتامة</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => navigate('admin')} className="btn-gold w-full py-3">فتح لوحة الإدارة</button>
            <button onClick={() => navigate('home')} className="btn-ghost w-full py-3 text-sm">العودة للرئيسية</button>
          </div>
        </div>
      </div>
    );
  }

  if (session && user && vendor) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <LayoutDashboard className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">أهلاً بعودتك</h1>
          <p className="mt-2 text-sm text-slate-mid">{vendor.name}</p>
          <div className="mt-6 flex flex-col gap-3">
            <button onClick={() => navigate('dashboard')} className="btn-primary w-full py-3">لوحة تحكم التاجر</button>
            <button onClick={() => navigate('add-product')} className="btn-outline w-full py-3">إضافة منتج جديد</button>
          </div>
        </div>
      </div>
    );
  }

  if (session && user && !vendor) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 text-center">
        <div className="card p-8">
          <Store className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">لم تسجل متجرك بعد</h1>
          <p className="mt-2 text-sm text-slate-mid">أكمل بيانات متجرك لتظهر في السوق وتبدأ في إضافة منتجاتك.</p>
          <button onClick={() => navigate('register')} className="btn-primary mt-6 w-full py-3">سجل متجرك الآن</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-[154px] pt-8">
      <div className="card p-6 md:p-8">
        <div className="text-center">
          <LogIn className="mx-auto h-10 w-10 text-walnut-600" />
          <h1 className="mt-3 text-xl font-black text-walnut-950">تسجيل دخول التجار</h1>
          <p className="mt-1 text-sm text-slate-mid">لأصحاب المعارض والورش والمحلات المسجلين</p>
        </div>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="field-label">البريد الإلكتروني</label>
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@mail.com"
              className="field text-right"
            />
          </div>
          <div>
            <label className="field-label">كلمة المرور</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field"
            />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full py-3.5">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : 'دخول'}
          </button>
        </form>

        {/* Clear sign-up entry point */}
        <button onClick={() => navigate('register')} className="btn-gold mt-5 w-full py-3.5 text-base">
          <UserRound className="h-5 w-5" />
          إنشاء حساب جديد (تاجر أو مدير)
        </button>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream-200/60 p-3.5 text-xs leading-relaxed text-walnut-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            سجّل حسابك من الزر أعلاه كـ <button onClick={() => navigate('register')} className="font-extrabold text-walnut-900 underline">تاجر جديد</button> —
            املأ بيانات معرضك وسيتم إنشاء بيانات الدخول تلقائياً.
          </span>
        </div>
      </div>
    </div>
  );
}
