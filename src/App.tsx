import { useEffect, useMemo, useState } from 'react'
import { BriefView } from './components/BriefView'
import { PulseChart } from './components/PulseChart'
import { ToolsDrawer } from './components/ToolsDrawer'
import { briefPath, briefs, findBrief } from './data/briefs'
import { CLUES, INDUSTRIES, NAV, NEWS, PULSE_NAMES, hashHref, sampleSeries } from './data/pulse'

const DISCLAIMER = '本晨报仅作公开市场数据整理与研究方法演示，不构成任何证券投资建议'

function readRoute(): string {
  const hash = location.hash.slice(1)
  return hash ? decodeURIComponent(hash) : NAV[0]
}

export function App() {
  const [route, setRoute] = useState(readRoute)
  const [pulseIndex, setPulseIndex] = useState(0)
  const [days, setDays] = useState(30)
  const [industry, setIndustry] = useState(0)
  const [query, setQuery] = useState('')
  const [cardView, setCardView] = useState(false)
  const [descending, setDescending] = useState(false)
  const [years, setYears] = useState(3)

  useEffect(() => {
    const onHash = () => {
      setRoute(readRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const report = findBrief(route)
  const morning = route === NAV[0] || route === '2026-12-02' || Boolean(report && route === briefPath(report))
  const companies = useMemo(() => {
    const list = Array.from({ length: 10 }, (_, index) => `${INDUSTRIES[industry]}样本 ${String(index + 1).padStart(2, '0')}`).filter(
      (name) => name.includes(query),
    )
    if (descending) list.reverse()
    return list
  }, [industry, query, descending])

  const pulseNames = morning ? PULSE_NAMES.slice(0, 4) : PULSE_NAMES

  return (
    <>
      <header>
        <b>▥　StockResearch</b>
        <span>股票研究简报</span>
        <nav>
          {NAV.map((item) => {
            const active = item === route || (item === NAV[0] && morning && route !== '历史简报')
            return (
              <a key={item} className={active ? 'active' : ''} href={hashHref(item)}>
                {item}
              </a>
            )
          })}
        </nav>
        <select
          className="rev-select"
          aria-label="晨报日期与修订"
          value={report ? briefPath(report) : ''}
          onChange={(event) => {
            if (event.target.value) location.hash = encodeURIComponent(event.target.value)
          }}
        >
          <option value="" disabled>
            选择修订
          </option>
          {briefs.map((brief) => (
            <option key={brief.id} value={briefPath(brief)}>
              {brief.date} r{brief.revision}
            </option>
          ))}
        </select>
        <ToolsDrawer />
      </header>
      <main>
        <div className="hero">
          <small>STOCKRESEARCH　/　研究简报</small>
          <h1>{morning ? '市场研究晨报' : route}</h1>
          <p>{report ? `${report.date} · r${report.revision} · 盘前晨报` : '2026 年 12 月 02 日　·　北京时间　·　示例版'}</p>
        </div>
        {report && morning && (
          <div className="layout">
            <BriefView report={report} />
            <aside>
              <h2>晨报修订</h2>
              <div className="rev-switch">
                {briefs.map((brief) => (
                  <a key={brief.id} className={brief.id === report.id ? 'active' : ''} href={hashHref(briefPath(brief))}>
                    {brief.date} · r{brief.revision}
                  </a>
                ))}
              </div>
              <h2>今日研究线索</h2>
              {CLUES.map((clue) => (
                <p key={clue}>{clue}</p>
              ))}
              <a href={hashHref('行业研究')}>查看行业观察名单 ›</a>
            </aside>
          </div>
        )}
        {(route === '市场行情' || (morning && !report)) && (
          <section>
            <div className="sectionhead">
              <h2>市场脉搏</h2>
              <small>模拟收盘数据</small>
            </div>
            <div className="tiles">
              {pulseNames.map((name, index) => {
                const series = sampleSeries(index)
                const change = (series[89] / series[88] - 1) * 100
                return (
                  <button
                    key={name}
                    type="button"
                    className={`tile${pulseIndex === index ? ' selected' : ''}`}
                    onClick={() => setPulseIndex(index)}
                  >
                    {name}
                    <strong>{series[89].toLocaleString()}</strong>
                    <em className={change < 0 ? 'down' : ''}>
                      {change >= 0 ? '+' : ''}
                      {change.toFixed(2)}%
                    </em>
                  </button>
                )
              })}
            </div>
            <div className="panel">
              <div className="sectionhead">
                <h3>{PULSE_NAMES[pulseIndex]}走势</h3>
                <select aria-label="趋势区间" value={days} onChange={(event) => setDays(Number(event.target.value))}>
                  {[10, 30, 90].map((option) => (
                    <option key={option} value={option}>
                      最近 {option} 期
                    </option>
                  ))}
                </select>
              </div>
              <PulseChart index={pulseIndex} days={days} />
            </div>
          </section>
        )}
        {route === '全球新闻' && (
          <section>
            <h2>全球新闻观察</h2>
            {NEWS.map(([topic, title, body], index) => (
              <details key={title} open={index === 0}>
                <summary>
                  <small>{topic}</small>
                  {title}
                </summary>
                <p>{body}</p>
                <small>编辑示例 · 情景分析</small>
              </details>
            ))}
          </section>
        )}
        {route === '行业研究' && (
          <section>
            <div className="tools">
              <select aria-label="行业" value={industry} onChange={(event) => setIndustry(Number(event.target.value))}>
                {INDUSTRIES.map((name, index) => (
                  <option key={name} value={index}>
                    {name}
                  </option>
                ))}
              </select>
              <input
                aria-label="搜索公司"
                placeholder="搜索样本名称或编号"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button type="button" onClick={() => setDescending((value) => !value)}>
                编号{descending ? '降序' : '升序'}
              </button>
              <button type="button" onClick={() => setCardView((value) => !value)}>
                {cardView ? '表格视图' : '卡片视图'}
              </button>
            </div>
            <div className={cardView ? 'cards' : 'rows'}>
              {companies.map((name) => (
                <a key={name} href={hashHref(name)}>
                  <b>{name}</b>
                  <small>研究档案　·　评级待评</small>
                </a>
              ))}
            </div>
            {companies.length === 0 && <p>没有匹配的公司。</p>}
          </section>
        )}
        {route.includes('样本 ') && (
          <section className="panel">
            <h2>公司研究档案</h2>
            <p>虚构样本公司 · 财务与估值待核验 · 评级待评</p>
            <button type="button" onClick={() => setYears((value) => (value === 3 ? 5 : 3))}>
              查看最近 {years === 3 ? 5 : 3} 年
            </button>
            <table>
              <thead>
                <tr>
                  <th>报告期</th>
                  <th>营收</th>
                  <th>净利润</th>
                  <th>经营现金流</th>
                </tr>
              </thead>
              <tbody>
                {['最新季度', ...Array.from({ length: years }, (_, index) => String(2025 - index))].map((period) => (
                  <tr key={period}>
                    <td>{period}</td>
                    <td>待披露</td>
                    <td>待披露</td>
                    <td>待披露</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <a href={hashHref('行业研究')}>返回观察名单</a>
          </section>
        )}
        {route === '历史简报' && (
          <section>
            <h2>按日期查阅</h2>
            {briefs.map((brief) => (
              <a key={brief.id} className="archive" href={hashHref(briefPath(brief))}>
                {brief.date}　{brief.title} · 修订 {brief.revision}
              </a>
            ))}
            <a className="archive" href={hashHref('2026-12-02')}>
              2026.12.02　市场研究晨报　›
            </a>
          </section>
        )}
        <footer>
          <p>{DISCLAIMER}</p>
        </footer>
      </main>
    </>
  )
}
