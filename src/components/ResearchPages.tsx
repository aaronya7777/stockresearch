import { useMemo, useState } from 'react'
import { BriefView } from './BriefView'
import { PulseChart } from './PulseChart'
import { briefs, briefPath } from '../data/briefs'
import { CLUES, NEWS, PULSE_NAMES, hashHref, sampleSeries } from '../data/pulse'
import {
  BREADTH,
  CORE_METRICS,
  DEMO_INDUSTRIES,
  EVENTS,
  FORMAL_LIST_NOTE,
  MARKET_STATUS,
  REVIEWS,
  SUMMARY,
  TURNOVER,
  ashareMentions,
  demoNames,
  findMention,
  signed,
  usMentions,
  type Mention,
} from '../research/catalog'
import { scoreStock } from '../research/scoring'
import briefR2 from '../data/2026-12-02-r2.json'
import type { Brief } from '../types'

const latest = briefR2 as Brief
const score = scoreStock()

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
        <Kind kind={SUMMARY.kind} />
        <p>{SUMMARY.text}</p>
      </section>

      <section>
        <div className="sectionhead">
          <h2>重大新闻与事件</h2>
          <a href={hashHref('新闻与事件')}>查看更多</a>
        </div>
        <EventList items={EVENTS.slice(0, 5)} />
      </section>

      <section>
        <h2>行业观察</h2>
        <p className="note">{FORMAL_LIST_NOTE} 下面沿用站内已有的演示行业分类，行业涨跌未接入，不填假数。</p>
        <div className="industry-grid">
          {DEMO_INDUSTRIES.map((name) => (
            <a key={name} className="industry-card" href={hashHref(`行业/${name}`)}>
              <b>{name}</b>
              <span>行业表现 · 暂无数据</span>
              <span>演示样本 10 只 · 正式名单 0/10</span>
              <small>最值得关注的变化：暂无该行业的已核实数据</small>
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2>重点股票</h2>
        <p className="note">这些名字来自晨报记录，用来说明为什么被看，不是正式 10 只名单。</p>
        <div className="focus-list">
          {ashareMentions()
            .slice(0, 5)
            .map((item) => (
              <a key={item.symbol} href={hashHref(`股票/${item.symbol}`)}>
                <b>
                  {item.name} {item.symbol}
                </b>
                <Pct value={item.changePct} />
                <span>{item.why}</span>
              </a>
            ))}
        </div>
      </section>

      <section>
        <h2>复核与待确认</h2>
        <ul className="reviews">
          {REVIEWS.map((item) => (
            <li key={item.id}>
              <b>{item.title}</b>
              <Kind kind={item.state} />
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
        <p className="note">AI 建议和正式名单变更分开。没有确认动作，因为确认必须由你作出，页面上不放一个会假装生效的按钮。</p>
      </section>

      <section className="layout">
        <div>
          <h2>当前晨报</h2>
          <BriefView report={latest} />
        </div>
        <aside>
          <h2>晨报修订</h2>
          <div className="rev-switch">
            {briefs.map((item) => (
              <a key={item.id} className={item.id === latest.id ? 'active' : ''} href={hashHref(briefPath(item))}>
                {item.date} · r{item.revision}
              </a>
            ))}
          </div>
          <h2>今日研究线索</h2>
          {CLUES.map((clue) => (
            <p key={clue}>{clue}</p>
          ))}
        </aside>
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
            {event.subjects.join('、')} · {event.sourceName}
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
  const items = EVENTS.filter((event) => (importance === '全部' ? true : event.importance === importance)).filter((event) =>
    `${event.title}${event.summary}${event.subjects.join('')}`.includes(query.trim()),
  )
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
  const industry = DEMO_INDUSTRIES.includes(name) ? name : DEMO_INDUSTRIES[0]
  const [query, setQuery] = useState('')
  const [cardView, setCardView] = useState(false)
  const [descending, setDescending] = useState(false)
  const rows = useMemo(() => {
    const list = demoNames(industry).filter((item) => item.includes(query.trim()))
    if (descending) list.reverse()
    return list
  }, [industry, query, descending])
  return (
    <section>
      <h1>{industry}</h1>
      <p className="note">
        研究日期沿用晨报 2026-12-02。{FORMAL_LIST_NOTE}
      </p>
      <Kind kind="演示数据" />
      <div className="split">
        <article>
          <h2>行业概览</h2>
          <p>行业表现：暂无数据</p>
          <p>产业链位置、驱动因素、主要风险：暂无该行业的已核实材料。</p>
        </article>
        <article>
          <h2>全球对标</h2>
          {industry === '科技与AI' ? (
            <ul>
              {usMentions()
                .filter((item) => item.theme === 'AI算力芯片' || item.symbol === 'AMD' || item.symbol === 'MU')
                .slice(0, 4)
                .map((item) => (
                  <li key={item.symbol}>
                    <a href={hashHref(`股票/${item.symbol}`)}>
                      {item.name} {item.symbol}
                    </a>
                    <span> 美股 · 不占 A 股名额 · {item.changeLabel}</span>
                  </li>
                ))}
            </ul>
          ) : (
            <p>暂无该行业已核实的海外对标。</p>
          )}
        </article>
      </div>
      <div className="sectionhead">
        <h2>演示样本</h2>
        <div className="tools">
          <input aria-label="搜索公司" placeholder="搜索样本名称或编号" value={query} onChange={(event) => setQuery(event.target.value)} />
          <button type="button" onClick={() => setDescending((value) => !value)}>
            编号{descending ? '降序' : '升序'}
          </button>
          <button type="button" onClick={() => setCardView((value) => !value)}>
            {cardView ? '表格视图' : '卡片视图'}
          </button>
        </div>
      </div>
      {cardView ? (
        <div className="cards">
          {rows.map((item) => (
            <a key={item} href={hashHref(item)}>
              <b>{item}</b>
              <small>演示数据 · 暂不评分</small>
            </a>
          ))}
        </div>
      ) : (
        <NameTable rows={rows.map((item, index) => ({ rank: index + 1, name: item, href: hashHref(item) }))} />
      )}
      {rows.length === 0 && <p>没有匹配的公司。</p>}
      <h2>行业结论</h2>
      <p>数据事实：暂无该行业的已核实行情。分析判断和 AI 建议：没有足够材料，不写结论。</p>
    </section>
  )
}

function NameTable({ rows }: { rows: { rank: number; name: string; href: string }[] }) {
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
            <tr key={row.name}>
              <td>{row.rank}</td>
              <td>
                <a href={row.href}>{row.name}</a>
              </td>
              <td>暂无数据</td>
              <td>暂无数据</td>
              <td>暂无数据</td>
              <td>{score.status}</td>
              <td>待核实</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function WatchPage() {
  const [query, setQuery] = useState('')
  const [cardView, setCardView] = useState(false)
  const [market, setMarket] = useState<'A股' | '美股'>('A股')
  const rows = (market === 'A股' ? ashareMentions() : usMentions()).filter((item) =>
    `${item.name}${item.symbol}${item.theme}`.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <section>
      <h1>股票观察名单</h1>
      <p className="note">{FORMAL_LIST_NOTE}</p>
      <div className="tools">
        <select aria-label="市场" value={market} onChange={(event) => setMarket(event.target.value as 'A股' | '美股')}>
          <option value="A股">A 股晨报记录</option>
          <option value="美股">美股对标（不占名额）</option>
        </select>
        <input aria-label="搜索公司" placeholder="名称或代码" value={query} onChange={(event) => setQuery(event.target.value)} />
        <button type="button" onClick={() => setCardView((value) => !value)}>
          {cardView ? '表格视图' : '卡片视图'}
        </button>
      </div>
      {cardView ? (
        <div className="cards">
          {rows.map((item) => (
            <a key={item.symbol} href={hashHref(`股票/${item.symbol}`)}>
              <b>
                {item.name} {item.symbol}
              </b>
              <small>{item.changeLabel} · {score.status}</small>
            </a>
          ))}
        </div>
      ) : (
        <MentionTable rows={rows} />
      )}
      {rows.length === 0 && <p>没有匹配的公司。</p>}
    </section>
  )
}

function MentionTable({ rows }: { rows: Mention[] }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>名称 / 代码</th>
            <th>最新价</th>
            <th>涨跌幅</th>
            <th>综合评分 / 60</th>
            <th>六维</th>
            <th>评级</th>
            <th>估值</th>
            <th>为什么被看</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => (
            <tr key={item.symbol}>
              <td>
                <a href={hashHref(`股票/${item.symbol}`)}>
                  {item.name}
                  <br />
                  <code>{item.symbol}</code>
                </a>
              </td>
              <td>暂无数据</td>
              <td>{item.changePct == null ? item.changeLabel : <Pct value={item.changePct} />}</td>
              <td>{score.status}</td>
              <td>暂无数据</td>
              <td>待核实</td>
              <td>暂无数据</td>
              <td>{item.why}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const TABS = ['研究总览', '六维评分', '财务分析', '估值分析', '行业与竞争', '新闻与重大事件', '研究历史'] as const

export function StockPage({ symbol }: { symbol: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('研究总览')
  const item = findMention(symbol)
  if (!item) {
    return (
      <section>
        <h1>个股研究</h1>
        <p>没有这份代码的晨报记录。正式名单仍待你确认，这里不临时补一只股票。</p>
        <a href={hashHref('股票观察名单')}>返回观察名单</a>
      </section>
    )
  }
  return (
    <section>
      <p className="kicker">
        {item.market} · {item.theme} · {item.market === '美股' ? '全球对标，不占 A 股名额' : '晨报记录，不是正式名单'}
      </p>
      <h1>
        {item.name} <code>{item.symbol}</code>
      </h1>
      <div className="metric-grid">
        <article className="metric">
          <small>最新价</small>
          <strong>暂无数据</strong>
          <Kind kind="暂无数据" />
        </article>
        <article className="metric">
          <small>涨跌幅 · 2026-12-01</small>
          <strong>{item.changeLabel}</strong>
          <Kind kind="晨报记录" />
        </article>
        <article className="metric">
          <small>综合评分 / 60</small>
          <strong>{score.status}</strong>
          <span className="muted">评级待核实</span>
        </article>
      </div>
      <p className="note">数据截止 2026-12-01 收盘。价格、财务报表和估值没有接入。{score.reason}</p>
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
            六个维度各 {10} 分，合计最高 {score.max} 分。{score.status}
          </p>
          <p>{score.reason}</p>
        </article>
      )}
      {tab === '财务分析' && <p>利润表、资产负债表、现金流量表：暂无数据。不把缺失记成 0。</p>}
      {tab === '估值分析' && <p>PE、PB、历史区间和同行比较：暂无数据。没有估值数字，就不写贵或便宜。</p>}
      {tab === '行业与竞争' && <p>所属主题：{item.theme}。竞争地位和全球份额：暂无数据。</p>}
      {tab === '新闻与重大事件' && <EventList items={EVENTS.filter((event) => event.subjects.some((subject) => subject.includes(item.symbol) || subject.includes(item.name) || subject.includes(item.theme.slice(0, 2))))} />}
      {tab === '研究历史' && (
        <p>
          目前只有 2026-12-02 晨报 r1 与 r2。<a href={hashHref(briefPath(latest))}>打开 r2</a>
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
      <a className="archive" href={hashHref('2026-12-02')}>
        2026.12.02　市场研究晨报　›
      </a>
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
          const series = sampleSeries(item)
          const change = (series[89] / series[88] - 1) * 100
          return (
            <button key={name} type="button" className={`tile${index === item ? ' selected' : ''}`} onClick={() => setIndex(item)}>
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
          <h3>{PULSE_NAMES[index]}走势</h3>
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
      <h1>{name}</h1>
      <p>综合评分：{score.status}。评级：待核实。</p>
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
              <td>暂无数据</td>
              <td>暂无数据</td>
              <td>暂无数据</td>
            </tr>
          ))}
        </tbody>
      </table>
      <a href={hashHref(`行业/${DEMO_INDUSTRIES.find((item) => name.startsWith(item)) ?? DEMO_INDUSTRIES[0]}`)}>返回行业</a>
    </section>
  )
}

export function BriefLayout({ report }: { report: Brief }) {
  return (
    <div className="layout">
      <BriefView report={report} />
      <aside>
        <h2>晨报修订</h2>
        <div className="rev-switch">
          {briefs.map((item) => (
            <a key={item.id} className={item.id === report.id ? 'active' : ''} href={hashHref(briefPath(item))}>
              {item.date} · r{item.revision}
            </a>
          ))}
        </div>
      </aside>
    </div>
  )
}
