import { useState } from 'react'
import edition from '../data/newsEdition'

export function NewsEdition() {
  const [query, setQuery] = useState('')
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const matches = edition.items.filter(item => {
    const text = [item.category, item.date, item.title, item.summary, item.source].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
  return <section><h1>新闻与事件</h1>
    <p className="note">{edition.date} · 编辑精选 {edition.items.length} 篇 · 按市场影响、时效与观察名单相关性选取。</p>
    <label>检索本期新闻 <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="标题、行业、关键词或来源" /></label>
    <p className="meta" aria-live="polite">{matches.length ? '共 ' + matches.length + ' 篇' : '没有匹配的新闻，请换个关键词。'}</p>
    <div className="event-list">{matches.map(item => <article key={item.url} className="event">
      <p className="meta">{item.category} · {item.date}</p>
      <h3>{item.title}</h3><p>{item.summary}</p>
      <p className="meta">来源：{item.source}</p>
      <a href={item.url} target="_blank" rel="noopener noreferrer">前往{item.source}查看原文</a>
    </article>)}</div></section>
}
