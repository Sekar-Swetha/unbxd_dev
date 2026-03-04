export type SubmissionStatus =
  | 'pending'
  | 'under_review'
  | 'approved'
  | 'listed'
  | 'rejected'
  | 'sold'

export type Category =
  | 'skincare'
  | 'makeup'
  | 'haircare'
  | 'fragrance'
  | 'bodycare'

export type Condition =
  | 'sealed'
  | 'opened_unused'
  | 'lightly_used'

export interface Submission {
  id: number
  tracking_code: string
  // Seller info
  seller_name: string
  seller_email: string
  // Product info
  product_name: string
  brand: string
  category: Category
  condition: Condition
  description: string
  original_price: number
  expiry_date: string
  batch_code?: string
  image_url?: string
  // Admin-set fields
  status: SubmissionStatus
  buy_price?: number
  sell_price?: number
  safety_approved?: boolean
  safety_notes?: string
  trust_score?: number
  rejection_reason?: string
  // Timestamps
  created_at: string
  updated_at: string
}

export interface Product {
  id: number
  submission_id: number | null
  name: string
  brand: string
  category: Category
  description: string
  condition: Condition
  original_price: number
  sell_price: number
  trust_score: number
  image_url?: string
  expiry_date: string
  is_available: boolean
  is_auction: boolean
  auction_end_time?: string
  current_bid?: number
  created_at: string
}

export interface Order {
  id: number
  product_id: number
  buyer_name: string
  buyer_email: string
  amount: number
  status: 'confirmed' | 'shipped' | 'delivered'
  created_at: string
}

export interface AdminReviewPayload {
  safety_approved: boolean
  safety_notes?: string
  buy_price?: number
  sell_price?: number
  trust_score?: number
  rejection_reason?: string
}

export interface AdminStats {
  total_submissions: number
  pending_review: number
  currently_listed: number
  total_sold: number
  total_revenue: number
}
