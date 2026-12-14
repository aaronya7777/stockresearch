import { researchGrade } from '../research/scoring'
import { StockCore, marketQuote } from './StockCore'
import type { Brief } from '../types'
import noDataArt from '../visual/no-data.svg'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BriefView } from './BriefView'
import { PulseChart } from './PulseChart'
import { briefPath, briefs } from '../data/briefs'
import edition from '../data/newsEdition'
import { PULSE_NAMES, hashHref } from '../data/pulse'
import {
  EVENTS,
  findMention,
  signed,
} from '../research/catalog'
import { findFormalSeat, formalIndustryList, formalSeats, type FormalSeat } from '../research/formalList'
import { eventsForMention, financialsFor, quoteFor, scoreFor, valuationFor } from '../research/store'


const latestBrief = briefs[0]


function Pct({ value }: { value: number | null }) {
  if (value == null) return <span className="muted">暂无数据</span>
  return <span className={value < 0 ? 'down' : 'up'}>{signed(value)}</span>
}

function Kind({ kind }: { kind: string }) {
  return <small className={`kind kind-${kind === '演示数据' ? 'demo' : 'real'}`}>{kind}</small>
}

export function Overview() {
  const [publishedAt, setPublishedAt] = useState<string | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    async function loadPublication() {
      const options = { signal: controller.signal }
      const asset = document.querySelector<HTMLScriptElement>('script[type="module"][src]')?.getAttribute('src')
      if (!asset) return
      const api = 'https://api.github.com/repos/aaronya7777/stockresearch'
      const response = await fetch(api + '/deployments?environment=github-pages&per_page=8', options)
      if (!response.ok) return
      const deployments: { id: number; sha: string; created_at: string }[] = await response.json()
      for (const deployment of deployments) {
        if (Date.parse(deployment.created_at) < Date.parse(__EDITION_UPDATED_AT__)) break
        const page = await fetch('https://raw.githubusercontent.com/aaronya7777/stockresearch/' + deployment.sha + '/index.html', options)
        if (!page.ok || !(await page.text()).includes('src="' + asset + '"')) continue
        const statusResponse = await fetch(api + '/deployments/' + deployment.id + '/statuses', options)
        if (!statusResponse.ok) return
        const statuses: { state: string; created_at: string }[] = await statusResponse.json()
        const success = statuses.find((status) => status.state === 'success')
        if (success) {
          setPublishedAt(success.created_at)
          return
        }
      }
    }
    void loadPublication().catch(() => {})
    return () => controller.abort()
  }, [])

  return (
    <>
      <section className="status-bar">
        <div>

          <h1>市场总览</h1>
          <p>研报日期 · {latestBrief.date}</p>
        </div>
        <dl>
          <div>
            <dt>交易日</dt>
            <dd>2026-12-11 收盘</dd>
          </div>
          <div>
            <dt>数据状态</dt>
            <dd>已核验市场数据</dd>
          </div>
          <div>
            <dt>本期内容更新（北京时间）</dt>
            <dd>{publishedAt ? <time dateTime={publishedAt}>{new Intl.DateTimeFormat('sv-SE', {
              timeZone: 'Asia/Shanghai', dateStyle: 'short', timeStyle: 'short',
            }).format(new Date(publishedAt))}</time> : '上线时间暂不可用'}</dd>
          </div>
        </dl>
        <p className="note">行情按所属交易日展示。个股成交额按15:00累计快照，换手率按成交股数除以流通A股计算。个股财务沿用已披露报告期，缺少当日可核验行情的字段显示暂无数据。</p>
      </section>

      <section>
        <h2>市场核心指标</h2>
        <div className="metric-grid">
          {(latestBrief.indices ?? []).map((item) => (
            <article key={item.name} className="metric">
              <small>{item.name}</small>
              <strong>{item.close ?? '暂无数据'}</strong>
              <Pct value={item.changePct} />
              <Kind kind="收盘数据" />
            </article>
          ))}

        </div>
      </section>

      <section className="prose">
        <h2>市场摘要</h2>
        <p>{latestBrief.marketOverview?.aShare}</p>
        <p>{latestBrief.marketOverview?.usStock}</p>
        <h3>接下来关注什么</h3>
        <p>12 月 11 日收市后，上证 50、上证 180、科创 50 等指数的样本调整已生效。复盘成分股成交量时，可以将调整生效日前后的交易单独比较。 <a href="https://www.sse.com.cn/market/sseindex/diclosure/c/c_20261127_10839235.shtml" target="_blank" rel="noopener noreferrer">上交所公告</a></p>
      </section>
      <section>
        <h2>今日要点</h2>
        <div className="event-list">
          {edition.items.slice(0, 4).map((point) => (
            <article key={point.title} className="event">
              <h3>
                {point.source ? (
                  <a href={point.url} target="_blank" rel="noopener noreferrer">
                    {point.title}
                  </a>
                ) : (
                  <a href={hashHref(briefPath(latestBrief))}>{point.title}</a>
                )}
              </h3>
              <p>{point.summary}</p>
              <p className="meta">{point.source ? point.source : '这篇没有单独网页，打开晨报'}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}

export function EventList({ items }: { items: typeof EVENTS }) {
  return (
    <div className="event-list">
      {items.map((event) => (
        <article key={event.id} className="event">
          <small>
            {event.importance} · {event.direction} · {event.publishedAt}
          </small>
          <h3>{event.title}</h3>
          <p>{event.summary}</p>
          <p className="meta">
            <Kind kind={event.role} /> {event.subjects.join('、')} · {event.sourceName}
            {event.sourceUrl && (
              <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer">
                来源
              </a>
            )}
            {event.review && <span> · 即时复核建议</span>}
          </p>
        </article>
      ))}
    </div>
  )
}

export { NewsEdition as EventsPage } from './NewsEdition'

export function IndustryPage({ name }: { name: string }) {
  const industries = formalIndustryList()
  const slot = industries.find((item) => item.id === name) ?? industries[0]
  const stocks = formalSeats().filter((seat) => seat.industryId === slot.id)
  const choose = (id: string) => {
    location.hash = encodeURIComponent(`行业/${id}`)
  }
  return (
    <section>
      <div className="tabs" role="tablist" aria-label="行业">
        {industries.map((item) => (
          <button key={item.id} type="button" className={item.id === slot.id ? 'selected' : ''} onClick={() => choose(item.id)}>
            {item.name}
          </button>
        ))}
      </div>
      <h1>{slot.name}</h1>
      <p className="note">这一行业 10 只。点名称打开该股。没有复核过的财务仍是暂无数据。</p>
      <div className="table-wrap">
        <table className="watch-table">
          <thead>
            <tr>
              <th>名称</th>
              <th>代码</th>
              <th>资料</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((seat) => (
              <tr key={seat.symbol} onClick={() => (location.hash = encodeURIComponent(`股票/${seat.symbol}`))}>
                <td>{seat.name}</td>
                <td className="num">{seat.symbol}</td>
                <td>{seat.facts.length > 0 ? `已复核 ${seat.facts.length} 项` : '财务暂无数据'}{seat.pdfUrl ? ' · 有三季报原文' : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {stocks
        .filter((seat) => seat.facts.length > 0 || seat.notes.length > 0 || seat.pdfUrl)
        .map((seat) => (
          <article key={seat.symbol}>
            <h2>
              {seat.name} <span className="num">{seat.symbol}</span>
            </h2>
            {seat.unit && <p>单位：{seat.unit}</p>}
            {seat.facts.length > 0 && (
              <div className="table-wrap">
                <table>
                  <tbody>
                    {seat.facts.map((fact) => (
                      <tr key={fact.label}>
                        <th>{fact.label}</th>
                        <td className="num">{fact.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {seat.notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
            {seat.pdfUrl && (
              <p>
                <a href={seat.pdfUrl} target="_blank" rel="noopener noreferrer">
                  三季报原文{seat.pdfDate ? `（${seat.pdfDate}）` : ''}
                </a>
              </p>
            )}
          </article>
        ))}
      {slot.id === 'tech' && (
        <article>
          <h2>晨报里的海外对照</h2>
          <p>不占这 10 个名额。AMD 上涨 8.40%，美光上涨 5.96%。这是晨报记录，不是正式财务。</p>
          <p>
            <a href="https://apnews.com/article/wall-street-stocks-dow-nasdaq-75aba9fb5759b3e8046092cf4f69f3f3" target="_blank" rel="noopener noreferrer">
              美联社
            </a>
          </p>
        </article>
      )}
      {slot.id === 'resources' && (
        <article>
          <h2>晨报里的板块记录</h2>
          <p>北方稀土 600111.SH 在 2026-12-01 涨停，净流入 6.79 亿元。这是收盘报道，不是三季报。</p>
          <p>
            <a href="https://www.cnfin.com/gs-lb/detail/20261201/4502789_1.html" target="_blank" rel="noopener noreferrer">
              新华财经
            </a>
          </p>
        </article>
      )}
    </section>
  )
}

export function WatchPage({ symbol }: { symbol: string }) {
  const industries = formalIndustryList()
  const [industryId, setIndustryId] = useState('all')
  const selected = findFormalSeat(symbol)
  const activeIndustry = industries.find((item) => item.id === industryId)
  const rows = formalSeats()
  const visibleIndustries = industries.filter((item) => industryId === 'all' || item.id === industryId)
  const dialog = useRef<HTMLDialogElement>(null)
  const openedFromList = useRef(false)
  const closeDetail = () => {
    if (openedFromList.current) {
      openedFromList.current = false
      history.back()
    } else {
      location.replace(hashHref('观察名单'))
    }
  }
  useLayoutEffect(() => {
    if (!symbol || !dialog.current) return
    const modal = dialog.current
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    modal.showModal()
    return () => {
      modal.close()
      root.style.overflow = previous
    }
  }, [symbol])
  return (
    <section className="watch-browser">
      <div className="watch-list">
        <div className="tabs" role="tablist" aria-label="观察名单行业">
          <button type="button" className={industryId === 'all' ? 'selected' : ''} onClick={() => setIndustryId('all')}>
            全部
          </button>
          {industries.map((item) => (
            <button key={item.id} type="button" className={industryId === item.id ? 'selected' : ''} onClick={() => setIndustryId(item.id)}>
              {item.name}
            </button>
          ))}
        </div>
        <h1>{activeIndustry?.name ?? '观察名单'}</h1>
        <section className="score-card" aria-label="评级标准">
          <h2>评级标准</h2>
          <p><strong>分档</strong>　六维各满分 10 分，总分 60 分。S 级 54–60 分，A 级 45–53 分，B 级 36–44 分，C 级 35 分及以下。</p>
          <div className="table-wrap">
            <table>
              <thead><tr><th scope="col">评分维度</th><th scope="col">当前依据</th></tr></thead>
              <tbody>
                <tr><th scope="row">财务健康</th><td>财报归母净利润为正、零、负，分别给 7、5、3 分。</td></tr>
                <tr><th scope="row">行业地位</th><td>同组 10 只股票的总市值排名，每两名一档，从高到低给 9、7、5、3、1 分。</td></tr>
                <tr><th scope="row">成长潜力</th><td>营业总收入同比增速，按 20%、5%、0%、−10% 为分界，从高到低给 9、7、5、3、1 分。</td></tr>
                <tr><th scope="row">估值合理性</th><td>正 PE TTM 以 10、20、35、60 倍为各档上限，从低到高给 9、7、5、3、1 分。零值或负值给 1 分。</td></tr>
                <tr><th scope="row">核心竞争优势</th><td>用财报加权净资产收益率（ROE）衡量盈利效率，以 20%、12%、6%、0% 分档。</td></tr>
                <tr><th scope="row">公司治理与风险</th><td>以近三个月前复权最大回撤衡量市场风险，按 8%、15%、25%、40% 分档。公司治理仍待专项核对。</td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section aria-label="行业最高分" className="watch-leaders">
          <h2>行业最高分</h2>
          <div className="watch-leader-grid">
            {visibleIndustries.map((industry) => {
              const leader = rows.filter((seat) => seat.industryId === industry.id)
                .flatMap((seat) => {
                  const total = scoreFor(seat.symbol).total
                  return total == null ? [] : [{ seat, total }]
                })
                .sort((a, b) => b.total - a.total || a.seat.order - b.seat.order)[0]
              if (!leader) return null
              return <a className="score-card watch-leader" key={industry.id}
                href={hashHref('股票/' + leader.seat.symbol)}
                onClick={() => { openedFromList.current = true }}>
                <small>{industry.name}</small>
                <strong>{leader.seat.name}</strong>
                <span>{leader.seat.symbol}</span>
                <b>{leader.total} / 60 分</b>
              </a>
            })}
          </div>
        </section>
        {visibleIndustries.map((item) => {
          const values = formalSeats().filter((seat) => seat.industryId === item.id).flatMap((seat) => {
            const pe = marketQuote(seat.symbol)?.pe
            return pe == null ? [] : [{ seat, pe }]
          }).sort((a, b) => a.pe - b.pe)
          if (!values.length) return null
          const low = values[0].pe
          const range = values[values.length - 1].pe - low || 1
          const points = values.map(({pe}, i) => [20 + i * 360 / Math.max(1, values.length - 1), 100 - 80 * (pe - low) / range])
          return <figure key={item.id} className="score-card pe-chart">
            <figcaption><strong>{item.name}</strong> · 市盈率 TTM（倍，从低到高）</figcaption>
            <svg viewBox="0 0 400 120" role="img" aria-label={item.name + '市盈率折线图'}>
              <polyline points={points.map((point) => point.join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" />
              {points.map(([x,y], i) => <g key={values[i].seat.symbol}><circle cx={x} cy={y} r="4" fill="currentColor" /><text x={x} y={y-8} textAnchor="middle" fill="currentColor" fontSize="10">{i + 1}</text></g>)}
            </svg>
            <ol>{values.map(({seat, pe}) => <li key={seat.symbol}>{seat.name} <strong>{pe.toFixed(2)}</strong></li>)}</ol>
          </figure>
        })}

<div className="table-wrap">
          <table className="watch-table">
            <thead>
              <tr>
                <th>名称</th>
                <th>代码</th>
                <th>行业</th>
              </tr>
            </thead>
            <tbody>
              {industries
                .filter((item) => industryId === 'all' || item.id === industryId)
                .flatMap((item) => {
                  const group = rows.filter((seat) => seat.industryId === item.id)
                  if (group.length === 0) return []
                  return [
                    industryId === 'all' ? (
                      <tr key={`${item.id}-label`} className="group">
                        <th colSpan={3}>{item.name}</th>
                      </tr>
                    ) : null,
                    ...group.map((seat) => (
                      <tr
                        key={seat.key}
                        className={selected?.key === seat.key ? 'selected' : ''}
                        onClick={() => {
                          openedFromList.current = true
                          location.hash = encodeURIComponent(`股票/${seat.symbol}`)
                        }}
                      >
                        <td>
                          <a href={hashHref(`股票/${seat.symbol}`)}>{seat.name}</a>
                          <br />
                          <small>PE {marketQuote(seat.symbol)?.pe ?? '暂无数据'} · 六维评分 {scoreFor(seat.symbol).total ?? '暂无'}/60 {researchGrade(scoreFor(seat.symbol).total) && ' · ' + researchGrade(scoreFor(seat.symbol).total) + '级'}</small>
                        </td>
                        <td className="num">{seat.symbol}</td>
                        <td>{seat.industry}</td>
                      </tr>
                    )),
                  ]
                })}
            </tbody>
          </table>
        </div>
      </div>
      {symbol && (
        <dialog ref={dialog} className="stock-dialog" aria-label={selected?.name ?? '个股详情'}
          onCancel={(event) => { event.preventDefault(); closeDetail() }}>
          <header className="dialog-bar">
            <strong>个股研究</strong>
            <button type="button" autoFocus aria-label="关闭个股详情" onClick={closeDetail}>×</button>
          </header>
          <div className="dialog-content watch-detail">
            <FormalDetail seat={selected ?? null} missingSymbol={!selected} />
          </div>
        </dialog>
      )}
    </section>
  )
}

function FormalDetail({ seat, missingSymbol }: { seat: FormalSeat | null; missingSymbol: boolean }) {
  if (!seat) {
    return (
      <article className="watch-empty">
        <img src={noDataArt} alt="" />
        <h1>{missingSymbol ? '暂无数据' : '观察名单'}</h1>
        <p>{missingSymbol ? '这只股票不在正式名单里。晨报演示名和北交所演示名不写入正式名单。' : '从左侧列表选择一只股票。'}</p>
      </article>
    )
  }
  return (
    <article>
      <h1>{seat.name ?? '暂无数据'}</h1>
      <div className="metric-grid">
        <article className="metric">
          <small>代码</small>
          <strong className="num">{seat.symbol ?? '暂无数据'}</strong>
        </article>
        <article className="metric">
          <small>行业</small>
          <strong>{seat.industry ?? '暂无数据'}</strong>
        </article>

      </div>
      <StockCore key={seat.symbol} symbol={seat.symbol} />
    </article>
  )
}

const TABS = ['研究总览', '六维评分', '财务分析', '估值分析', '行业与竞争', '新闻与重大事件', '研究历史'] as const

export function StockPage({ symbol }: { symbol: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('研究总览')
  const item = findMention(symbol)
  const quote = quoteFor(symbol)
  const score = scoreFor(item?.symbol ?? null)
  const financials = financialsFor(symbol)
  const valuation = valuationFor(symbol)
  if (!item) {
    return (
      <section>
        <h1>个股研究</h1>
        <p>没有这份代码的晨报记录。正式名单仍待确认，这里不临时补一只股票。</p>
        <p>最新价：暂无数据。综合评分：{score.status}。</p>
        <a href={hashHref('观察名单')}>返回观察名单</a>
      </section>
    )
  }
  const priceLabel = quote.price.value == null ? '暂无数据' : String(quote.price.value)
  return (
    <section>
      <p className="kicker">
        {item.market} · {item.theme} · {item.market === '美股' ? '全球对标，不占 A 股名额' : '晨报记录 · 待确认，不是正式名单'}
      </p>
      <h1>
        {item.name} <code>{item.symbol}</code>
      </h1>
      <div className="metric-grid">
        <article className="metric">
          <small>最新价</small>
          <strong>{priceLabel}</strong>
          <Kind kind="暂无数据" />
        </article>
        <article className="metric">
          <small>涨跌幅 · 2026-12-01</small>
          <strong>{item.changeLabel}</strong>
          <Kind kind="晨报记录" />
        </article>
        <article className="metric">
          <small>综合评分 / 60</small>
          <strong>{score.status === '已计算' && score.total != null ? `${score.total} / 60` : score.status}</strong>
          <span className="muted">评级待核实</span>
        </article>
      </div>
      <p className="note">数据截止 2026-12-01 收盘。{quote.price.reason} {score.reason}</p>
      <div className="tabs" role="tablist">
        {TABS.map((name) => (
          <button key={name} type="button" className={tab === name ? 'selected' : ''} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </div>
      {tab === '研究总览' && (
        <article className="prose">
          <p>{item.why}</p>
          <p>这是晨报里的事实摘录，不是新的投资结论。</p>
        </article>
      )}
      {tab === '六维评分' && (
        <article>
          <p>
            六个维度各 10 分，合计最高 {score.max} 分。{score.status}
          </p>
          <ul>
            {score.dimensions.map((dimension) => (
              <li key={dimension.index}>
                维度 {dimension.index}：{dimension.score == null ? '暂无数据 / 暂不评分' : dimension.score}。{dimension.reason}
              </li>
            ))}
          </ul>
          <p>{score.reason}</p>
        </article>
      )}
      {tab === '财务分析' && (
        <p>
          报告期：{financials.period ?? '暂无数据'}。营收：{financials.revenue.value ?? '暂无数据'}。净利润：{financials.netIncome.value ?? '暂无数据'}。经营现金流：
          {financials.operatingCashflow.value ?? '暂无数据'}。{financials.revenue.reason}
        </p>
      )}
      {tab === '估值分析' && (
        <p>
          {valuation.note} PE：{valuation.pe.value ?? '暂无数据'}。PB：{valuation.pb.value ?? '暂无数据'}。PS：{valuation.ps.value ?? '暂无数据'}。
        </p>
      )}
      {tab === '行业与竞争' && <p>所属主题：{item.theme}。竞争地位和全球份额：暂无数据。</p>}
      {tab === '新闻与重大事件' && <EventList items={eventsForMention(item.symbol, item.name, item.theme)} />}
      {tab === '研究历史' && (
        <p>
          归档在<a href={hashHref('研究记录')}>研究记录</a>。
        </p>
      )}
    </section>
  )
}

export function Archive() {
  return (
    <section>
      <h1>研究记录</h1>
      <p className="note">历史晨报保留原文，新修订不会覆盖旧修订。</p>
      {briefs.map((item) => (
        <a key={item.id} className="archive" href={hashHref(briefPath(item))}>
          {item.date}　{item.title} · 修订 {item.revision}
        </a>
      ))}
    </section>
  )
}

export function DemoPulse() {
  const [index, setIndex] = useState(0)
  const [days, setDays] = useState(30)
  return (
    <section>
      <h1>演示走势</h1>
      <p className="demo-banner">演示数据。这些点位是公式生成的样本，不是收盘行情，不能拿来和晨报里的指数对照。</p>
      <div className="tiles">
        {PULSE_NAMES.map((name, item) => {
          return (
            <button key={name} type="button" className={`tile${index === item ? ' selected' : ''}`} onClick={() => setIndex(item)}>
              {name}
              <strong>演示数据</strong>
              <em>非行情</em>
            </button>
          )
        })}
      </div>
      <div className="panel">
        <div className="sectionhead">
          <h3>{PULSE_NAMES[index]}走势 · 演示数据</h3>
          <select aria-label="趋势区间" value={days} onChange={(event) => setDays(Number(event.target.value))}>
            {[10, 30, 90].map((option) => (
              <option key={option} value={option}>
                最近 {option} 期
              </option>
            ))}
          </select>
        </div>
        <PulseChart index={index} days={days} />
      </div>
    </section>
  )
}

export function DemoStock({ name }: { name: string }) {
  const [years, setYears] = useState(3)
  return (
    <section className="panel">
      <p className="demo-banner">演示数据。这是虚构样本，不是正式观察名单，也没有行情和财报。</p>
      <h1>演示数据 · {name}</h1>
      <p>综合评分：暂不评分。评级：待核实。财务：暂无数据。</p>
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
          {['样本期 · 最新', ...Array.from({ length: years }, (_, index) => `样本期 ${index + 1}`)].map((period) => (
            <tr key={period}>
              <td>{period}</td>
              <td>暂无数据</td>
              <td>暂无数据</td>
              <td>暂无数据</td>
            </tr>
          ))}
        </tbody>
      </table>
      <a href={hashHref('行业/slot-1')}>返回行业</a>
    </section>
  )
}

export function BriefLayout({ report }: { report: Brief }) {
  return <BriefView report={report} />
}
