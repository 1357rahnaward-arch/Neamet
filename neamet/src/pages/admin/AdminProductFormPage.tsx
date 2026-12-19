import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Upload, X, Plus, Star, ImagePlus, RefreshCw, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import { useI18n } from '../../lib/i18n'
import { useSettings } from '../../lib/settings'
import { fetchProductById, upsertProduct, uploadProductImage } from '../../lib/api'
import { slugify } from '../../lib/utils'
import { isSupabaseConfigured } from '../../lib/supabase'
import type { Product } from '../../lib/types'

const empty: Partial<Product> = {
  name_en: '',
  name_fa: '',
  slug: '',
  description_en: '',
  description_fa: '',
  price: 0,
  category_id: null,
  images: [],
  sizes: [],
  colors: [],
  stock: 0,
  featured: false,
  is_new: true,
  published: true,
}

type UploadItem = {
  id: string
  name: string
  preview: string
  progress: number
  status: 'optimizing' | 'uploading' | 'done' | 'error'
  message?: string
}

export function AdminProductFormPage() {
  const { id } = useParams()
  const isNew = !id || id === 'new'
  const { t, lang, dir } = useI18n()
  const { categories, refresh } = useSettings()
  const nav = useNavigate()
  const [form, setForm] = useState<Partial<Product>>(empty)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [sizeInput, setSizeInput] = useState('')
  const [colorInput, setColorInput] = useState('')
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [uploads, setUploads] = useState<UploadItem[]>([])
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null)

  const addInputRef = useRef<HTMLInputElement | null>(null)
  const replaceInputRef = useRef<HTMLInputElement | null>(null)
  const Arrow = dir === 'rtl' ? ArrowRight : ArrowLeft

  useEffect(() => {
    if (isNew) return
    let alive = true
    fetchProductById(id!)
      .then((p) => {
        if (!alive) return
        if (p) {
          setForm({ ...p, images: p.images || [] })
          setSizeInput((p.sizes || []).join(', '))
          setColorInput((p.colors || []).join(', '))
        } else {
          setErr(lang === 'fa' ? 'محصول پیدا نشد.' : 'Product not found.')
        }
      })
      .catch((e) => setErr(e.message || t('somethingWrong')))
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [id, isNew, lang, t])

  const set = <K extends keyof Product>(key: K, value: Product[K]) => setForm((f) => ({ ...f, [key]: value }))

  const onNameEn = (v: string) => {
    set('name_en', v)
    if (isNew || !form.slug) set('slug', slugify(v))
  }

  const images = form.images || []

  const setImages = (next: string[]) => setForm((f) => ({ ...f, images: next }))

  const moveImage = (from: number, to: number) => {
    setForm((f) => {
      const arr = [...(f.images || [])]
      if (from < 0 || from >= arr.length || to < 0 || to >= arr.length) return f
      const [item] = arr.splice(from, 1)
      arr.splice(to, 0, item)
      return { ...f, images: arr }
    })
  }

  const removeImage = (idx: number) => {
    setForm((f) => ({ ...f, images: (f.images || []).filter((_, i) => i !== idx) }))
  }

  const makeMain = (idx: number) => {
    if (idx <= 0) return
    setForm((f) => {
      const arr = [...(f.images || [])]
      if (idx >= arr.length) return f
      const [item] = arr.splice(idx, 1)
      arr.unshift(item)
      return { ...f, images: arr }
    })
  }

  const addImageUrl = () => {
    const url = imageUrlInput.trim()
    if (!url) return
    setImages([...images, url])
    setImageUrlInput('')
  }

  const uploadFiles = async (files: FileList | null, mode: 'add' | 'replace', targetIndex?: number) => {
    if (!files || files.length === 0) return
    if (!isSupabaseConfigured) {
      setErr(lang === 'fa' ? 'برای آپلود عکس، ابتدا سوپابیس را تنظیم کنید.' : 'To upload photos, please configure Supabase first.')
      return
    }
    setErr('')
    const list = Array.from(files)
    // basic validation
    for (const file of list) {
      if (!file.type.startsWith('image/')) {
        setErr(lang === 'fa' ? 'لطفاً فقط فایل عکس انتخاب کنید.' : 'Please select image files only.')
        return
      }
      if (file.size > 15 * 1024 * 1024) {
        setErr(lang === 'fa' ? 'حجم عکس خیلی زیاد است (حداکثر ۱۵ مگابایت).' : 'Photo is too large (max 15MB).')
        return
      }
    }

    // For replace mode, only use first file
    const toProcess = mode === 'replace' ? list.slice(0, 1) : list

    for (const file of toProcess) {
      const localId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
      const localPreview = URL.createObjectURL(file)
      const item: UploadItem = {
        id: localId,
        name: file.name,
        preview: localPreview,
        progress: 2,
        status: 'optimizing',
        message: lang === 'fa' ? 'آماده‌سازی عکس...' : 'Preparing photo...',
      }
      setUploads((prev) => [...prev, item])

      try {
        const url = await uploadProductImage(file, (p) => {
          setUploads((prev) => prev.map((u) => u.id === localId ? {
            ...u,
            progress: p.percent,
            status: p.stage === 'done' ? 'done' : p.stage === 'error' ? 'error' : p.stage,
            message: p.stage === 'optimizing'
              ? (lang === 'fa' ? 'بهینه‌سازی عکس...' : 'Optimizing photo...')
              : p.stage === 'uploading'
                ? (lang === 'fa' ? 'در حال آپلود...' : 'Uploading...')
                : (lang === 'fa' ? 'انجام شد' : 'Done'),
          } : u))
        })

        if (mode === 'replace' && typeof targetIndex === 'number') {
          setForm((f) => {
            const arr = [...(f.images || [])]
            if (targetIndex >= 0 && targetIndex < arr.length) arr[targetIndex] = url
            else arr.push(url)
            return { ...f, images: arr }
          })
        } else {
          setForm((f) => ({ ...f, images: [...(f.images || []), url] }))
        }

        setUploads((prev) => prev.map((u) => u.id === localId ? { ...u, progress: 100, status: 'done', message: lang === 'fa' ? 'آپلود شد' : 'Uploaded' } : u))
        // remove the upload chip after a short moment
        setTimeout(() => {
          setUploads((prev) => prev.filter((u) => u.id !== localId))
          URL.revokeObjectURL(localPreview)
        }, 1200)
      } catch (e: any) {
        console.error(e)
        setUploads((prev) => prev.map((u) => u.id === localId ? { ...u, status: 'error', message: e?.message || (lang === 'fa' ? 'آپلود ناموفق بود' : 'Upload failed') } : u))
      }
    }
  }

  const onPickAdd = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await uploadFiles(e.target.files, 'add')
    e.target.value = ''
  }

  const onPickReplace = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const idx = replaceIndex
    setReplaceIndex(null)
    if (idx == null) return
    await uploadFiles(e.target.files, 'replace', idx)
    e.target.value = ''
  }

  const triggerReplace = (idx: number) => {
    setReplaceIndex(idx)
    replaceInputRef.current?.click()
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isSupabaseConfigured) { setErr(lang === 'fa' ? 'ابتدا سوپابیس را تنظیم کنید.' : 'Configure Supabase first.'); return }
    if (uploads.some(u => u.status === 'uploading' || u.status === 'optimizing')) {
      setErr(lang === 'fa' ? 'لطفاً صبر کنید تا آپلود عکس‌ها تمام شود.' : 'Please wait for photo uploads to finish.')
      return
    }
    setSaving(true)
    setErr('')
    setMsg('')
    try {
      const payload: Partial<Product> = {
        ...form,
        name_en: (form.name_en || '').trim(),
        name_fa: (form.name_fa || '').trim(),
        slug: slugify(form.slug || form.name_en || ''),
        price: Number(form.price) || 0,
        stock: Number(form.stock) || 0,
        sizes: sizeInput.split(',').map(s => s.trim()).filter(Boolean),
        colors: colorInput.split(',').map(s => s.trim()).filter(Boolean),
        category_id: form.category_id || null,
        images: (form.images || []).filter(Boolean),
      }
      if (!payload.name_en) throw new Error(lang === 'fa' ? 'نام محصول (انگلیسی) لازم است.' : 'Product name (English) is required.')
      if (!payload.slug) throw new Error(lang === 'fa' ? 'نامک لازم است.' : 'Slug is required.')
      if (isNew) delete (payload as any).id
      await upsertProduct(payload)
      setMsg(t('productSaved'))
      await refresh()
      setTimeout(() => nav('/admin/products'), 700)
    } catch (e: any) {
      setErr(e.message || t('somethingWrong'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="p-10 text-center text-sm text-ink/50">{t('loading')}</div>

  const busyUploads = uploads.filter(u => u.status === 'uploading' || u.status === 'optimizing').length

  return (
    <div className="space-y-6">
      <div className="border border-ink/10 bg-white p-6">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-ink/55 hover:text-ink">
          <Arrow className="h-4 w-4" /> {t('manageProducts')}
        </Link>
        <h2 className="mt-4 font-serif text-3xl text-ink">{isNew ? t('addProduct') : t('editProduct')}</h2>
        <p className="mt-2 text-sm text-ink/60">
          {lang === 'fa'
            ? 'اطلاعات محصول و عکس‌ها را اینجا وارد کنید. نیازی به کدنویسی نیست.'
            : 'Fill in the product details and photos here. No coding needed.'}
        </p>
      </div>

      {err && (
        <div className="flex items-start gap-3 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>{err}</span>
        </div>
      )}
      {msg && (
        <div className="flex items-start gap-3 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="border border-ink/10 bg-white p-6 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label-field">{t('nameEn')}</label>
                <input className="input-field" value={form.name_en || ''} onChange={(e) => onNameEn(e.target.value)} required />
              </div>
              <div>
                <label className="label-field">{t('nameFa')}</label>
                <input className="input-field" dir="rtl" value={form.name_fa || ''} onChange={(e) => set('name_fa', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label-field">{t('slug')}</label>
              <input className="input-field" value={form.slug || ''} onChange={(e) => set('slug', slugify(e.target.value))} required />
              <p className="mt-2 text-xs text-ink/45">{lang === 'fa' ? 'این نام در آدرس محصول استفاده می‌شود (خودکار ساخته می‌شود).' : 'Used in the product link (auto-created from the name).'}</p>
            </div>
            <div>
              <label className="label-field">{t('descEn')}</label>
              <textarea className="input-field min-h-[120px]" value={form.description_en || ''} onChange={(e) => set('description_en', e.target.value)} />
            </div>
            <div>
              <label className="label-field">{t('descFa')}</label>
              <textarea className="input-field min-h-[120px]" dir="rtl" value={form.description_fa || ''} onChange={(e) => set('description_fa', e.target.value)} />
            </div>
          </div>

          {/* PHOTO MANAGER */}
          <div className="border border-ink/10 bg-white p-6 space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-serif text-xl text-ink">{lang === 'fa' ? 'عکس‌های محصول' : 'Product Photos'}</h3>
                <p className="mt-1 text-sm text-ink/55">
                  {lang === 'fa'
                    ? 'عکس‌ها را از گوشی یا کامپیوتر اضافه کنید. می‌توانید چند عکس انتخاب کنید. اولین عکس، عکس اصلی است.'
                    : 'Add photos from your phone or computer. You can select multiple photos. The first photo is the main photo.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => addInputRef.current?.click()}
                className="btn-primary !px-5 !py-3 self-start"
              >
                <ImagePlus className="h-4 w-4" />
                <span>{lang === 'fa' ? 'افزودن عکس' : 'Add Photos'}</span>
              </button>
            </div>

            <input
              ref={addInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onPickAdd}
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onPickReplace}
            />

            {!isSupabaseConfigured && (
              <div className="border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                {lang === 'fa'
                  ? 'برای آپلود و ذخیره عکس‌ها باید سوپابیس را تنظیم کنید. فعلاً می‌توانید آدرس عکس (URL) اضافه کنید.'
                  : 'Supabase must be configured to upload and save photos. For now, you can add photo URLs.'}
              </div>
            )}

            {/* Existing images */}
            {images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {images.map((img, i) => (
                  <div key={`${img}-${i}`} className="border border-ink/10 bg-sand/20">
                    <div className="relative aspect-[3/4] overflow-hidden bg-sand">
                      <img src={img} alt={`Product photo ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
                      {i === 0 && (
                        <span className="absolute left-2 top-2 bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                          {lang === 'fa' ? 'عکس اصلی' : 'Main photo'}
                        </span>
                      )}
                    </div>
                    <div className="space-y-2 p-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveImage(i, i - 1)}
                          disabled={i === 0}
                          className="inline-flex h-9 w-9 items-center justify-center border border-ink/15 text-ink/70 hover:text-ink disabled:opacity-30"
                          aria-label="Move left"
                          title={lang === 'fa' ? 'قبلی' : 'Move left'}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(i, i + 1)}
                          disabled={i === images.length - 1}
                          className="inline-flex h-9 w-9 items-center justify-center border border-ink/15 text-ink/70 hover:text-ink disabled:opacity-30"
                          aria-label="Move right"
                          title={lang === 'fa' ? 'بعدی' : 'Move right'}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <div className="flex-1" />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="inline-flex h-9 w-9 items-center justify-center border border-red-200 text-red-500 hover:bg-red-50"
                          aria-label="Delete photo"
                          title={lang === 'fa' ? 'حذف' : 'Delete'}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex gap-1.5">
                        {i !== 0 && (
                          <button
                            type="button"
                            onClick={() => makeMain(i)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 border border-ink/15 px-2 py-2 text-[10px] font-medium uppercase tracking-[0.08em] text-ink/75 hover:border-ink hover:text-ink"
                          >
                            <Star className="h-3 w-3" />
                            <span>{lang === 'fa' ? 'عکس اصلی' : 'Main'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerReplace(i)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 border border-ink/15 px-2 py-2 text-[10px] font-medium uppercase tracking-[0.08em] text-ink/75 hover:border-ink hover:text-ink"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>{lang === 'fa' ? 'تعویض' : 'Replace'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-ink/20 bg-sand/20 px-6 py-10 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-rose">
                  <ImagePlus className="h-6 w-6" />
                </div>
                <p className="mt-4 font-medium text-ink">{lang === 'fa' ? 'هنوز عکسی اضافه نشده' : 'No photos added yet'}</p>
                <p className="mt-2 text-sm text-ink/55">
                  {lang === 'fa'
                    ? 'روی «افزودن عکس» بزنید و از گالری یا فایل‌های دستگاه عکس انتخاب کنید.'
                    : 'Tap “Add Photos” to choose photos from your gallery or files.'}
                </p>
                <button
                  type="button"
                  onClick={() => addInputRef.current?.click()}
                  className="btn-outline mt-5"
                >
                  <Upload className="h-4 w-4" /> {lang === 'fa' ? 'انتخاب عکس' : 'Choose Photos'}
                </button>
              </div>
            )}

            {/* Upload progress */}
            {uploads.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/60">
                  {lang === 'fa' ? 'وضعیت آپلود' : 'Upload progress'}
                </p>
                {uploads.map((u) => (
                  <div key={u.id} className="flex items-center gap-3 border border-ink/10 bg-sand/20 p-3">
                    <div className="h-14 w-12 flex-shrink-0 overflow-hidden bg-sand">
                      <img src={u.preview} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm text-ink/80">{u.name}</p>
                        <span className={`text-xs ${u.status === 'error' ? 'text-red-600' : u.status === 'done' ? 'text-emerald-700' : 'text-ink/55'}`}>
                          {u.message}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden bg-ink/10">
                        <div
                          className={`h-full transition-all ${u.status === 'error' ? 'bg-red-400' : u.status === 'done' ? 'bg-emerald-500' : 'bg-rose'}`}
                          style={{ width: `${u.progress}%` }}
                        />
                      </div>
                    </div>
                    {u.status === 'error' && (
                      <button
                        type="button"
                        onClick={() => setUploads((prev) => prev.filter(x => x.id !== u.id))}
                        className="p-2 text-ink/40 hover:text-ink"
                        aria-label="Dismiss"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Manual URL add (secondary) */}
            <div className="border-t border-ink/10 pt-5">
              <label className="label-field">{lang === 'fa' ? 'افزودن عکس با لینک (اختیاری)' : 'Add photo by URL (optional)'}</label>
              <div className="flex gap-2">
                <input className="input-field" value={imageUrlInput} onChange={(e) => setImageUrlInput(e.target.value)} placeholder="https://..." />
                <button type="button" onClick={addImageUrl} className="btn-outline !px-4" aria-label="Add URL">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-ink/45">
                {lang === 'fa'
                  ? 'اگر عکس شما در اینترنت است، لینک آن را اینجا بگذارید. برای عکس‌های گوشی/کامپیوتر از دکمه «افزودن عکس» استفاده کنید.'
                  : 'If your photo is already online, paste its link here. For phone/computer photos, use “Add Photos”.'}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border border-ink/10 bg-white p-6 space-y-5">
            <div>
              <label className="label-field">{t('price')} (AFN)</label>
              <input type="number" min={0} className="input-field" value={form.price ?? 0} onChange={(e) => set('price', Number(e.target.value))} required />
            </div>
            <div>
              <label className="label-field">{t('category')}</label>
              <select className="input-field" value={form.category_id || ''} onChange={(e) => set('category_id', e.target.value || null)}>
                <option value="">{t('selectCategory')}</option>
                {categories.filter(c => c.slug !== 'new-arrivals').map((c) => (
                  <option key={c.id} value={c.id}>{lang === 'fa' ? c.name_fa : c.name_en}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">{t('stock')}</label>
              <input type="number" min={0} className="input-field" value={form.stock ?? 0} onChange={(e) => set('stock', Number(e.target.value))} />
            </div>
            <div>
              <label className="label-field">{t('sizes')}</label>
              <input className="input-field" value={sizeInput} onChange={(e) => setSizeInput(e.target.value)} placeholder="S, M, L, XL" />
              <p className="mt-2 text-xs text-ink/45">{lang === 'fa' ? 'با کاما جدا کنید' : 'Separate with commas'}</p>
            </div>
            <div>
              <label className="label-field">{t('colors')}</label>
              <input className="input-field" value={colorInput} onChange={(e) => setColorInput(e.target.value)} placeholder="Black, Cream, Rose" />
              <p className="mt-2 text-xs text-ink/45">{lang === 'fa' ? 'با کاما جدا کنید' : 'Separate with commas'}</p>
            </div>
          </div>

          <div className="border border-ink/10 bg-white p-6 space-y-4">
            <label className="flex items-center gap-3 text-sm text-ink/80">
              <input type="checkbox" checked={!!form.published} onChange={(e) => set('published', e.target.checked)} className="h-4 w-4 accent-[#C9A29A]" />
              {t('published')}
            </label>
            <label className="flex items-center gap-3 text-sm text-ink/80">
              <input type="checkbox" checked={!!form.featured} onChange={(e) => set('featured', e.target.checked)} className="h-4 w-4 accent-[#C9A29A]" />
              {t('featured')}
            </label>
            <label className="flex items-center gap-3 text-sm text-ink/80">
              <input type="checkbox" checked={!!form.is_new} onChange={(e) => set('is_new', e.target.checked)} className="h-4 w-4 accent-[#C9A29A]" />
              {t('newArrivals')}
            </label>
          </div>

          <div className="border border-ink/10 bg-white p-6">
            <p className="text-xs uppercase tracking-[0.14em] text-ink/45">{lang === 'fa' ? 'خلاصه' : 'Summary'}</p>
            <div className="mt-4 space-y-2 text-sm text-ink/70">
              <div className="flex items-center justify-between"><span>{lang === 'fa' ? 'تعداد عکس‌ها' : 'Photos'}</span><span className="font-medium text-ink">{images.length}</span></div>
              <div className="flex items-center justify-between"><span>{lang === 'fa' ? 'وضعیت' : 'Status'}</span><span className="font-medium text-ink">{form.published ? (lang === 'fa' ? 'منتشر' : 'Published') : (lang === 'fa' ? 'پنهان' : 'Hidden')}</span></div>
            </div>
            {busyUploads > 0 && (
              <p className="mt-4 text-xs text-amber-700">{lang === 'fa' ? `در حال آپلود ${busyUploads} عکس...` : `Uploading ${busyUploads} photo(s)...`}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={saving || busyUploads > 0} className="btn-primary flex-1">{saving ? t('loading') : t('save')}</button>
            <Link to="/admin/products" className="btn-outline flex-1">{t('cancel')}</Link>
          </div>
        </div>
      </form>
    </div>
  )
}
