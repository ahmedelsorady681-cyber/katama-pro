export type VendorRole = 'showroom' | 'workshop' | 'materials' | 'craftsman' | 'client';
export type VendorStatus = 'pending' | 'approved';

export interface Vendor {
  id: string;
  user_id: string | null;
  name: string;
  role: VendorRole;
  subcategory: string | null;
  phone: string;
  whatsapp: string;
  address: string;
  bio: string | null;
  image_url: string | null;
  status: VendorStatus;
  is_verified: boolean;
  is_featured: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  vendor_id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  price: number | null;
  price_on_contact: boolean;
  image_url: string;
  created_at: string;
}

export interface CustomOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  image_url: string | null;
  dimensions: string | null;
  notes: string | null;
  status: 'new' | 'contacted' | 'closed';
  created_at: string;
}

export interface VendorWithProducts extends Vendor {
  products: Product[];
}

export interface FeedPost {
  id: string;
  vendor_id: string;
  content: string | null;
  image_url: string | null;
  created_at: string;
  vendor: Pick<Vendor, 'id' | 'name' | 'role' | 'image_url' | 'is_verified'>;
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
}

export interface PostCommentItem {
  id: string;
  post_id: string;
  author_name: string;
  content: string;
  created_at: string;
  user_id: string | null;
}

export interface StoreReview {
  id: string;
  vendor_id: string;
  rating: number;
  comment: string | null;
  author_name: string;
  created_at: string;
  user_id: string | null;
}

export interface VendorPost {
  id: string;
  content: string | null;
  image_url: string | null;
  created_at: string;
}

export type VipProjectType = 'villa' | 'bedroom' | 'salon' | 'kitchen' | 'custom';
export type VipCountry = 'egypt' | 'gulf';

export interface VipRequest {
  id: string;
  user_id: string | null;
  project_type: VipProjectType;
  country: VipCountry;
  city: string | null;
  name: string;
  phone: string;
  whatsapp: string | null;
  budget: string | null;
  description: string | null;
  image_url: string | null;
  status: 'open' | 'closed';
  created_at: string;
}

export interface VipOffer {
  id: string;
  request_id: string;
  vendor_id: string;
  price: number | null;
  message: string;
  status: 'sent' | 'accepted' | 'declined';
  created_at: string;
  vendor?: Pick<Vendor, 'id' | 'name' | 'role' | 'image_url' | 'is_verified' | 'phone' | 'whatsapp'>;
}
