import { useState } from 'react'

const GROUPS: { title: string; links: [string, string][] }[] = [
  {
    title: '法定披露与交易所',
    links: [
      ['上交所', 'https://www.sse.com.cn/'],
      ['深交所', 'https://www.szse.cn/'],
      ['北交所', 'https://www.bse.cn/'],
      ['巨潮', 'http://www.cninfo.com.cn/'],
      ['SEC EDGAR', 'https://www.sec.gov/edgar/'],
      ['Nasdaq', 'https://www.nasdaq.com/'],
    ],
  },
  {
    title: '行情终端',
    links: [
      ['东方财富', 'https://www.eastmoney.com/'],
      ['同花顺', 'https://www.10jqka.com.cn/'],
      ['雪球', 'https://xueqiu.com/'],
      ['富途', 'https://www.futunn.com/'],
      ['moomoo', 'https://www.moomoo.com/'],
      ['TradingView', 'https://www.tradingview.com/'],
      ['Yahoo Finance', 'https://finance.yahoo.com/'],
    ],
  },
]

export function ToolsDrawer() {
  const [open, setOpen] = useState(false)
  return (
    <div className="tools-drawer">
      <button
        type="button"
        className="tools-drawer-toggle"
        aria-expanded={open}
        aria-controls="tools-drawer-panel"
        onClick={() => setOpen((value) => !value)}
      >
        权威网站导航
      </button>
      {open && (
        <div className="tools-drawer-panel" id="tools-drawer-panel" role="dialog" aria-label="权威网站导航">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h3>{group.title}</h3>
              <p>
                {group.links.map(([label, href]) => (
                  <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                ))}
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
