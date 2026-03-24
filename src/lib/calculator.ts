export type MatchResult = {
  伝票番号: string
  日付: string
  商品名_edi: string
  商品名_seikyu: string
  産地: string
  数量: number
  単価: number
  edi金額: number
  seikyu金額: number
  差異: number
  消費税: number
  status: 'matched' | 'diff' | 'edi_only' | 'seikyu_only'
}

export type Summary = {
  total件数: number
  一致件数: number
  差異件数: number
  edi_only件数: number
  seikyu_only件数: number
  seikyu合計: number
  消費税合計: number
  コンテナ金額: number
  請求合計: number
}

export type ColumnConfig = {
  edi: {
    伝票番号: string
    金額: string
    商品名: string
  }
  seikyu: {
    伝票番号: string
    単価: string
    数量: string
    商品名: string
    産地: string
    日付: string
  }
  コンテナ枚数: number
}

function parseNum(val: string | undefined): number {
  if (!val) return 0
  return parseFloat(val.replace(/,/g, '').replace(/[^\d.-]/g, '')) || 0
}

export function calculate(
  ediData: Record<string, string>[],
  seikyuData: Record<string, string>[],
  config: ColumnConfig
): { results: MatchResult[]; summary: Summary } {
  const ediMap = new Map<string, Record<string, string>>()
  for (const row of ediData) {
    const key = row[config.edi.伝票番号]?.trim()
    if (key) ediMap.set(key, row)
  }

  const seikyuMap = new Map<string, Record<string, string>>()
  for (const row of seikyuData) {
    const key = row[config.seikyu.伝票番号]?.trim()
    if (key) seikyuMap.set(key, row)
  }

  const allKeys = new Set([...ediMap.keys(), ...seikyuMap.keys()])
  const results: MatchResult[] = []

  for (const key of allKeys) {
    const edi = ediMap.get(key)
    const seikyu = seikyuMap.get(key)

    const edi金額 = edi ? parseNum(edi[config.edi.金額]) : 0
    const 単価 = seikyu ? parseNum(seikyu[config.seikyu.単価]) : 0
    const 数量 = seikyu ? parseNum(seikyu[config.seikyu.数量]) : 0
    const seikyu金額 = 単価 * 数量
    const 差異 = seikyu金額 - edi金額
    // 消費税：切り捨て
    const 消費税 = Math.floor(seikyu金額 * 0.08)

    let status: MatchResult['status']
    if (!edi) status = 'seikyu_only'
    else if (!seikyu) status = 'edi_only'
    else if (Math.abs(差異) > 0) status = 'diff'
    else status = 'matched'

    results.push({
      伝票番号: key,
      日付: seikyu?.[config.seikyu.日付] ?? '',
      商品名_edi: edi?.[config.edi.商品名] ?? '',
      商品名_seikyu: seikyu?.[config.seikyu.商品名] ?? '',
      産地: seikyu?.[config.seikyu.産地] ?? '',
      数量,
      単価,
      edi金額,
      seikyu金額,
      差異,
      消費税,
      status,
    })
  }

  // 伝票番号でソート
  results.sort((a, b) => a.伝票番号.localeCompare(b.伝票番号, 'ja'))

  const summary = calcSummary(results, config.コンテナ枚数)

  return { results, summary }
}

function calcSummary(results: MatchResult[], コンテナ枚数: number): Summary {
  const total件数 = results.length
  const 一致件数 = results.filter((r) => r.status === 'matched').length
  const 差異件数 = results.filter((r) => r.status === 'diff').length
  const edi_only件数 = results.filter((r) => r.status === 'edi_only').length
  const seikyu_only件数 = results.filter((r) => r.status === 'seikyu_only').length
  const seikyu合計 = results.reduce((sum, r) => sum + r.seikyu金額, 0)
  const 消費税合計 = results.reduce((sum, r) => sum + r.消費税, 0)
  const コンテナ金額 = コンテナ枚数 * 700
  const 請求合計 = seikyu合計 + 消費税合計 + コンテナ金額

  return {
    total件数,
    一致件数,
    差異件数,
    edi_only件数,
    seikyu_only件数,
    seikyu合計,
    消費税合計,
    コンテナ金額,
    請求合計,
  }
}

export function formatYen(num: number): string {
  return '¥' + num.toLocaleString('ja-JP')
}
