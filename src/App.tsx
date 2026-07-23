import { useState } from 'react'
import { Menu } from 'lucide-react'
import { useAuth } from './contexts/AuthContext'
import { usePreferences } from './contexts/PreferencesContext'
import { Sidebar } from './components/sidebar/Sidebar'
import { Board } from './components/board/Board'
import { StatsWidget } from './components/widgets/StatsWidget'
import { SportsWidget } from './components/widgets/SportsWidget'
import { UpcomingWidget } from './components/widgets/UpcomingWidget'
import { TeamWidget } from './components/widgets/TeamWidget'
import { WidgetGrid } from './components/widgets/WidgetGrid'
import type { TaskCategory, WidgetKey } from './types'

function AppShell() {
  const { widgetVisibility, widgetLayout, setWidgetLayout } = usePreferences()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'all'>('all')
  const [search, setSearch] = useState('')

  const widgetContent: Partial<Record<WidgetKey, React.ReactNode>> = {
    board: (
      <div
        className="h-full rounded-[var(--radius-lg)] p-3"
        style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-sm)' }}
      >
        <Board categoryFilter={categoryFilter} search={search} />
      </div>
    ),
  }
  if (widgetVisibility.stats) widgetContent.stats = <StatsWidget />
  if (widgetVisibility.sports) widgetContent.sports = <SportsWidget />
  if (widgetVisibility.upcoming) widgetContent.upcoming = <UpcomingWidget />
  if (widgetVisibility.team) widgetContent.team = <TeamWidget />

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((v) => !v)}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        search={search}
        onSearchChange={setSearch}
      />

      <main className="themed-scroll flex-1 overflow-y-auto p-4">
        {sidebarCollapsed && (
          <button
            onClick={() => setSidebarCollapsed(false)}
            className="mb-3 flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium"
            style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
          >
            <Menu size={14} /> Menu
          </button>
        )}
        <WidgetGrid layout={widgetLayout} onLayoutChange={setWidgetLayout}>
          {widgetContent as Record<string, React.ReactNode>}
        </WidgetGrid>
      </main>
    </div>
  )
}

function LoadingScreen() {
  return (
    <div className="flex h-screen w-screen items-center justify-center" style={{ background: 'var(--color-bg)' }}>
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-10 w-10 animate-spin rounded-full border-4 border-t-transparent"
          style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
        />
        <p style={{ color: 'var(--color-text-muted)' }}>Setting up your board…</p>
      </div>
    </div>
  )
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="flex h-screen w-screen items-center justify-center p-6" style={{ background: 'var(--color-bg)' }}>
      <div
        className="max-w-sm rounded-[var(--radius-lg)] p-5 text-center"
        style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-md)' }}
      >
        <h2 className="mb-2 text-base font-semibold" style={{ color: 'var(--color-danger)' }}>
          Couldn't connect
        </h2>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {message}
        </p>
      </div>
    </div>
  )
}

function App() {
  const { loading, error, userId } = useAuth()

  if (loading) return <LoadingScreen />
  if (error || !userId) return <ErrorScreen message={error ?? 'Could not start a guest session.'} />

  return <AppShell />
}

export default App
