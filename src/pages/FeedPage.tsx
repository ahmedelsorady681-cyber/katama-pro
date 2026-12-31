import { useCallback, useEffect, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  BadgeCheck,
  Loader2,
  Send,
  X,
  Store as StoreIcon,
  Phone,
} from 'lucide-react';
import type { FeedPost, PostCommentItem, VendorRole } from '@/lib/types';
import { fetchFeed, fetchComments, addComment, toggleLike } from '@/lib/api';
import { CATEGORIES, categoryMeta } from '@/lib/categories';
import { navigate } from '@/lib/router';
import { useAuth } from '@/lib/auth';

type Filter = 'all' | VendorRole;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'الكل' },
  ...CATEGORIES.map((c) => ({ key: c.role as Filter, label: c.shortLabel })),
];

export function FeedPage({ onToast }: { onToast: (msg: string) => void }) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPosts(await fetchFeed());
    } catch (err) {
      console.error(err);
      setError('تعذر تحميل المنشورات، حاول التحديث');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = filter === 'all' ? posts : posts.filter((p) => p.vendor.role === filter);

  async function handleLike(post: FeedPost) {
    // optimistic update
    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, liked_by_me: !p.liked_by_me, like_count: p.like_count + (p.liked_by_me ? -1 : 1) }
          : p
      )
    );
    try {
      await toggleLike(post.id, post.liked_by_me);
    } catch {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, liked_by_me: post.liked_by_me, like_count: post.like_count }
            : p
        )
      );
      onToast('سجل دخولك أولاً للإعجاب بالمنشورات');
    }
  }

  function handleShare(post: FeedPost) {
    const url = `${window.location.origin}${window.location.pathname}#/store/${post.vendor_id}`;
    if (navigator.share) {
      navigator.share({ title: post.vendor.name, text: post.content ?? undefined, url }).catch(() => {});
    } else {
      navigator.clipboard
        .writeText(url)
        .then(() => onToast('تم نسخ رابط المنشور'))
        .catch(() => onToast('تعذر النسخ، انسخ الرابط من شريط العنوان'));
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pb-[154px] pt-5 md:pb-12">
      {/* quick filter strip */}
      <div className="no-scrollbar sticky top-[104px] z-30 -mx-4 flex gap-2 overflow-x-auto bg-cream-100/95 px-4 py-2 backdrop-blur">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-bold ring-1 transition ${
              filter === key
                ? 'bg-walnut-800 text-cream-100 ring-walnut-800'
                : 'bg-white text-walnut-800 ring-cream-300 hover:bg-cream-200/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
        </div>
      ) : error ? (
        <div className="card mt-4 p-8 text-center">
          <p className="font-bold text-walnut-900">{error}</p>
          <button onClick={load} className="btn-primary mt-4 px-6 py-2 text-sm">إعادة المحاولة</button>
        </div>
      ) : visible.length === 0 ? (
        <div className="card mt-4 p-10 text-center">
          <StoreIcon className="mx-auto h-10 w-10 text-walnut-300" />
          <p className="mt-3 font-extrabold text-walnut-900">لا توجد منشورات في هذا القسم بعد</p>
        </div>
      ) : (
        <div className="mt-3 space-y-4">
          {visible.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onLike={() => handleLike(post)}
              onShare={() => handleShare(post)}
              onToast={onToast}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PostCard({
  post,
  onLike,
  onShare,
  onToast,
}: {
  post: FeedPost;
  onLike: () => void;
  onShare: () => void;
  onToast: (msg: string) => void;
}) {
  const { user } = useAuth();
  const meta = categoryMeta(post.vendor.role);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<PostCommentItem[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  async function openComments() {
    setShowComments(true);
    setCommentsLoading(true);
    try {
      setComments(await fetchComments(post.id));
    } catch {
      onToast('تعذر تحميل التعليقات');
    } finally {
      setCommentsLoading(false);
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    if (!user) {
      onToast('سجل دخولك أولاً للتعليق');
      return;
    }
    setSending(true);
    try {
      const name = user.email?.split('@')[0] ?? 'مستخدم';
      await addComment(post.id, name, draft.trim());
      setComments((prev) => [
        ...prev,
        { id: `tmp-${Date.now()}`, post_id: post.id, author_name: name, content: draft.trim(), created_at: new Date().toISOString(), user_id: user.id },
      ]);
      setDraft('');
    } catch {
      onToast('تعذر إضافة التعليق، حاول مرة أخرى');
    } finally {
      setSending(false);
    }
  }

  function timeAgo(iso: string) {
    const diff = Date.now() - new Date(iso).getTime();
    const h = Math.floor(diff / 3600000);
    if (h < 1) return 'الآن';
    if (h < 24) return `منذ ${h} ساعة`;
    const d = Math.floor(h / 24);
    return `منذ ${d} ${d === 1 ? 'يوم' : 'أيام'}`;
  }

  return (
    <article className="card overflow-hidden">
      {/* header */}
      <div className="flex items-center gap-3 p-4 pb-3">
        <button onClick={() => navigate({ store: post.vendor_id })} className="shrink-0">
          {post.vendor.image_url ? (
            <img src={post.vendor.image_url} alt={post.vendor.name} className="h-11 w-11 rounded-full object-cover ring-2 ring-gold-400/40" />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-walnut-800 text-cream-100">
              <StoreIcon className="h-5 w-5" />
            </div>
          )}
        </button>
        <div className="min-w-0 flex-1">
          <button onClick={() => navigate({ store: post.vendor_id })} className="flex items-center gap-1 text-sm font-extrabold text-walnut-950 hover:underline">
            {post.vendor.name}
            {post.vendor.is_verified && <BadgeCheck className="h-4 w-4 shrink-0 text-gold-500" />}
          </button>
          <p className="text-xs text-slate-mid">{meta.shortLabel} · {timeAgo(post.created_at)}</p>
        </div>
        <button
          onClick={() => navigate({ store: post.vendor_id })}
          className="btn-outline shrink-0 px-3 py-1.5 text-xs"
        >
          الملف
        </button>
      </div>

      {post.content && (
        <p className="whitespace-pre-line px-4 pb-3 text-sm leading-relaxed text-walnut-950">{post.content}</p>
      )}

      {post.image_url && (
        <img src={post.image_url} alt="" loading="lazy" className="max-h-96 w-full bg-cream-200 object-cover" />
      )}

      {/* actions */}
      <div className="flex items-center gap-1 border-t border-cream-200 p-2 text-sm font-bold text-slate-mid">
        <button
          onClick={onLike}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition hover:bg-cream-200/60 ${
            post.liked_by_me ? 'text-red-500' : ''
          }`}
        >
          <Heart className={`h-5 w-5 ${post.liked_by_me ? 'fill-current' : ''}`} />
          {post.like_count}
        </button>
        <button
          onClick={() => (showComments ? setShowComments(false) : openComments())}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition hover:bg-cream-200/60"
        >
          <MessageCircle className="h-5 w-5" />
          {post.comment_count}
        </button>
        <button onClick={onShare} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 transition hover:bg-cream-200/60">
          <Share2 className="h-5 w-5" />
          مشاركة
        </button>
        <a
          href={`#/store/${post.vendor_id}`}
          onClick={(e) => { e.preventDefault(); navigate({ store: post.vendor_id }); }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-wagreen-600 transition hover:bg-wagreen-50"
        >
          <Phone className="h-5 w-5" />
          اطلب تسعير
        </a>
      </div>

      {/* comments */}
      {showComments && (
        <div className="border-t border-cream-200 bg-cream-100/60 p-4">
          {commentsLoading ? (
            <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-gold-500" /></div>
          ) : comments.length === 0 ? (
            <p className="py-2 text-center text-xs text-slate-mid">كن أول من يعلق</p>
          ) : (
            <div className="space-y-2.5">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-walnut-800 text-xs font-black text-gold-400">
                    {c.author_name.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1 rounded-2xl bg-white px-3.5 py-2 shadow-sm">
                    <p className="text-xs font-extrabold text-walnut-900">{c.author_name}</p>
                    <p className="text-sm leading-relaxed text-walnut-950">{c.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <form onSubmit={send} className="mt-3 flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="اكتب تعليقاً..."
              className="field flex-1 py-2 text-sm"
            />
            <button type="submit" disabled={sending || !draft.trim()} className="btn-primary px-3.5 py-2">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
