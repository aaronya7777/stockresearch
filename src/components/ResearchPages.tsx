import { useMemo, useState } from 'react'
import { BriefView } from './BriefView'
import { PulseChart } from './PulseChart'
import { briefPath, briefs } from '../data/briefs'
import { NEWS, PULSE_NAMES, hashHref } from '../data/pulse'
import {
  BREADTH,
  CORE_METRICS,
  EVENTS,
  FORMAL_LIST_NOTE,
  MARKET_STATUS,
  SUMMARY,
  TURNOVER,
  findMention,
  signed,
} from '../research/catalog'
import type { ListRow } from '../research/model'
import { findFormalSeat, formalIndustryList, formalSeats, type FormalSeat } from '../research/formalList'
import { eventsForMention, financialsFor, queryEvents, quoteFor, scoreFor, valuationFor } from '../research/store'
import type { Brief } from '../types'

function Pct({ value }: { value: number | null }) {
  if (value == null) return <span className="muted">暂无数据</span>
  return <span className={value < 0 ? 'down' : 'up'}>{signed(value)}</span>
}

function Kind({ kind }: { kind: string }) {
  return <small className={`kind kind-${kind === '演示数据' ? 'demo' : 'real'}`}>{kind}</small>
}

export function Overview() {
  return (
    <>
      <section className="status-bar">
        <div>
          <p className="kicker">欢迎蔡女士</p>
          <h1>市场总览</h1>
          <p>每日研究简报 · {MARKET_STATUS.tradeDate}</p>
        </div>
        <dl>
          <div>
            <dt>交易日</dt>
            <dd>{MARKET_STATUS.asOf}</dd>
          </div>
          <div>
            <dt>数据状态</dt>
            <dd>{MARKET_STATUS.quality}</dd>
          </div>
          <div>
            <dt>更新</dt>
            <dd>{MARKET_STATUS.updatedAt}</dd>
          </div>
        </dl>
        <p className="note">{MARKET_STATUS.note}</p>
      </section>

      <section>
        <h2>市场核心指标</h2>
        <div className="metric-grid">
          {CORE_METRICS.map((item) => (
            <article key={item.name} className="metric">
              <small>{item.name}</small>
              <strong>{item.close ?? '暂无数据'}</strong>
              <Pct value={item.changePct} />
              <Kind kind={item.kind} />
            </article>
          ))}
          <article className="metric">
            <small>{TURNOVER.label}</small>
            <strong>{TURNOVER.value}</strong>
            <span className="muted">{TURNOVER.note}</span>
            <Kind kind={TURNOVER.kind} />
          </article>
          <article className="metric">
            <small>{BREADTH.label}</small>
            <strong>暂无数据</strong>
            <Kind kind={BREADTH.kind} />
          </article>
        </div>
      </section>

      <section className="prose">
        <h2>市场摘要</h2>
        <p>{SUMMARY.text}</p>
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

export function EventsPage() {
  const [importance, setImportance] = useState('全部')
  const [query, setQuery] = useState('')
  const items = queryEvents(importance, query)
  return (
    <section>
      <h1>新闻与事件</h1>
      <p className="note">只收录晨报里已经写明的事件。课堂示例仍标为编辑示例，不是当日新闻。</p>
      <div className="tools">
        <select aria-label="重要程度" value={importance} onChange={(event) => setImportance(event.target.value)}>
          {['全部', '高', '中'].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <input aria-label="搜索事件" placeholder="行业、股票或标题" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <EventList items={items} />
      {items.length === 0 && <p>没有匹配的事件。</p>}
      <h2>编辑示例</h2>
      {NEWS.map(([topic, title, body]) => (
        <details key={title}>
          <summary>
            <small>{topic}</small>
            {title}
          </summary>
          <p>{body}</p>
          <Kind kind="演示数据" />
        </details>
      ))}
    </section>
  )
}

export function IndustryPage({ name }: { name: string }) {
  const industries = formalIndustryList()
  const slot = industries.find((item) => item.id === name)
  const [query, setQuery] = useState('')
  const [cardView, setCardView] = useState(false)
  const [descending, setDescending] = useState(false)
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const matched = formalSeats().filter((seat) => seat.industryId === (slot?.id ?? ''))
    const filtered = needle
      ? matched.filter((seat) => `${seat.name}${seat.symbol}${seat.code}`.toLowerCase().includes(needle))
      : matched
    const ordered = descending ? [...filtered].reverse() : filtered
    return ordered.map(
      (seat): ListRow => ({
        key: seat.symbol,
        order: seat.order,
        href: `股票/${seat.symbol}`,
        name: seat.name,
        symbol: seat.symbol,
        priceLabel: '暂无数据',
        changePct: null,
        changeLabel: '暂无数据',
        scoreLabel: '数据不足 / 暂不评分',
        dimensionsLabel: '暂无数据',
        ratingLabel: '暂无数据',
        valuationLabel: '暂无数据',
        why: '正式观察名单。行情、估值和评分暂无数据。',
        badge: '待确认',
        role: '暂无数据',
      }),
    )
  }, [slot?.id, query, descending])
  return (
    <section>
      <h1>{slot?.name ?? '暂无数据'}</h1>
      <p className="note">研究日期沿用晨报 2026-12-02。{FORMAL_LIST_NOTE}</p>
      <div className="tools">
        {industries.map((item) => (
          <a key={item.id} href={hashHref(`行业/${item.id}`)}>
            {item.name}
          </a>
        ))}
      </div>
      <div className="split">
        <article>
          <h2>行业概览</h2>
          <p>行业表现：暂无数据</p>
          <p>产业链位置、驱动因素、主要风险：暂无该行业的已核实材料。</p>
        </article>
        <article>
          <h2>全球对标</h2>
          <p>暂无该行业已核实的海外对标。美股记录在观察名单里，不占这 10 个名额。</p>
        </article>
      </div>
      <div className="sectionhead">
        <h2>正式名额</h2>
        <div className="tools">
          <input aria-label="搜索名额" placeholder="搜索名称或代码" value={query} onChange={(event) => setQuery(event.target.value)} />
          <button type="button" onClick={() => setDescending((value) => !value)}>
            名额{descending ? '降序' : '升序'}
          </button>
          <button type="button" onClick={() => setCardView((value) => !value)}>
            {cardView ? '表格视图' : '卡片视图'}
          </button>
        </div>
      </div>
      {cardView ? (
        <div className="cards">
          {rows.map((row) => (
            <a key={row.key} href={row.href ? hashHref(row.href) : hashHref(`行业/${slot?.id ?? 'slot-1'}`)}>
              <b>{row.name}</b>
              <small>
                名额 {row.order} · {row.scoreLabel}
              </small>
            </a>
          ))}
        </div>
      ) : (
        <NameTable rows={rows} />
      )}
      {rows.length === 0 && <p>没有匹配的名额。</p>}
      <h2>行业结论</h2>
      <p>数据事实：暂无数据。分析判断和 AI 建议：没有足够材料，不写结论。</p>
    </section>
  )
}

function NameTable({ rows }: { rows: ListRow[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>顺序</th>
            <th>名称</th>
            <th>代码</th>
            <th>最新价</th>
            <th>涨跌幅</th>
            <th>综合评分 / 60</th>
            <th>评级</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key}>
              <td>{row.order}</td>
              <td>{row.href ? <a href={hashHref(row.href)}>{row.name}</a> : row.name}</td>
              <td>{row.symbol ?? '暂无数据'}</td>
              <td>{row.priceLabel}</td>
              <td>{row.changePct == null ? row.changeLabel : <Pct value={row.changePct} />}</td>
              <td>{row.scoreLabel}</td>
              <td>{row.ratingLabel}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function WatchPage({ symbol }: { symbol: string }) {
  const [query, setQuery] = useState('')
  const selected = findFormalSeat(symbol)
  const rows = formalSeats().filter((seat) => {
    const text = query.trim().toLowerCase()
    if (!text) return true
    return `${seat.name ?? ''}${seat.symbol ?? ''}${seat.industry ?? ''}`.toLowerCase().includes(text)
  })
  const detailOpen = Boolean(symbol)
  return (
    <section className={`watch-split${detailOpen ? ' detail-open' : ''}`}>
      <div className="watch-list">
        <h1>观察名单</h1>
        <p className="note">{FORMAL_LIST_NOTE}</p>
        <input aria-label="筛选名单" placeholder="名称、代码或行业" value={query} onChange={(event) => setQuery(event.target.value)} />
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
              {rows.map((seat) => (
                <tr
                  key={seat.key}
                  className={selected?.key === seat.key ? 'selected' : ''}
                  onClick={() => {
                    location.hash = encodeURIComponent(`股票/${seat.symbol ?? seat.name ?? seat.key}`)
                  }}
                >
                  <td>{seat.name ?? '暂无数据'}</td>
                  <td className="num">{seat.symbol ?? '暂无数据'}</td>
                  <td>{seat.industry}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p>没有匹配的公司。</p>}
      </div>
      <div className="watch-detail">
        <button type="button" className="back-list" onClick={() => (location.hash = encodeURIComponent('观察名单'))}>
          返回列表
        </button>
        <FormalDetail seat={selected ?? null} missingSymbol={Boolean(symbol) && !selected} />
      </div>
    </section>
  )
}

function FormalDetail({ seat, missingSymbol }: { seat: FormalSeat | null; missingSymbol: boolean }) {
  if (!seat) {
    return (
      <article>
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
        <article className="metric">
          <small>最新价</small>
          <strong className="num">暂无数据</strong>
        </article>
      </div>
      {seat.unit && <p>单位：{seat.unit}。口径为 2026 年 1—9 月累计，资产负债表为 2026-09-30。</p>}
      {seat.facts.length > 0 ? (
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
      ) : (
        <p>财务暂无数据。</p>
      )}
      {seat.notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
      {seat.pdfUrl && (
        <p>
          <a href={seat.pdfUrl} target="_blank" rel="noopener noreferrer">
            2026 年三季报原文{seat.pdfDate ? `（${seat.pdfDate}）` : ''}
          </a>
        </p>
      )}
      <p>其余未列出的财务字段、估值（PE、PB）和事件均为暂无数据。暂不评分。</p>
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
