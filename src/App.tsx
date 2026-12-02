import brandDesktop from './visual/lockup-horizontal-cn.svg'
import brandMobile from './visual/lockup-horizontal.svg'

import overviewIcon from './visual/nav-overview.svg'
import industryIcon from './visual/nav-industry.svg'
import watchIcon from './visual/nav-watchlist.svg'
import newsIcon from './visual/nav-news.svg'
import notesIcon from './visual/nav-notes.svg'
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
  WatchPage,
} from './components/ResearchPages'
import { briefPath, briefs, findBrief } from './data/briefs'
import { findFormalSeat, formalIndustryList, formalSeats } from './research/formalList'
import { hashHref } from './data/pulse'
import type { Brief } from './types'

const DISCLAIMER = '本晨报仅作公开市场数据整理与研究方法演示，不构成任何证券投资建议'

const NAV = [
  ['市场总览', '市场总览', overviewIcon],
  ['行业研究', '行业研究', industryIcon],
  ['观察名单', '观察名单', watchIcon],
  ['新闻与事件', '新闻与事件', newsIcon],
  ['研究记录', '研究记录', notesIcon],
] as const

function readRoute(): string {
  const hash = location.hash.slice(1)
  return hash ? decodeURIComponent(hash) : '市场总览'
}

function resolve(route: string): { page: string; extra: string; brief?: Brief } {
  if (route === '晨报总览' || route === '市场总览') return { page: '市场总览', extra: '' }
  if (route === '全球新闻' || route === '新闻与事件') return { page: '新闻与事件', extra: '' }
  if (route === '历史简报' || route === '研究记录') return { page: '研究记录', extra: '' }
  if (route === '行业研究') return { page: '行业研究', extra: formalIndustryList()[0]?.id ?? 'tech' }
  if (route.startsWith('行业/')) return { page: '行业研究', extra: route.slice(3) }
  if (route === '股票观察名单' || route === '个股研究' || route === '观察名单') return { page: '观察名单', extra: '' }
  if (route.startsWith('股票/')) return { page: '观察名单', extra: route.slice(3) }
  if (route === '市场行情') return { page: '市场行情', extra: '' }
  if (route.includes('样本 ')) return { page: '演示个股', extra: route }
  const brief = findBrief(route)
  if (brief) return { page: '晨报', extra: route, brief }
  return { page: '市场总览', extra: '' }
}

export function App() {
  const [route, setRoute] = useState(readRoute)
  const [search, setSearch] = useState('')

  const [entered, setEntered] = useState(() => sessionStorage.getItem('stockresearch-browse') === '1')
  const [arriving, setArriving] = useState(false)
  const enter = () => setArriving(true)
  useEffect(() => {
    if (!arriving) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => {
    sessionStorage.setItem('stockresearch-browse', '1')
    setEntered(true)
    }, reduced ? 0 : 850)
    return () => window.clearTimeout(timer)
  }, [arriving])

  useEffect(() => {
    const onHash = (event: HashChangeEvent) => {
      setRoute(readRoute())
      const oldRoute = decodeURIComponent(new URL(event.oldURL).hash.slice(1))
      if (resolve(oldRoute).page !== '观察名单' || resolve(readRoute()).page !== '观察名单') window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const view = resolve(route)
  const brief = view.brief
  const symbols = formalSeats().filter((seat) => seat.name)
  const siteUpdated = briefs[0]?.date ?? '暂无数据'
  const briefDates = [...new Set(briefs.map((item) => item.date))]
  const currentNav = view.page === '演示个股' ? '行业研究' : view.page

  useEffect(() => {
    const header = document.querySelector('header')
    if (!header) return
    const sync = () => document.documentElement.style.setProperty('--header-h', `${header.getBoundingClientRect().height}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(header)
    return () => observer.disconnect()
  }, [entered])

  if (!entered) {
    return (
      <main className="welcome panel">
        <img src={brandDesktop} alt="StockResearch · 市场研究晨报" />
        <h1>欢迎蔡女士</h1>
        {arriving && <svg className="arrival-line" aria-hidden="true" viewBox="0 0 240 84"><path pathLength="1" d="M5 74 L39 56 L58 63 L92 37 L115 47 L147 25 L168 33 L205 13 L235 5" /></svg>}
        {!arriving && <>
        <p>StockResearch · 个人研究记录。这里不核验账号。</p>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            enter()
          }}
        >
          <button type="submit">进入</button>
        </form>
        <p>
          <button type="button" onClick={enter}>
            跳过，直接浏览
          </button>
        </p>
        </>}
      </main>
    )
  }

  return (
    <>
      <header>
        <form
          className="top-search"
          onSubmit={(event) => {
            event.preventDefault()
            const hit = findFormalSeat(search) ?? symbols.find((item) => Boolean(search.trim()) && item.name.includes(search.trim()))
            location.hash = encodeURIComponent(hit ? `股票/${hit.symbol ?? hit.name}` : '观察名单')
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
              <option key={item.key} value={item.symbol ?? item.name ?? ''}>
                {item.name}
              </option>
            ))}
          </datalist>
        </form>
        <div className="top-tools">
          <a className="brand" href={hashHref('市场总览')}>
            <picture><source media="(max-width: 900px)" srcSet={brandMobile} /><img src={brandDesktop} alt="StockResearch · 市场研究晨报" /></picture>
          </a>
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
          <div className="version-box">
            <small>更新日期</small>
            <strong>{siteUpdated}</strong>
          </div>
          <ToolsDrawer />
        </div>
      </header>
      <div className="app-shell">
        <nav id="site-navigation" className="side-nav" aria-label="页面">
          {NAV.map(([label, target, icon]) => (
            <a key={label} aria-current={currentNav === label ? "page" : undefined} className={currentNav === label ? 'active' : ''} href={hashHref(target)}>
              <img src={icon} alt="" />{label}
            </a>
          ))}
        </nav>
        <main>
        {view.page === '市场总览' && <Overview />}
        {view.page === '晨报' && brief && <BriefLayout report={brief} />}
        {view.page === '行业研究' && <IndustryPage name={view.extra} />}
        {view.page === '观察名单' && <WatchPage symbol={view.extra} />}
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
