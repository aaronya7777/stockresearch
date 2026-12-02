import type { Brief, WatchStock } from '../types'
import { cninfoSearchUrl, eastmoneyUrl, edgarCompanySearchUrl, isAshareSymbol, yahooQuoteUrl } from '../lib/links'
import { BarChart } from './BarChart'

function formatPct(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

function formatYi(value: number): string {
  return `${value.toFixed(2)}亿`
}

const EMPHASIS = ['创业板指', '费城半导体']

function formatClose(close: number | null): string {
  if (close == null) return '—'
  return close.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function StockCard({ stock }: { stock: WatchStock }) {
  const ashare = stock.market === 'A股' || isAshareSymbol(stock.symbol)
  return (
    <article className="stock-card" data-symbol={stock.symbol}>
      <small>
        {stock.market} · {stock.theme}
      </small>
      <h3>
        {stock.name} <code>{stock.symbol}</code>
      </h3>
      <p className={stock.changePct < 0 ? 'down' : 'up'}>
        {formatPct(stock.changePct)}
        {stock.limit ? ` (${stock.limit})` : ''}
        {stock.netInflowYi != null ? ` +${stock.netInflowYi.toFixed(2)}亿` : ''}
      </p>
      {stock.tag && <p className="tag">{stock.tag}</p>}
      <p>{stock.note}</p>
      <p className="stock-links">
        {ashare ? (
          <>
            <a href={eastmoneyUrl(stock.symbol)} target="_blank" rel="noopener noreferrer">
              东方财富
            </a>
            <a href={cninfoSearchUrl(stock.symbol)} target="_blank" rel="noopener noreferrer">
              巨潮搜索
            </a>
          </>
        ) : (
          <>
            <a href={yahooQuoteUrl(stock.symbol)} target="_blank" rel="noopener noreferrer">
              Yahoo Finance
            </a>
            <a href={edgarCompanySearchUrl(stock.symbol)} target="_blank" rel="noopener noreferrer">
              SEC EDGAR
            </a>
          </>
        )}
      </p>
    </article>
  )
}

export function BriefView({ report }: { report: Brief }) {
  const indices = report.indices ?? []
  const inflows = report.rareEarthInflowYi ?? []
  return (
    <article className="panel brief" data-brief-id={report.id}>
      <h2>{report.title}</h2>
      <small>
        {report.date} · 修订 r{report.revision}
      </small>
      {indices.length > 0 && (
        <section className="chart-block">
          <h3>指数涨跌幅</h3>
          <BarChart
            items={indices.map((item) => ({ name: item.name, value: item.changePct }))}
            mode="diverging"
            format={formatPct}
            emphasize={EMPHASIS}
            ariaLabel={indices.map((item) => `${item.name} ${formatPct(item.changePct)}`).join('；')}
          />
          <p className="chart-caption">创业板指 -2.88% 与费城半导体 +4.71% 分列两侧。</p>
        </section>
      )}
      {inflows.length > 0 && (
        <section className="chart-block">
          <h3>稀土主力净流入</h3>
          <BarChart
            items={inflows}
            mode="magnitude"
            format={formatYi}
            ariaLabel={inflows.map((item) => `${item.name} ${item.value.toFixed(2)}亿`).join('；')}
          />
        </section>
      )}
      {report.marketOverview && (
        <section>
          <h3>市场概览</h3>
          <p>
            <b>A股 </b>
            {report.marketOverview.aShare}
          </p>
          <p>
            <b>美股 </b>
            {report.marketOverview.usStock}
          </p>
        </section>
      )}
      {indices.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>指数</th>
              <th>收盘</th>
              <th>涨跌幅</th>
            </tr>
          </thead>
          <tbody>
            {indices.map((item) => (
              <tr key={item.name}>
                <td>{item.name}</td>
                <td>{formatClose(item.close)}</td>
                <td className={item.changePct < 0 ? 'down' : 'up'}>{formatPct(item.changePct)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {report.watchlistStocks && report.watchlistStocks.length > 0 && (
        <section>
          <h3>观察名单</h3>
          <div className="stock-cards">
            {report.watchlistStocks.map((stock) => (
              <StockCard key={stock.symbol} stock={stock} />
            ))}
          </div>
        </section>
      )}
      {report.sections?.map((section) => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          <p>{section.body}</p>
          {section.source && (
            <a href={section.source} target="_blank" rel="noopener noreferrer">
              查看原始资料
            </a>
          )}
        </section>
      ))}
      <button type="button" className="print-btn" onClick={() => window.print()}>
        打印 / 保存 PDF
      </button>
    </article>
  )
}
