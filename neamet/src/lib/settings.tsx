import React, { createContext, useContext, useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from './supabase'
import { defaultSettings, sampleCategories } from './sampleData'
import type { Category, SiteSettings } from './types'

type SettingsCtx = {
  settings: SiteSettings
  categories: Category[]
  loading: boolean
  refresh: () => Promise<void>
  isLive: boolean
}

const Ctx = createContext<SettingsCtx | null>(null)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings)
  const [categories, setCategories] = useState<Category[]>(sampleCategories)
  const [loading, setLoading] = useState(true)
  const isLive = isSupabaseConfigured

  const refresh = async () => {
    if (!isSupabaseConfigured) {
      setSettings(defaultSettings)
      setCategories(sampleCategories)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const [sRes, cRes] = await Promise.all([
        supabase.from('settings').select('*').limit(1).maybeSingle(),
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      ])
      if (sRes.data) setSettings({ ...defaultSettings, ...sRes.data })
      if (cRes.data && cRes.data.length > 0) setCategories(cRes.data as Category[])
    } catch (e) {
      console.warn('Settings load failed, using defaults', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  return <Ctx.Provider value={{ settings, categories, loading, refresh, isLive }}>{children}</Ctx.Provider>
}

export function useSettings() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSettings must be used within SettingsProvider')
  return v
}
