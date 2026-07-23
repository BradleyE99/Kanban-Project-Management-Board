import { useEffect, useMemo } from 'react'
import { Responsive, WidthProvider, type Layout, type Layouts } from 'react-grid-layout'
import type { ReactNode } from 'react'
import type { WidgetLayoutItem } from '../../types'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

const ResponsiveGridLayout = WidthProvider(Responsive)

function toStackedLayout(layout: WidgetLayoutItem[]): Layout[] {
  let y = 0
  return layout.map((item) => {
    const stacked = { ...item, x: 0, y, w: 1 }
    y += item.h
    return stacked
  })
}

/**
 * Fill in a layout entry for any visible widget that doesn't have one yet
 * (first time it's ever shown, or its entry was lost before this fix
 * existed) — stacked below everything else, at a sane default size.
 */
function withFallbackEntries(layout: WidgetLayoutItem[], visibleKeys: string[]): WidgetLayoutItem[] {
  const known = new Set(layout.map((item) => item.i))
  const missing = visibleKeys.filter((key) => !known.has(key))
  if (missing.length === 0) return layout

  let y = layout.reduce((max, item) => Math.max(max, item.y + item.h), 0)
  const extras = missing.map((key) => {
    const entry: WidgetLayoutItem = { i: key, x: 0, y, w: 4, h: 6, minW: 3, minH: 4 }
    y += 6
    return entry
  })
  return [...layout, ...extras]
}

export function WidgetGrid({
  layout,
  onLayoutChange,
  children,
}: {
  layout: WidgetLayoutItem[]
  onLayoutChange: (layout: WidgetLayoutItem[]) => void
  children: Record<string, ReactNode>
}) {
  const visibleKeys = Object.keys(children)

  // The FULL layout, including entries for currently-hidden widgets — those
  // must never be dropped just because the widget isn't rendered right now,
  // or toggling it back on later has nowhere to place it.
  const fullLayout = useMemo(
    () => withFallbackEntries(layout, visibleKeys),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layout, visibleKeys.join(',')],
  )

  // Persist newly-synthesized entries immediately rather than waiting on
  // react-grid-layout to spontaneously fire its own onLayoutChange.
  useEffect(() => {
    if (fullLayout !== layout) onLayoutChange(fullLayout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullLayout])

  const visibleLayout = fullLayout.filter((item) => item.i in children)

  const layouts: Layouts = {
    lg: visibleLayout,
    sm: toStackedLayout(visibleLayout),
  }

  return (
    <ResponsiveGridLayout
      className="layout"
      layouts={layouts}
      breakpoints={{ lg: 900, sm: 0 }}
      cols={{ lg: 12, sm: 1 }}
      rowHeight={26}
      margin={[14, 14]}
      draggableHandle=".widget-drag-handle"
      onLayoutChange={(_current, all) => {
        if (!all.lg || !all.lg.length) return

        // Merge visible items' new positions into the FULL saved layout —
        // hidden widgets' entries pass through untouched instead of being
        // dropped, which is what let toggling a widget back on silently
        // fail to render it (no saved position left to place it at).
        const updated = new Map(all.lg.map((l) => [l.i, l]))
        const merged = fullLayout.map((item) => {
          const next = updated.get(item.i)
          return next
            ? { i: item.i, x: next.x, y: next.y, w: next.w, h: next.h, minW: item.minW, minH: item.minH }
            : item
        })
        onLayoutChange(merged)
      }}
    >
      {visibleLayout.map((item) => (
        <div key={item.i}>{children[item.i]}</div>
      ))}
    </ResponsiveGridLayout>
  )
}
