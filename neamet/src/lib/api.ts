import { isSupabaseConfigured, supabase } from './supabase'
import { sampleProducts, sampleCategories } from './sampleData'
import type { Product } from './types'

export type ProductFilters = {
  categorySlug?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  sort?: 'newest' | 'price-asc' | 'price-desc'
  featuredOnly?: boolean
  newOnly?: boolean
  limit?: number
  includeUnpublished?: boolean
}

function enrichSample(products: Product[]): Product[] {
  return products.map(p => ({
    ...p,
    category: p.category || sampleCategories.find(c => c.id === p.category_id) || null,
  }))
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  if (!isSupabaseConfigured) {
    let items = enrichSample([...sampleProducts])
    if (!filters.includeUnpublished) items = items.filter(p => p.published)
    if (filters.categorySlug && filters.categorySlug !== 'all') {
      if (filters.categorySlug === 'new-arrivals') items = items.filter(p => p.is_new)
      else items = items.filter(p => p.category?.slug === filters.categorySlug)
    }
    if (filters.search) {
      const q = filters.search.toLowerCase()
      items = items.filter(p => (p.name_en + ' ' + p.name_fa + ' ' + p.description_en + ' ' + p.description_fa).toLowerCase().includes(q))
    }
    if (filters.minPrice != null) items = items.filter(p => p.price >= filters.minPrice!)
    if (filters.maxPrice != null) items = items.filter(p => p.price <= filters.maxPrice!)
    if (filters.featuredOnly) items = items.filter(p => p.featured)
    if (filters.newOnly) items = items.filter(p => p.is_new)
    if (filters.sort === 'price-asc') items.sort((a, b) => a.price - b.price)
    else if (filters.sort === 'price-desc') items.sort((a, b) => b.price - a.price)
    else items.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '') || b.id.localeCompare(a.id))
    if (filters.limit) items = items.slice(0, filters.limit)
    return items
  }

  let query = supabase.from('products').select('*, category:categories(*)')
  if (!filters.includeUnpublished) query = query.eq('published', true)
  if (filters.featuredOnly) query = query.eq('featured', true)
  if (filters.newOnly) query = query.eq('is_new', true)
  if (filters.search) {
    // simple ilike on name_en; for richer search add a DB text index
    query = query.ilike('name_en', `%${filters.search}%`)
  }
  if (filters.minPrice != null) query = query.gte('price', filters.minPrice)
  if (filters.maxPrice != null) query = query.lte('price', filters.maxPrice)

  if (filters.sort === 'price-asc') query = query.order('price', { ascending: true })
  else if (filters.sort === 'price-desc') query = query.order('price', { ascending: false })
  else query = query.order('created_at', { ascending: false })

  if (filters.limit) query = query.limit(filters.limit)

  const { data, error } = await query
  if (error) throw error
  let items = (data as Product[]) || []

  // handle category slug filter client-side when we joined category
  if (filters.categorySlug && filters.categorySlug !== 'all') {
    if (filters.categorySlug === 'new-arrivals') items = items.filter(p => p.is_new)
    else items = items.filter(p => p.category?.slug === filters.categorySlug)
  }
  return items
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    const found = sampleProducts.find(p => p.slug === slug) || null
    return found ? enrichSample([found])[0] : null
  }
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error
  return (data as Product) || null
}

export async function fetchProductById(id: string): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    const found = sampleProducts.find(p => p.id === id) || null
    return found ? enrichSample([found])[0] : null
  }
  const { data, error } = await supabase
    .from('products')
    .select('*, category:categories(*)')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return (data as Product) || null
}

export async function upsertProduct(product: Partial<Product> & { id?: string }): Promise<Product> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')
  const payload: any = { ...product }
  // remove joined/derived fields
  delete payload.category
  delete payload.created_at
  // don't send empty id
  if (!payload.id) delete payload.id
  const { data, error } = await supabase
    .from('products')
    .upsert(payload)
    .select('*, category:categories(*)')
    .single()
  if (error) throw error
  return data as Product
}

export async function deleteProduct(id: string): Promise<void> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) throw error
}

export type UploadProgress = {
  stage: 'optimizing' | 'uploading' | 'done' | 'error'
  percent: number
  message?: string
}

async function optimizeImage(file: File, maxDim = 1600, quality = 0.82): Promise<File> {
  // Only optimize raster images. Skip SVG/GIF to avoid breaking them.
  if (!file.type.startsWith('image/')) return file
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return file

  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Could not read image file'))
      el.src = objectUrl
    })

    const w = img.naturalWidth || img.width
    const h = img.naturalHeight || img.height
    if (!w || !h) return file

    const scale = Math.min(1, maxDim / Math.max(w, h))
    const targetW = Math.max(1, Math.round(w * scale))
    const targetH = Math.max(1, Math.round(h * scale))

    // If it's already small and not huge file size, keep as-is (but still allow jpeg conversion for big pngs)
    const isSmallEnough = scale === 1 && file.size < 900_000
    if (isSmallEnough && (file.type === 'image/jpeg' || file.type === 'image/webp')) {
      return file
    }

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, targetW, targetH)
    ctx.drawImage(img, 0, 0, targetW, targetH)

    // Prefer JPEG for photos for broad compatibility and smaller size.
    const outType = 'image/jpeg'
    const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, outType, quality))
    if (!blob) return file

    // If optimization somehow made it bigger, keep original.
    if (blob.size > file.size && scale === 1) return file

    const baseName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-').slice(0, 50) || 'photo'
    return new File([blob], `${baseName}.jpg`, { type: outType, lastModified: Date.now() })
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export async function uploadProductImage(
  file: File,
  onProgress?: (p: UploadProgress) => void
): Promise<string> {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')

  onProgress?.({ stage: 'optimizing', percent: 5, message: 'Optimizing photo...' })
  const optimized = await optimizeImage(file)

  const ext = (optimized.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`

  const { data: sessionData } = await supabase.auth.getSession()
  const token = sessionData.session?.access_token
  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

  // Use XHR for real upload progress when we have credentials; fallback to supabase.upload()
  if (supabaseUrl && anon && token) {
    onProgress?.({ stage: 'uploading', percent: 10, message: 'Uploading...' })
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open('POST', `${supabaseUrl}/storage/v1/object/product-images/${path}`)
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
      xhr.setRequestHeader('apikey', anon)
      xhr.setRequestHeader('x-upsert', 'false')
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          const pct = Math.round(10 + (evt.loaded / evt.total) * 85)
          onProgress?.({ stage: 'uploading', percent: Math.min(95, pct), message: 'Uploading...' })
        }
      }
      xhr.onerror = () => reject(new Error('Upload failed. Please check your internet connection.'))
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve()
        else {
          let msg = `Upload failed (${xhr.status})`
          try {
            const j = JSON.parse(xhr.responseText)
            msg = j?.message || j?.error || msg
          } catch { /* ignore */ }
          reject(new Error(msg))
        }
      }
      xhr.send(optimized)
    })
  } else {
    onProgress?.({ stage: 'uploading', percent: 20, message: 'Uploading...' })
    const { error } = await supabase.storage.from('product-images').upload(path, optimized, {
      cacheControl: '3600',
      upsert: false,
    })
    if (error) throw error
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(path)
  onProgress?.({ stage: 'done', percent: 100, message: 'Uploaded' })
  return data.publicUrl
}

export async function saveSettingsRow(settings: Partial<import('./types').SiteSettings> & { id?: string }) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured')
  // ensure single row by using a fixed id 'main'
  const payload = { ...settings, id: settings.id || 'main' }
  const { data, error } = await supabase.from('settings').upsert(payload).select().single()
  if (error) throw error
  return data
}
