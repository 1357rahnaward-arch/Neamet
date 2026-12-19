import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type Lang = 'en' | 'fa'

type Dict = Record<string, { en: string; fa: string }>

export const dict: Dict = {
  brand: { en: "Neamet", fa: "نعمت" },
  brandFull: { en: "Neamet Women's Boutique", fa: "بوتیک زنانه نعمت" },
  home: { en: 'Home', fa: 'خانه' },
  shop: { en: 'Shop', fa: 'فروشگاه' },
  about: { en: 'About', fa: 'درباره ما' },
  contact: { en: 'Contact', fa: 'تماس' },
  admin: { en: 'Admin', fa: 'مدیریت' },
  search: { en: 'Search', fa: 'جستجو' },
  searchProducts: { en: 'Search products...', fa: 'جستجوی محصولات...' },
  shopNow: { en: 'Shop Now', fa: 'خرید کنید' },
  exploreCollection: { en: 'Explore Collection', fa: 'مشاهده مجموعه' },
  newArrivals: { en: 'New Arrivals', fa: 'تازه رسیده‌ها' },
  featured: { en: 'Featured', fa: 'منتخب' },
  popularCategories: { en: 'Shop by Category', fa: 'خرید بر اساس دسته' },
  specialOffer: { en: 'Special Offer', fa: 'پیشنهاد ویژه' },
  specialOfferText: { en: 'Discover elegance in every detail. New pieces added weekly for the modern woman.', fa: 'ظرافت را در هر جزئیات کشف کنید. هر هفته لباس‌های جدید برای بانوی مدرن.' },
  viewAll: { en: 'View All', fa: 'مشاهده همه' },
  addToWhatsApp: { en: 'Order on WhatsApp', fa: 'سفارش از طریق واتساپ' },
  price: { en: 'Price', fa: 'قیمت' },
  size: { en: 'Size', fa: 'اندازه' },
  color: { en: 'Color', fa: 'رنگ' },
  description: { en: 'Description', fa: 'توضیحات' },
  inStock: { en: 'In stock', fa: 'موجود' },
  outOfStock: { en: 'Out of stock', fa: 'ناموجود' },
  selectSize: { en: 'Select a size', fa: 'اندازه را انتخاب کنید' },
  selectColor: { en: 'Select a color', fa: 'رنگ را انتخاب کنید' },
  all: { en: 'All', fa: 'همه' },
  filter: { en: 'Filter', fa: 'فیلتر' },
  sort: { en: 'Sort', fa: 'مرتب‌سازی' },
  newest: { en: 'Newest', fa: 'جدیدترین' },
  priceLow: { en: 'Price: Low to High', fa: 'قیمت: کم به زیاد' },
  priceHigh: { en: 'Price: High to Low', fa: 'قیمت: زیاد به کم' },
  minPrice: { en: 'Min price', fa: 'حداقل قیمت' },
  maxPrice: { en: 'Max price', fa: 'حداکثر قیمت' },
  noProducts: { en: 'No products found.', fa: 'محصولی یافت نشد.' },
  categories: { en: 'Categories', fa: 'دسته‌بندی‌ها' },
  footerTagline: { en: 'Elegant fashion for every woman.', fa: 'مد شیک برای هر بانوی.' },
  quickLinks: { en: 'Quick Links', fa: 'لینک‌های سریع' },
  followUs: { en: 'Follow Us', fa: 'ما را دنبال کنید' },
  rights: { en: 'All rights reserved.', fa: 'تمام حقوق محفوظ است.' },
  heroKicker: { en: 'New Collection', fa: 'مجموعه جدید' },
  heroTitle: { en: 'Elegance, made for you.', fa: 'ظرافت، ساخته شده برای شما.' },
  heroSub: { en: 'Discover timeless pieces crafted for the modern woman. Modest, beautiful, and effortlessly you.', fa: 'لباس‌های ماندگار برای بانوی مدرن را کشف کنید. باحیا، زیبا و کاملاً در سبک شما.' },
  curated: { en: 'Curated with care', fa: 'با دقت انتخاب شده' },
  quality: { en: 'Quality fabrics', fa: 'پارچه‌های باکیفیت' },
  modern: { en: 'Modern modesty', fa: 'حجاب مدرن' },
  featuredPick: { en: 'Featured Picks', fa: 'انتخاب‌های ویژه' },
  discover: { en: 'Discover', fa: 'کشف کنید' },
  pieces: { en: 'pieces', fa: 'محصول' },
  backToShop: { en: 'Back to shop', fa: 'بازگشت به فروشگاه' },
  youMayAlsoLike: { en: 'You may also like', fa: 'شاید این‌ها را هم دوست داشته باشید' },
  // admin
  adminPanel: { en: 'Admin Dashboard', fa: 'داشبورد مدیریت' },
  login: { en: 'Sign in', fa: 'ورود' },
  logout: { en: 'Sign out', fa: 'خروج' },
  email: { en: 'Email', fa: 'ایمیل' },
  password: { en: 'Password', fa: 'رمز عبور' },
  dashboard: { en: 'Dashboard', fa: 'داشبورد' },
  products: { en: 'Products', fa: 'محصولات' },
  orders: { en: 'Orders', fa: 'سفارشات' },
  settings: { en: 'Settings', fa: 'تنظیمات' },
  addProduct: { en: 'Add Product', fa: 'افزودن محصول' },
  editProduct: { en: 'Edit Product', fa: 'ویرایش محصول' },
  save: { en: 'Save', fa: 'ذخیره' },
  cancel: { en: 'Cancel', fa: 'لغو' },
  delete: { en: 'Delete', fa: 'حذف' },
  edit: { en: 'Edit', fa: 'ویرایش' },
  nameEn: { en: 'Name (English)', fa: 'نام (انگلیسی)' },
  nameFa: { en: 'Name (Dari)', fa: 'نام (دری)' },
  descEn: { en: 'Description (English)', fa: 'توضیحات (انگلیسی)' },
  descFa: { en: 'Description (Dari)', fa: 'توضیحات (دری)' },
  category: { en: 'Category', fa: 'دسته' },
  images: { en: 'Images', fa: 'تصاویر' },
  stock: { en: 'Stock', fa: 'موجودی' },
  published: { en: 'Published', fa: 'منتشر شده' },
  actions: { en: 'Actions', fa: 'عملیات' },
  totalProducts: { en: 'Total Products', fa: 'مجموع محصولات' },
  publishedProducts: { en: 'Published', fa: 'منتشر شده' },
  outOfStockCount: { en: 'Out of Stock', fa: 'ناموجود' },
  categoriesCount: { en: 'Categories', fa: 'دسته‌ها' },
  welcomeBack: { en: 'Welcome back', fa: 'خوش آمدید' },
  adminIntro: { en: 'Manage your boutique from here.', fa: 'بوتیک خود را از اینجا مدیریت کنید.' },
  shopSettings: { en: 'Shop Settings', fa: 'تنظیمات فروشگاه' },
  saveSettings: { en: 'Save Settings', fa: 'ذخیره تنظیمات' },
  whatsappNumber: { en: 'WhatsApp Number', fa: 'شماره واتساپ' },
  phone: { en: 'Phone', fa: 'تلفن' },
  addressEn: { en: 'Address (English)', fa: 'آدرس (انگلیسی)' },
  addressFa: { en: 'Address (Dari)', fa: 'آدرس (دری)' },
  taglineEn: { en: 'Tagline (English)', fa: 'شعار (انگلیسی)' },
  taglineFa: { en: 'Tagline (Dari)', fa: 'شعار (دری)' },
  instagram: { en: 'Instagram', fa: 'اینستاگرام' },
  currency: { en: 'Currency', fa: 'واحد پول' },
  uploadImages: { en: 'Upload images', fa: 'آپلود تصاویر' },
  sizes: { en: 'Sizes (comma separated)', fa: 'اندازه‌ها (با کاما جدا کنید)' },
  colors: { en: 'Colors (comma separated)', fa: 'رنگ‌ها (با کاما جدا کنید)' },
  confirmDelete: { en: 'Are you sure you want to delete this product?', fa: 'آیا مطمئن هستید که می‌خواهید این محصول را حذف کنید؟' },
  signInNote: { en: 'Sign in with your administrator account.', fa: 'با حساب مدیر خود وارد شوید.' },
  noAccountNote: { en: 'Admin accounts are created in Supabase for security.', fa: 'حساب‌های مدیر برای امنیت در سوپابیس ساخته می‌شوند.' },
  loginError: { en: 'Login failed. Please check your email and password.', fa: 'ورود ناموفق بود. لطفاً ایمیل و رمز عبور را بررسی کنید.' },
  saved: { en: 'Saved successfully.', fa: 'با موفقیت ذخیره شد.' },
  somethingWrong: { en: 'Something went wrong.', fa: 'مشکلی پیش آمد.' },
  loading: { en: 'Loading...', fa: 'در حال بارگذاری...' },
  manageProducts: { en: 'Manage Products', fa: 'مدیریت محصولات' },
  backToSite: { en: 'Back to site', fa: 'بازگشت به سایت' },
  productSaved: { en: 'Product saved.', fa: 'محصول ذخیره شد.' },
  productDeleted: { en: 'Product deleted.', fa: 'محصول حذف شد.' },
  selectCategory: { en: 'Select category', fa: 'انتخاب دسته' },
  imageUrls: { en: 'Image URLs (one per line)', fa: 'آدرس تصاویر (هر خط یکی)' },
  orUpload: { en: 'Or upload from device', fa: 'یا از دستگاه آپلود کنید' },
  slug: { en: 'Slug (URL name)', fa: 'نامک (نام آدرس)' },
  storeName: { en: 'Shop Name (English)', fa: 'نام فروشگاه (انگلیسی)' },
  storeNameFa: { en: 'Shop Name (Dari)', fa: 'نام فروشگاه (دری)' },
  heroImageUrl: { en: 'Hero Image URL', fa: 'آدرس تصویر اصلی' },
  aboutText: { en: 'We bring you a carefully curated selection of women\'s clothing that blends modesty, comfort, and modern elegance. Each piece is chosen to help you feel confident and beautiful.', fa: 'ما مجموعه‌ای از لباس‌های زنانه را با دقت انتخاب کرده‌ایم که حجاب، راحتی و ظرافت مدرن را در هم می‌آمیزد. هر قطعه برای این انتخاب شده تا شما احساس اعتماد به نفس و زیبایی کنید.' },
  contactIntro: { en: 'We would love to hear from you. Reach out for orders, questions, or styling advice.', fa: 'ما دوست داریم از شما بشنویم. برای سفارش، سوال یا مشاوره با ما در تماس شوید.' },
  messageOnWhatsApp: { en: 'Message us on WhatsApp', fa: 'در واتساپ پیام دهید' },
  viewDetails: { en: 'View details', fa: 'مشاهده جزئیات' },
  language: { en: 'Language', fa: 'زبان' },
  supabaseWarning: { en: 'Supabase is not configured yet. Connect it to enable the admin dashboard and live product management.', fa: 'سوپابیس هنوز تنظیم نشده است. برای فعال شدن داشبورد و مدیریت محصولات آن را وصل کنید.' },
  demoNote: { en: 'Showing sample products until Supabase is connected.', fa: 'تا زمان اتصال سوپابیس، محصولات نمونه نمایش داده می‌شوند.' },
}

type I18nCtx = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: keyof typeof dict) => string
  dir: 'ltr' | 'rtl'
}

const I18nContext = createContext<I18nCtx | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem('lang') as Lang) || 'en')

  const setLang = (l: Lang) => {
    setLangState(l)
    localStorage.setItem('lang', l)
  }

  const dir = lang === 'fa' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang === 'fa' ? 'fa' : 'en'
    document.documentElement.dir = dir
  }, [lang, dir])

  const value = useMemo<I18nCtx>(() => ({
    lang,
    setLang,
    dir,
    t: (key) => dict[key]?.[lang] ?? String(key),
  }), [lang, dir])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within LanguageProvider')
  return ctx
}

export function pickLang<T extends Record<string, any>>(lang: Lang, en: keyof T, fa: keyof T, obj: T): string {
  const v = lang === 'fa' ? obj[fa] : obj[en]
  return (typeof v === 'string' && v.trim()) ? v : String(obj[en] || '')
}
