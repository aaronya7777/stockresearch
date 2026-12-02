import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import { PULSE_NAMES, sampleSeries } from '../data/pulse'

export function PulseChart({ index, days }: { index: number; days: number }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const chart = echarts.init(el)
    const series = sampleSeries(index).slice(-days)
    chart.setOption({
      grid: { left: 58, right: 18, top: 20, bottom: 48 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: series.map((_, offset) => `样本 ${91 - days + offset}`),
        axisLabel: { color: '#72827d' },
        axisLine: { lineStyle: { color: '#d2ded8' } },
      },
      yAxis: {
        type: 'value',
        scale: true,
        splitNumber: 4,
        splitLine: { lineStyle: { color: '#e3ebe6', type: 'dashed' } },
      },
      dataZoom: [{ type: 'inside' }, { height: 12, bottom: 0, showDetail: false }],
      series: [
        {
          type: 'line',
          data: series,
          showSymbol: false,
          lineStyle: { color: '#087560', width: 2.5 },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#90c8b3' },
              { offset: 1, color: '#ffffff' },
            ]),
          },
        },
      ],
    })
    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(el)
    return () => {
      observer.disconnect()
      chart.dispose()
    }
  }, [index, days])

  return <div className="chart" ref={ref} aria-label={`${PULSE_NAMES[index]}示例走势图`} />
}
