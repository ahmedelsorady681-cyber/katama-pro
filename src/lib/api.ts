import { supabase } from './supabase';
import type { CustomOrder, Product, Vendor, VendorRole, FeedPost, PostCommentItem, StoreReview, VendorPost, VipRequest, VipOffer } from './types';

export async function fetchVendors(opts: {
  role?: VendorRole;
  subcategory?: string;
  featured?: boolean;
  search?: string;
}) {
  let q = supabase
    .from('vendors')
    .select('*')
    .eq('status', 'approved')
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });
  if (opts.role) q = q.eq('role', opts.role);
  if (opts.subcategory) q = q.eq('subcategory', opts.subcategory);
  if (opts.featured) q = q.eq('is_featured', true);
  if (opts.search) q = q.or(`name.ilike.%${opts.search}%,address.ilike.%${opts.search}%,bio.ilike.%${opts.search}%`);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Vendor[];
}

export async function fetchVendor(id: string) {
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return (data ?? null) as Vendor | null;
}

export async function fetchProductsByVendor(vendorId: string) {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function fetchLatestProducts(limit = 8) {
  const { data, error } = await supabase
    .from('products')
    .select('*, vendor:vendors!inner(id, name, role, status)')
    .eq('vendors.status', 'approved')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((row: any) => ({ ...row, vendor: row.vendor })) as (Product & {
    vendor: Pick<Vendor, 'id' | 'name' | 'role' | 'status'>;
  })[];
}

export async function fetchSearchProducts(term: string) {
  const { data, error } = await supabase
    .from('products')
    .select('*, vendor:vendors!inner(id, name, role, status)')
    .eq('vendors.status', 'approved')
    .ilike('title', `%${term}%`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as (Product & {
    vendor: Pick<Vendor, 'id' | 'name' | 'role' | 'status'>;
  })[];
}

export async function uploadImage(file: File, folder: string): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage
    .from('marketplace-images')
    .upload(path, file, { contentType: file.type });
  if (error) throw error;
  const { data } = supabase.storage.from('marketplace-images').getPublicUrl(path);
  return data.publicUrl;
}

export async function submitCustomOrder(input: {
  customer_name: string;
  customer_phone: string;
  image_url: string | null;
  dimensions: string | null;
  notes: string | null;
}) {
  const { error } = await supabase.from('custom_orders').insert(input);
  if (error) throw error;
}

export async function fetchCustomOrders() {
  const { data, error } = await supabase
    .from('custom_orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as CustomOrder[];
}

// ---------- social feed ----------

export async function fetchFeed(role?: VendorRole): Promise<FeedPost[]> {
  const { data, error } = await supabase
    .from('posts')
    .select(
      `id, vendor_id, content, image_url, created_at,
       vendor:vendors!inner(id, name, role, image_url, is_verified, status),
       post_likes(count),
       post_comments(count)`
    )
    .eq('vendors.status', 'approved')
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;

  let likedSet = new Set<string>();
  const { data: sessionData } = await supabase.auth.getSession();
  if (sessionData.session) {
    const { data: mine } = await supabase
      .from('post_likes')
      .select('post_id');
    likedSet = new Set((mine ?? []).map((l: any) => l.post_id));
  }

  return (data ?? [])
    .map((row: any) => ({
      id: row.id,
      vendor_id: row.vendor_id,
      content: row.content,
      image_url: row.image_url,
      created_at: row.created_at,
      vendor: row.vendor,
      like_count: row.post_likes?.[0]?.count ?? 0,
      comment_count: row.post_comments?.[0]?.count ?? 0,
      liked_by_me: likedSet.has(row.id),
    }))
    .filter((p) => !role || p.vendor.role === role) as FeedPost[];
}

export async function fetchVendorPosts(vendorId: string): Promise<VendorPost[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('id, content, image_url, created_at')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as VendorPost[];
}

export async function createPost(input: { vendor_id: string; content: string; image_url: string | null }) {
  const { error } = await supabase.from('posts').insert(input);
  if (error) throw error;
}

export async function deletePost(id: string) {
  const { error } = await supabase.from('posts').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleLike(postId: string, liked: boolean) {
  if (liked) {
    const { error } = await supabase.from('post_likes').delete().eq('post_id', postId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('post_likes').insert({ post_id: postId });
    if (error) throw error;
  }
}

export async function fetchComments(postId: string): Promise<PostCommentItem[]> {
  const { data, error } = await supabase
    .from('post_comments')
    .select('id, post_id, author_name, content, created_at, user_id')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as PostCommentItem[];
}

export async function addComment(postId: string, authorName: string, content: string) {
  const { error } = await supabase
    .from('post_comments')
    .insert({ post_id: postId, author_name: authorName, content });
  if (error) throw error;
}

export async function fetchVendorReviews(vendorId: string): Promise<StoreReview[]> {
  const { data, error } = await supabase
    .from('store_reviews')
    .select('id, vendor_id, rating, comment, author_name, created_at, user_id')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as StoreReview[];
}

export async function addReview(vendorId: string, rating: number, comment: string, authorName: string) {
  const { error } = await supabase
    .from('store_reviews')
    .upsert(
      { vendor_id: vendorId, rating, comment: comment || null, author_name: authorName },
      { onConflict: 'vendor_id,user_id' }
    );
  if (error) throw error;
}

// ---------- VIP concierge ----------

export async function submitVipRequest(input: {
  project_type: string;
  country: string;
  city: string | null;
  name: string;
  phone: string;
  whatsapp: string | null;
  budget: string | null;
  description: string | null;
  image_url: string | null;
}) {
  const { error } = await supabase.from('vip_requests').insert(input);
  if (error) throw error;
}

export async function fetchMyVipRequests(): Promise<VipRequest[]> {
  const { data, error } = await supabase
    .from('vip_requests')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as VipRequest[];
}

export async function fetchOffersForRequests(requestIds: string[]): Promise<VipOffer[]> {
  if (requestIds.length === 0) return [];
  const { data, error } = await supabase
    .from('vip_offers')
    .select('*, vendor:vendors(id, name, role, image_url, is_verified, phone, whatsapp)')
    .in('request_id', requestIds)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as VipOffer[];
}

export async function fetchMatchedVipRequests(): Promise<VipRequest[]> {
  const { data, error } = await supabase
    .from('vip_requests')
    .select('*')
    .eq('status', 'open')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as VipRequest[];
}

export async function submitVipOffer(requestId: string, price: number | null, message: string) {
  const { error } = await supabase.from('vip_offers').insert({ request_id: requestId, price, message });
  if (error) throw error;
}

export async function fetchVendorOffers(vendorId: string): Promise<VipOffer[]> {
  const { data, error } = await supabase
    .from('vip_offers')
    .select('*, request:vip_requests(project_type, city, country, status)')
    .eq('vendor_id', vendorId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as VipOffer[];
}
