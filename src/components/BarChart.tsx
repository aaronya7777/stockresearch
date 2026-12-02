import { useEffect, useRef } from 'react'
import { init, Line, Rect, Text } from 'zrender'

export interface BarItem {
  name: string
  value: number
}

interface BarChartProps {
  items: BarItem[]
  mode: 'diverging' | 'magnitude'
  format: (value: number) => string
  ariaLabel: string
  emphasize?: string[]
}

const UP = '#C1392B'
const DOWN = '#1F6E49'
const INK = '#1A1C1F'
const AXIS = '#CDD0CB'
const FONT = '12px "IBM Plex Sans", "Noto Sans SC", sans-serif'

export function BarChart({ items, mode, format, ariaLabel, emphasize = [] }: BarChartProps) {
  const ref = useRef<HTMLDivElement>(null)
  const signature = JSON.stringify(items)
  const emphasisKey = emphasize.join('|')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const zr = init(el, { renderer: 'canvas', devicePixelRatio: window.devicePixelRatio || 2 })

    const draw = () => {
      const width = el.clientWidth
      const height = el.clientHeight
      if (width < 20 || height < 20) return
      zr.resize({ width, height })
      zr.clear()
      const emphasized = new Set(emphasize)
      const max = Math.max(...items.map((item) => Math.abs(item.value)), 0.01)
      const padY = 6
      const rowH = (height - padY * 2) / items.length

      if (mode === 'diverging') {
        const labelW = 84
        const valueW = 62
        const axisX = labelW + (width - labelW - valueW) * 0.46
        const reach = Math.max(12, Math.min(axisX - labelW - 10, width - valueW - axisX - 8))
        zr.add(new Line({ shape: { x1: axisX, y1: padY, x2: axisX, y2: height - padY }, style: { stroke: AXIS } }))
        items.forEach((item, index) => {
          const mid = padY + rowH * index + rowH / 2
          const barH = Math.min(emphasized.has(item.name) ? 16 : 12, rowH - 6)
          const len = (Math.abs(item.value) / max) * reach
          const positive = item.value >= 0
          zr.add(new Text({
            x: labelW - 8,
            y: mid,
            style: {
              text: item.name,
              fill: INK,
              font: FONT,
              fontWeight: emphasized.has(item.name) ? 'bold' : 'normal',
              align: 'right',
              verticalAlign: 'middle',
            },
          }))
          zr.add(new Rect({
            shape: { x: positive ? axisX : axisX - len, y: mid - barH / 2, width: Math.max(len, 1), height: barH, r: 2 },
            style: { fill: positive ? UP : DOWN },
          }))
          zr.add(new Text({
            x: positive ? axisX + len + 6 : axisX - len - 6,
            y: mid,
            style: {
              text: format(item.value),
              fill: positive ? UP : DOWN,
              font: FONT,
              fontWeight: emphasized.has(item.name) ? 'bold' : 'normal',
              align: positive ? 'left' : 'right',
              verticalAlign: 'middle',
            },
          }))
        })
        return
      }

      const labelW = 76
      const valueW = 64
      const reach = Math.max(12, width - labelW - valueW)
      items.forEach((item, index) => {
        const mid = padY + rowH * index + rowH / 2
        const barH = Math.min(14, rowH - 8)
        const len = (Math.abs(item.value) / max) * reach
        zr.add(new Text({
          x: 4,
          y: mid,
          style: { text: item.name, fill: INK, font: FONT, align: 'left', verticalAlign: 'middle' },
        }))
        zr.add(new Rect({
          shape: { x: labelW, y: mid - barH / 2, width: Math.max(len, 1), height: barH, r: 2 },
          style: { fill: "#1B3654" },
        }))
        zr.add(new Text({
          x: labelW + len + 6,
          y: mid,
          style: { text: format(item.value), fill: "#1B3654", font: FONT, align: 'left', verticalAlign: 'middle' },
        }))
      })
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(el)
    return () => {
      observer.disconnect()
      zr.dispose()
    }
  }, [signature, emphasisKey, mode, format, items, emphasize])

  return <div ref={ref} className="chart chart-compact" role="img" aria-label={ariaLabel} data-chart="zrender" />
}
