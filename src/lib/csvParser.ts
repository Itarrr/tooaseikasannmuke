import Papa from 'papaparse'

export type CsvData = {
  headers: string[]
  data: Record<string, string>[]
}

export async function parseCSVFile(file: File): Promise<CsvData> {
  const buffer = await file.arrayBuffer()

  let text: string
  try {
    // まずUTF-8で試みる
    const decoder = new TextDecoder('utf-8', { fatal: true })
    text = decoder.decode(buffer)
  } catch {
    // 失敗したらShift-JIS（みしまやEDIはShift-JISが多い）
    const decoder = new TextDecoder('shift-jis')
    text = decoder.decode(buffer)
  }

  // BOM除去
  const cleanText = text.replace(/^\uFEFF/, '')

  const result = Papa.parse<Record<string, string>>(cleanText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => header.trim(),
    transform: (value: string) => value.trim(),
  })

  return {
    headers: result.meta.fields ?? [],
    data: result.data,
  }
}
