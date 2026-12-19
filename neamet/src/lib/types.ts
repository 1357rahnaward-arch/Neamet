export type Category = {
  id: string
  name_en: string
  name_fa: string
  slug: string
  sort_order: number
  created_at?: string
}

export type Product = {
  id: string
  name_en: string
  name_fa: string
  slug: string
  description_en: string
  description_fa: string
  price: number
  category_id: string | null
  category?: Category | null
  images: string[]
  sizes: string[]
  colors: string[]
  stock: number
  featured: boolean
  is_new: boolean
  published: boolean
  created_at?: string
}

export type SiteSettings = {
  id: string
  shop_name_en: string
  shop_name_fa: string
  tagline_en: string
  tagline_fa: string
  description_en: string
  description_fa: string
  whatsapp_number: string
  phone: string
  email: string
  address_en: string
  address_fa: string
  instagram: string
  currency: string
  hero_image: string
  logo_url: string
}

export type CartLikeSelection = {
  size: string
  color: string
}
