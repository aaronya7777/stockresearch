import { useEffect, useState } from 'react'
import { ToolsDrawer } from './components/ToolsDrawer'
import {
  Archive,
  BriefLayout,
  DemoPulse,
  DemoStock,
  EventsPage,
  IndustryPage,
  Overview,
  StockPage,
  WatchPage,
} from './components/ResearchPages'
import { briefPath, briefs, findBrief } from './data/briefs'
import { ashareMentions, usMentions } from './research/catalog'
import { formalIndustries } from './research/store'
import { hashHref } from './data/pulse'
import type { Brief } from './types'

const DISCLAIMER = '本晨报仅作公开市场数据整理与研究方法演示，不构成任何证券投资建议'

const NAV = [
  ['市场总览', '市场总览'],
  ['行业研究', '行业研究'],
  ['股票观察名单', '股票观察名单'],
  ['个股研究', '个股研究'],
  ['新闻与事件', '新闻与事件'],
  ['研究记录', '研究记录'],
] as const

function readRoute(): string {
  const hash = location.hash.slice(1)
  return hash ? decodeURIComponent(hash) : '市场总览'
}

function resolve(route: string): { page: string; extra: string; brief?: Brief } {
  if (route === '晨报总览' || route === '市场总览') return { page: '市场总览', extra: '' }
  if (route === '全球新闻' || route === '新闻与事件') return { page: '新闻与事件', extra: '' }
  if (route === '历史简报' || route === '研究记录') return { page: '研究记录', extra: '' }
  if (route === '行业研究') return { page: '行业研究', extra: formalIndustries()[0]?.id ?? 'slot-1' }
  if (route.startsWith('行业/')) return { page: '行业研究', extra: route.slice(3) }
  if (route === '股票观察名单') return { page: '股票观察名单', extra: '' }
  if (route === '个股研究') return { page: '个股研究', extra: ashareMentions()[0]?.symbol ?? '' }
  if (route.startsWith('股票/')) return { page: '个股研究', extra: route.slice(3) }
  if (route === '市场行情') return { page: '市场行情', extra: '' }
  if (route.includes('样本 ')) return { page: '演示个股', extra: route }
  const brief = findBrief(route)
  if (brief) return { page: '晨报', extra: route, brief }
  return { page: '市场总览', extra: '' }
}

export function App() {
  const [route, setRoute] = useState(readRoute)
  const [search, setSearch] = useState('')

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const view = resolve(route)
  const brief = view.brief
  const symbols = [...ashareMentions(), ...usMentions()]
  const siteUpdated = briefs[0]?.date ?? '暂无数据'
  const briefDates = [...new Set(briefs.map((item) => item.date))]
  const currentNav = view.page === '晨报' ? '研究记录' : view.page === '演示个股' ? '行业研究' : view.page

  useEffect(() => {
    const header = document.querySelector('header')
    if (!header) return
    const sync = () => document.documentElement.style.setProperty('--header-h', `${header.getBoundingClientRect().height}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <header>
        <form
          className="top-search"
          onSubmit={(event) => {
            event.preventDefault()
            const text = search.trim().toLowerCase()
            const hit = symbols.find((item) => item.symbol.toLowerCase() === text || item.name.toLowerCase() === text || item.name.includes(search.trim()))
            location.hash = encodeURIComponent(hit ? `股票/${hit.symbol}` : '股票观察名单')
          }}
        >
          <input
            aria-label="搜索股票"
            list="symbol-list"
            placeholder="搜索名称或代码"
            enterKeyHint="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit">搜索</button>
          <datalist id="symbol-list">
            {symbols.map((item) => (
              <option key={item.symbol} value={item.symbol}>
                {item.name}
              </option>
            ))}
          </datalist>
        </form>
        <div className="top-tools">
          <label className="top-field">
            <span>晨报修订</span>
            <select
              aria-label="晨报修订"
              value={brief ? briefPath(brief) : ''}
              onChange={(event) => {
                if (event.target.value) location.hash = encodeURIComponent(event.target.value)
              }}
            >
              <option value="" disabled>
                选择修订
              </option>
              {briefs.map((item) => (
                <option key={item.id} value={briefPath(item)}>
                  {item.date} r{item.revision}
                </option>
              ))}
            </select>
          </label>
          <div className="version-box">
            <small>网站更新</small>
            <strong>{siteUpdated}</strong>
          </div>
          <label className="top-field">
            <span>历史简报</span>
            <select
              aria-label="历史简报"
              value={brief?.date ?? ''}
              onChange={(event) => {
                if (event.target.value) location.hash = encodeURIComponent(event.target.value)
              }}
            >
              <option value="" disabled>
                选择日期
              </option>
              {briefDates.map((date) => (
                <option key={date} value={date}>
                  {date}
                </option>
              ))}
            </select>
          </label>
          <ToolsDrawer />
        </div>
      </header>
      <div className="app-shell">
        <nav className="side-nav" aria-label="页面">
          <a className="brand" href={hashHref('市场总览')}>
            StockResearch
          </a>
          {NAV.map(([label, target]) => (
            <a key={label} className={currentNav === label ? 'active' : ''} href={hashHref(target)}>
              {label}
            </a>
          ))}
        </nav>
        <main>
        {view.page === '市场总览' && <Overview />}
        {view.page === '晨报' && brief && <BriefLayout report={brief} />}
        {view.page === '行业研究' && <IndustryPage name={view.extra} />}
        {view.page === '股票观察名单' && <WatchPage />}
        {view.page === '个股研究' && <StockPage symbol={view.extra} />}
        {view.page === '新闻与事件' && <EventsPage />}
        {view.page === '研究记录' && <Archive />}
        {view.page === '市场行情' && <DemoPulse />}
        {view.page === '演示个股' && <DemoStock name={view.extra} />}
        <footer>
          <p>{DISCLAIMER}</p>
        </footer>
        </main>
      </div>
    </>
  )
}
