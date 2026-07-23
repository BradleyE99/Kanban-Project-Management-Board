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

export function WidgetGrid({
  layout,
  onLayoutChange,
  children,
}: {
  layout: WidgetLayoutItem[]
  onLayoutChange: (layout: WidgetLayoutItem[]) => void
  children: Record<string, ReactNode>
}) {
  const visibleLayout = layout.filter((item) => item.i in children)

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
        if (all.lg && all.lg.length) {
          onLayoutChange(
            all.lg.map((l) => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h, minW: l.minW, minH: l.minH })),
          )
        }
      }}
    >
      {visibleLayout.map((item) => (
        <div key={item.i}>{children[item.i]}</div>
      ))}
    </ResponsiveGridLayout>
  )
}
