const EXCHANGE_PREFIX: Record<string, string> = {
  SH: 'sh',
  SZ: 'sz',
  BJ: 'bj',
}

export function eastmoneyUrl(symbol: string): string {
  const [code, exchange] = symbol.split('.')
  const prefix = EXCHANGE_PREFIX[exchange] ?? exchange.toLowerCase()
  return `https://quote.eastmoney.com/${prefix}${code.toLowerCase()}.html`
}

export function cninfoSearchUrl(symbol: string): string {
  const code = symbol.split('.')[0].toLowerCase()
  return `https://www.cninfo.com.cn/new/fulltextSearch?keyWord=${code}`
}

export function yahooQuoteUrl(symbol: string): string {
  return `https://finance.yahoo.com/quote/${encodeURIComponent(symbol)}`
}

export function edgarCompanySearchUrl(symbol: string): string {
  return `https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=${encodeURIComponent(symbol)}&owner=exclude`
}

export function isAshareSymbol(symbol: string): boolean {
  return /\.(SH|SZ|BJ)$/i.test(symbol)
}
