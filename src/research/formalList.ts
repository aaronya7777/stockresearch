export interface FormalFact {
  label: string
  value: string
}

export interface FormalSeat {
  key: string
  name: string
  symbol: string
  code: string
  industryId: string
  industry: string
  order: number
  unit: string | null
  pdfDate: string | null
  pdfUrl: string | null
  facts: FormalFact[]
  notes: string[]
}

interface Extra {
  unit?: string
  pdfDate?: string
  pdfUrl?: string
  facts?: FormalFact[]
  notes?: string[]
}

const PDF = {
  mindray: { pdfDate: '2026-10-30', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-30/1225641895.PDF' },
  cmb: { pdfDate: '2026-10-31', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-31/1225649239.PDF' },
  sugon: { pdfDate: '2026-10-28', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-28/1225631343.PDF' },
  kingsoft: { pdfDate: '2026-10-28', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-28/1225630176.PDF' },
  hengrui: { pdfDate: '2026-10-28', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-28/1225629197.PDF' },
  zhifei: { pdfDate: '2026-10-27', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-27/1225623664.PDF' },
  naura: { pdfDate: '2026-10-30', pdfUrl: 'https://disc.static.szse.cn/disc/disk03/finalpage/2026-10-30/9c7b26ce-8152-48ac-ace6-9b7d4e7ad0b9.PDF' },
  amec: { pdfDate: '2026-10-31', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-31/1225646685.PDF' },
  montage: { pdfDate: '2026-10-30', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-30/1225643270.PDF' },
  nari: { pdfDate: '2026-10-29', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-29/1225635689.PDF' },
  shenhua: { pdfDate: '2026-10-24', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-24/1225620903.PDF' },
  zijin: { pdfDate: '2026-10-24', pdfUrl: 'https://static.cninfo.com.cn/finalpage/2026-10-24/1225620996.PDF' },
} as const

const EXTRA: Record<string, Extra> = {
  '600036.SH': {
    unit: '人民币百万元，特别注明除外',
    ...PDF.cmb,
    notes: ['本集团口径。银行业资产负债率不要和一般工商企业直接横比。'],
    facts: [
      { label: '2026-01—09 营业收入', value: '264,852 百万元，同比 +5.34%' },
      { label: '归属于本行股东净利润', value: '116,476 百万元，同比 +2.38%' },
      { label: '扣非归属于本行股东净利润', value: '116,348 百万元，同比 +2.34%' },
      { label: '经营活动现金流量净额', value: '146,188 百万元，同比 -17.00%' },
      { label: '基本每股收益', value: '4.57 元' },
      { label: '2026-09-30 总资产', value: '13,760,456 百万元' },
      { label: '2026-09-30 归属于本行股东权益', value: '1,381,986 百万元' },
      { label: '普通股每股净资产', value: '46.87 元' },
      { label: '负债总额', value: '123,699.90 亿元' },
      { label: '资产总额', value: '137,604.56 亿元' },
      { label: '资产负债率（银行口径）', value: '89.90%' },
    ],
  },
  '603019.SH': {
    unit: '元',
    ...PDF.sugon,
    facts: [
      { label: '前三季度营业收入', value: '12,238,490,171.34 元，同比 +38.75%' },
      { label: '归母净利润', value: '1,724,564,904.98 元，同比 +78.51%' },
      { label: '扣非归母净利润', value: '1,552,719,852.90 元，同比 +105.02%' },
      { label: '经营活动现金流净额', value: '266,078,989.94 元，同比栏「不适用」' },
      { label: '基本每股收益', value: '1.179 元/股' },
      { label: '2026-09-30 总资产', value: '53,858,452,390.27 元' },
      { label: '2026-09-30 负债合计', value: '29,325,310,555.56 元' },
      { label: '资产负债率', value: '54.45%' },
    ],
  },
  '688111.SH': {
    unit: '元',
    ...PDF.kingsoft,
    facts: [
      { label: '营业收入', value: '5,079,649,806.85 元，同比 +21.57%' },
      { label: '归母净利润', value: '2,637,040,592.19 元，同比 +123.77%' },
      { label: '扣非归母净利润', value: '2,601,787,640.31 元，同比 +126.48%' },
      { label: '经营活动现金流净额', value: '1,109,703,395.98 元，同比 -13.07%' },
      { label: '基本每股收益', value: '5.69 元/股' },
      { label: '2026-09-30 总资产', value: '20,498,260,404.29 元' },
      { label: '2026-09-30 负债合计', value: '5,351,255,882.39 元' },
      { label: '资产负债率', value: '26.11%' },
      { label: '研发投入合计', value: '1,771,050,900.81 元，占营业收入 34.87%' },
    ],
  },
  '300122.SZ': {
    unit: '元',
    ...PDF.zhifei,
    notes: ['公司仍亏损。报告同比列 +48.55% / +49.04% 是亏损收窄，不是扭亏，净利润不是正数。'],
    facts: [
      { label: '营业收入', value: '6,538,667,867.54 元，同比 -14.46%' },
      { label: '归母净利润', value: '-683,252,251.48 元，报告同比列 +48.55%（亏损收窄，仍为亏损）' },
      { label: '扣非归母净利润', value: '-687,092,571.68 元，报告同比列 +49.04%（亏损收窄，仍为亏损）' },
      { label: '经营活动现金流净额', value: '3,918,605,898.60 元，同比 +31.28%' },
      { label: '基本每股收益', value: '-0.2854 元/股' },
      { label: '2026-09-30 总资产', value: '27,131,811,277.08 元' },
      { label: '2026-09-30 负债合计', value: '11,730,699,222.46 元' },
      { label: '资产负债率', value: '43.24%' },
    ],
  },
  '688012.SH': {
    unit: '元',
    ...PDF.amec,
    notes: ['已对照 2026-10-31 官方 PDF 主要会计数据表。'],
    facts: [
      { label: '前三季度营业收入', value: '10,326,148,534.85 元，同比 +28.08%' },
      { label: '归母净利润', value: '4,133,966,492.05 元，同比 +241.31%' },
      { label: '扣非归母净利润', value: '1,622,969,542.59 元，同比 +83.01%' },
      { label: '经营活动现金流净额', value: '-105,481,836.09 元，同比栏「不适用」' },
      { label: '基本每股收益', value: '6.34 元/股' },
    ],
  },
  '601088.SH': {
    unit: '人民币百万元',
    ...PDF.shenhua,
    notes: ['同比采用报告调整后比较数。调整前比较数本轮没有写入，所以调整前列保留为暂无数据。'],
    facts: [
      { label: '前三季度营业收入（调整后口径）', value: '296,031 百万元，同比 +9.0%' },
      { label: '调整后上年同期营业收入', value: '271,651 百万元' },
      { label: '调整前营业收入', value: '暂无数据' },
      { label: '前三季度归母净利润（调整后口径）', value: '44,403 百万元，同比 +3.8%' },
      { label: '调整后上年同期归母净利润', value: '42,780 百万元' },
      { label: '调整前归母净利润', value: '暂无数据' },
    ],
  },
  '300760.SZ': {
    unit: '元',
    ...PDF.mindray,
    notes: ['只写入 2026-09-30 合并资产负债表。前三季度利润表和经营现金流不用「一图读懂」单季数字推算。'],
    facts: [
      { label: '2026-09-30 负债合计', value: '15,920,383,977.00 元' },
      { label: '2026-09-30 资产总计', value: '62,012,337,818.00 元' },
      { label: '资产负债率', value: '25.67%' },
      { label: '前三季度营业收入', value: '暂无数据' },
      { label: '归母净利润', value: '暂无数据' },
      { label: '扣非归母净利润', value: '暂无数据' },
      { label: '经营活动现金流净额', value: '暂无数据' },
      { label: '基本每股收益', value: '暂无数据' },
    ],
  },
  '002371.SZ': {
    unit: '元',
    ...PDF.naura,
    notes: ['营收、扣非、现金流、每股收益仍待逐项复核，不写入。'],
    facts: [
      { label: '归母净利润', value: '5,391,953,807.41 元' },
      { label: '上年同期归母净利润', value: '5,130,342,602.70 元' },
    ],
  },
  '601899.SH': {
    unit: '元',
    ...PDF.zijin,
    notes: ['只保留合并资产负债表片段。不用总资产减归母权益代替总负债，资产负债率暂无数据。'],
    facts: [
      { label: '2026-09-30 负债和所有者权益总计', value: '153,217,313,437 元' },
      { label: '2026-09-30 所有者权益合计', value: '46,887,233,883 元' },
      { label: '资产负债率', value: '暂无数据' },
    ],
  },
  '600276.SH': {
    ...PDF.hengrui,
    notes: [
      '2026 年前三季度创新药对外许可业务确认收入 27.81 亿元，同比增长 31.12%。',
      '收到对外许可合作首付款及里程碑款现金 43.43 亿元，其中包括 BMS 6 亿美元首付款。',
      '创新药销售收入增速低于年初预期，院内准入进度不及预期，部分较早上市创新产品竞争加剧，预计全年增速仍可能低于年初目标。',
      '营收、利润、现金流、每股收益和资产负债率仍待逐项复核，暂无数据。',
    ],
  },
  '688008.SH': { ...PDF.montage, notes: ['财务数字仍待按原报告逐项提取，暂无数据。'] },
  '600406.SH': { ...PDF.nari, notes: ['财务数字仍待按原报告逐项提取，暂无数据。'] },
}

function row(industryId: string, industry: string, order: number, name: string, code: string, exchange: 'SH' | 'SZ'): FormalSeat {
  const symbol = `${code}.${exchange}`
  const extra = EXTRA[symbol]
  return {
    key: symbol,
    name,
    symbol,
    code,
    industryId,
    industry,
    order,
    unit: extra?.unit ?? null,
    pdfDate: extra?.pdfDate ?? null,
    pdfUrl: extra?.pdfUrl ?? null,
    facts: extra?.facts ?? [],
    notes: extra?.notes ?? [],
  }
}

const TECH = '科技与 AI'
const MEDICINE = '医药与医疗'
const ENERGY = '新能源'
const FINANCE = '金融'
const CONSUMER = '消费'
const RESOURCE = '能源与资源'

const SEATS: FormalSeat[] = [
  row('tech', TECH, 1, '海光信息', '688041', 'SH'),
  row('tech', TECH, 2, '寒武纪', '688256', 'SH'),
  row('tech', TECH, 3, '中芯国际', '688981', 'SH'),
  row('tech', TECH, 4, '北方华创', '002371', 'SZ'),
  row('tech', TECH, 5, '中微公司', '688012', 'SH'),
  row('tech', TECH, 6, '澜起科技', '688008', 'SH'),
  row('tech', TECH, 7, '兆易创新', '603986', 'SH'),
  row('tech', TECH, 8, '工业富联', '601138', 'SH'),
  row('tech', TECH, 9, '中科曙光', '603019', 'SH'),
  row('tech', TECH, 10, '金山办公', '688111', 'SH'),
  row('medicine', MEDICINE, 1, '恒瑞医药', '600276', 'SH'),
  row('medicine', MEDICINE, 2, '药明康德', '603259', 'SH'),
  row('medicine', MEDICINE, 3, '迈瑞医疗', '300760', 'SZ'),
  row('medicine', MEDICINE, 4, '爱尔眼科', '300015', 'SZ'),
  row('medicine', MEDICINE, 5, '智飞生物', '300122', 'SZ'),
  row('medicine', MEDICINE, 6, '云南白药', '000538', 'SZ'),
  row('medicine', MEDICINE, 7, '片仔癀', '600436', 'SH'),
  row('medicine', MEDICINE, 8, '华东医药', '000963', 'SZ'),
  row('medicine', MEDICINE, 9, '凯莱英', '002821', 'SZ'),
  row('medicine', MEDICINE, 10, '科伦药业', '002422', 'SZ'),
  row('new-energy', ENERGY, 1, '宁德时代', '300750', 'SZ'),
  row('new-energy', ENERGY, 2, '比亚迪', '002594', 'SZ'),
  row('new-energy', ENERGY, 3, '阳光电源', '300274', 'SZ'),
  row('new-energy', ENERGY, 4, '隆基绿能', '601012', 'SH'),
  row('new-energy', ENERGY, 5, '亿纬锂能', '300014', 'SZ'),
  row('new-energy', ENERGY, 6, '晶科能源', '688223', 'SH'),
  row('new-energy', ENERGY, 7, '天合光能', '688599', 'SH'),
  row('new-energy', ENERGY, 8, '通威股份', '600438', 'SH'),
  row('new-energy', ENERGY, 9, '国电南瑞', '600406', 'SH'),
  row('new-energy', ENERGY, 10, '大金重工', '002487', 'SZ'),
  row('finance', FINANCE, 1, '招商银行', '600036', 'SH'),
  row('finance', FINANCE, 2, '工商银行', '601398', 'SH'),
  row('finance', FINANCE, 3, '建设银行', '601939', 'SH'),
  row('finance', FINANCE, 4, '中国平安', '601318', 'SH'),
  row('finance', FINANCE, 5, '中国人寿', '601628', 'SH'),
  row('finance', FINANCE, 6, '中国太保', '601601', 'SH'),
  row('finance', FINANCE, 7, '中信证券', '600030', 'SH'),
  row('finance', FINANCE, 8, '国泰海通', '601211', 'SH'),
  row('finance', FINANCE, 9, '东方财富', '300059', 'SZ'),
  row('finance', FINANCE, 10, '宁波银行', '002142', 'SZ'),
  row('consumer', CONSUMER, 1, '贵州茅台', '600519', 'SH'),
  row('consumer', CONSUMER, 2, '五粮液', '000858', 'SZ'),
  row('consumer', CONSUMER, 3, '伊利股份', '600887', 'SH'),
  row('consumer', CONSUMER, 4, '海天味业', '603288', 'SH'),
  row('consumer', CONSUMER, 5, '美的集团', '000333', 'SZ'),
  row('consumer', CONSUMER, 6, '格力电器', '000651', 'SZ'),
  row('consumer', CONSUMER, 7, '海尔智家', '600690', 'SH'),
  row('consumer', CONSUMER, 8, '安井食品', '603345', 'SH'),
  row('consumer', CONSUMER, 9, '泸州老窖', '000568', 'SZ'),
  row('consumer', CONSUMER, 10, '洽洽食品', '002557', 'SZ'),
  row('resources', RESOURCE, 1, '中国海油', '600938', 'SH'),
  row('resources', RESOURCE, 2, '中国石油', '601857', 'SH'),
  row('resources', RESOURCE, 3, '中国石化', '600028', 'SH'),
  row('resources', RESOURCE, 4, '中国神华', '601088', 'SH'),
  row('resources', RESOURCE, 5, '陕西煤业', '601225', 'SH'),
  row('resources', RESOURCE, 6, '紫金矿业', '601899', 'SH'),
  row('resources', RESOURCE, 7, '洛阳钼业', '603993', 'SH'),
  row('resources', RESOURCE, 8, '中国铝业', '601600', 'SH'),
  row('resources', RESOURCE, 9, '北方稀土', '600111', 'SH'),
  row('resources', RESOURCE, 10, '江西铜业', '600362', 'SH'),
]

export function formalIndustryList() {
  return [
    { id: 'tech', name: TECH },
    { id: 'medicine', name: MEDICINE },
    { id: 'new-energy', name: ENERGY },
    { id: 'finance', name: FINANCE },
    { id: 'consumer', name: CONSUMER },
    { id: 'resources', name: RESOURCE },
  ]
}

export function formalSeats(): FormalSeat[] {
  return SEATS
}

export function findFormalSeat(value: string): FormalSeat | undefined {
  if (['601688.sh', '601688', '华泰证券'].includes(value.trim().toLowerCase())) {
    return row('finance', FINANCE, 11, '华泰证券', '601688', 'SH')
  }
  const text = value.trim().toLowerCase()
  if (!text) return undefined
  const code = text.replace(/\.(sh|sz|bj)$/i, '')
  return SEATS.find(
    (seat) =>
      seat.symbol.toLowerCase() === text ||
      seat.code === code ||
      seat.name.toLowerCase() === text ||
      seat.key.toLowerCase() === text,
  )
}
