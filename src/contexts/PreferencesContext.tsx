import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'
import type { ThemeName, WidgetKey, TaskCategory } from '../types'
import type { WidgetLayoutItem } from '../types'

const DEFAULT_THEME: ThemeName = 'sports'

const DEFAULT_VISIBILITY: Record<WidgetKey, boolean> = {
  board: true,
  stats: true,
  sports: true,
  upcoming: true,
  team: false,
}

const DEFAULT_LAYOUT: WidgetLayoutItem[] = [
  { i: 'board', x: 0, y: 0, w: 8, h: 14, minW: 4, minH: 8 },
  { i: 'stats', x: 8, y: 0, w: 4, h: 6, minW: 3, minH: 4 },
  { i: 'sports', x: 8, y: 6, w: 4, h: 6, minW: 3, minH: 4 },
  { i: 'upcoming', x: 8, y: 12, w: 4, h: 6, minW: 3, minH: 4 },
  { i: 'team', x: 8, y: 18, w: 4, h: 6, minW: 3, minH: 4 },
]

const DEFAULT_CATEGORY_FILTER: TaskCategory | 'all' = 'all'

const LOCAL_STORAGE_KEY = 'playboard.preferences.v1'

interface PreferencesState {
  theme: ThemeName
  widgetVisibility: Record<WidgetKey, boolean>
  widgetLayout: WidgetLayoutItem[]
  categoryFilter: TaskCategory | 'all'
}

interface PreferencesContextValue extends PreferencesState {
  loading: boolean
  setTheme: (theme: ThemeName) => void
  toggleWidget: (key: WidgetKey) => void
  setWidgetLayout: (layout: WidgetLayoutItem[]) => void
  setCategoryFilter: (filter: TaskCategory | 'all') => void
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined)

function readLocalCache(): PreferencesState | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PreferencesState
  } catch {
    return null
  }
}

function writeLocalCache(state: PreferencesState) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota / privacy-mode errors — Supabase remains source of truth
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { userId } = useAuth()
  const cached = readLocalCache()

  const [theme, setThemeState] = useState<ThemeName>(cached?.theme ?? DEFAULT_THEME)
  const [widgetVisibility, setWidgetVisibility] = useState<Record<WidgetKey, boolean>>(
    cached?.widgetVisibility ?? DEFAULT_VISIBILITY,
  )
  const [widgetLayout, setWidgetLayoutState] = useState<WidgetLayoutItem[]>(cached?.widgetLayout ?? DEFAULT_LAYOUT)
  const [categoryFilter, setCategoryFilterState] = useState<TaskCategory | 'all'>(
    cached?.categoryFilter ?? DEFAULT_CATEGORY_FILTER,
  )
  const [loading, setLoading] = useState(true)
  const hasLoadedFromServer = useRef(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Reflect theme on the document root immediately — this is what makes
  // "themes are data" true: no component re-render is required.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Load real preferences once we have a user.
  useEffect(() => {
    if (!userId) return
    const currentUserId = userId
    let cancelled = false

    async function load() {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', currentUserId)
        .maybeSingle()
      if (cancelled) return

      if (error) {
        // Fall back silently to local cache / defaults; not fatal.
        setLoading(false)
        hasLoadedFromServer.current = true
        return
      }

      if (data) {
        const next: PreferencesState = {
          theme: (data.theme as ThemeName) ?? DEFAULT_THEME,
          widgetVisibility: { ...DEFAULT_VISIBILITY, ...(data.widget_visibility as Record<WidgetKey, boolean>) },
          widgetLayout: data.widget_layout?.length ? data.widget_layout : DEFAULT_LAYOUT,
          categoryFilter: (data.category_filter as TaskCategory | 'all') ?? DEFAULT_CATEGORY_FILTER,
        }
        setThemeState(next.theme)
        setWidgetVisibility(next.widgetVisibility)
        setWidgetLayoutState(next.widgetLayout)
        setCategoryFilterState(next.categoryFilter)
        writeLocalCache(next)
      } else {
        // First visit for this identity: seed a row with current (default) state.
        await supabase.from('user_preferences').upsert({
          user_id: currentUserId,
          theme,
          widget_visibility: widgetVisibility,
          widget_layout: widgetLayout,
          category_filter: categoryFilter,
        })
      }

      hasLoadedFromServer.current = true
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // Debounced persistence: writes 500ms after the last change so rapid
  // layout drags/resizes don't hammer the DB.
  useEffect(() => {
    if (!userId || !hasLoadedFromServer.current) return
    const currentUserId = userId

    const next: PreferencesState = { theme, widgetVisibility, widgetLayout, categoryFilter }
    writeLocalCache(next)

    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      supabase.from('user_preferences').upsert({
        user_id: currentUserId,
        theme: next.theme,
        widget_visibility: next.widgetVisibility,
        widget_layout: next.widgetLayout,
        category_filter: next.categoryFilter,
      })
    }, 500)

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [userId, theme, widgetVisibility, widgetLayout, categoryFilter])

  const value = useMemo<PreferencesContextValue>(
    () => ({
      theme,
      widgetVisibility,
      widgetLayout,
      categoryFilter,
      loading,
      setTheme: setThemeState,
      toggleWidget: (key: WidgetKey) => {
        if (key === 'board') return // Board can never be hidden.
        setWidgetVisibility((prev) => ({ ...prev, [key]: !prev[key] }))
      },
      setWidgetLayout: setWidgetLayoutState,
      setCategoryFilter: setCategoryFilterState,
    }),
    [theme, widgetVisibility, widgetLayout, categoryFilter, loading],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext)
  if (!ctx) throw new Error('usePreferences must be used within PreferencesProvider')
  return ctx
}
