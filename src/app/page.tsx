'use client'

import { useState } from 'react'
import FileUpload from '@/components/FileUpload'
import ColumnSelector from '@/components/ColumnSelector'
import ResultTable from '@/components/ResultTable'
import SummaryCard from '@/components/SummaryCard'
import { parseCSVFile, CsvData } from '@/lib/csvParser'
import { calculate, MatchResult, Summary, ColumnConfig } from '@/lib/calculator'

type Step = 1 | 2 | 3

// 列名の自動推定
function guessCol(headers: string[], candidates: string[]): string {
  for (const c of candidates) {
    const found = headers.find((h) => h.includes(c) || h === c)
    if (found) return found
  }
  return ''
}

export default function Home() {
  const [step, setStep] = useState<Step>(1)
  const [loading, setLoading] = useState(false)

  // ファイル＆パース結果
  const [ediFile, setEdiFile] = useState<File | null>(null)
  const [seikyuFile, setSeikyuFile] = useState<File | null>(null)
  const [ediCsv, setEdiCsv] = useState<CsvData | null>(null)
  const [seikyuCsv, setSeikyuCsv] = useState<CsvData | null>(null)

  // 列設定
  const [ediCols, setEdiCols] = useState({ 伝票番号: '', 金額: '', 商品名: '' })
  const [seikyuCols, setSeikyuCols] = useState({ 伝票番号: '', 単価: '', 数量: '', 商品名: '', 産地: '', 日付: '' })
  const [コンテナ枚数, setコンテナ枚数] = useState(0)

  // 結果
  const [results, setResults] = useState<MatchResult[]>([])
  const [summary, setSummary] = useState<Summary | null>(null)

  // エラー
  const [error, setError] = useState('')

  // Step1: ファイルアップロード → パース → Step2へ
  const handleUpload = async () => {
    if (!ediFile || !seikyuFile) {
      setError('両方のCSVファイルを選択してください')
      return
    }
    setError('')
    setLoading(true)
    try {
      const [edi, seikyu] = await Promise.all([
        parseCSVFile(ediFile),
        parseCSVFile(seikyuFile),
      ])
      setEdiCsv(edi)
      setSeikyuCsv(seikyu)

      // 列名を自動推定
      setEdiCols({
        伝票番号: guessCol(edi.headers, ['伝票番号', '伝票', 'No', 'no', 'ID']),
        金額: guessCol(edi.headers, ['金額', '仕入金額', '売上金額', '合計']),
        商品名: guessCol(edi.headers, ['商品名', '商品', '品名', '品目']),
      })
      setSeikyuCols({
        伝票番号: guessCol(seikyu.headers, ['伝票番号', '伝票', 'No', 'no', 'ID']),
        単価: guessCol(seikyu.headers, ['単価', '売単価', '価格']),
        数量: guessCol(seikyu.headers, ['数量', '個数', 'ケース数', '箱数']),
        商品名: guessCol(seikyu.headers, ['商品名', '商品', '品名', '品目']),
        産地: guessCol(seikyu.headers, ['産地', '原産地', '生産地']),
        日付: guessCol(seikyu.headers, ['日付', '日', '納品日', '伝票日付', '取引日']),
      })

      setStep(2)
    } catch (e) {
      setError('CSVの読み込みに失敗しました。ファイル形式を確認してください。')
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  // Step2: 照合実行 → Step3へ
  const handleCalculate = () => {
    if (!ediCsv || !seikyuCsv) return
    if (!ediCols.伝票番号 || !ediCols.金額) {
      setError('EDI CSVの「伝票番号」と「金額」列を選択してください')
      return
    }
    if (!seikyuCols.伝票番号 || !seikyuCols.単価 || !seikyuCols.数量) {
      setError('請求CSVの「伝票番号」「単価」「数量」列を選択してください')
      return
    }
    setError('')

    const config: ColumnConfig = {
      edi: ediCols,
      seikyu: seikyuCols,
      コンテナ枚数,
    }

    const { results: r, summary: s } = calculate(ediCsv.data, seikyuCsv.data, config)
    setResults(r)
    setSummary(s)
    setStep(3)
  }

  const reset = () => {
    setStep(1)
    setEdiFile(null)
    setSeikyuFile(null)
    setEdiCsv(null)
    setSeikyuCsv(null)
    setResults([])
    setSummary(null)
    setError('')
  }

  const canUpload = ediFile && seikyuFile

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* ヘッダー */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">東亜青果 請求照合システム</h1>
        <p className="text-gray-500 mt-1 text-sm">みしまやEDI × 当方請求CSV の自動照合・計算ツール</p>
      </div>

      {/* ステップインジケーター */}
      <div className="flex items-center gap-2 mb-8">
        {(['1', '2', '3'] as const).map((s, i) => {
          const labels = ['ファイルアップロード', '列の設定', '照合結果']
          const active = step === Number(s)
          const done = step > Number(s)
          return (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                active ? 'bg-blue-600 text-white' : done ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
              }`}>
                <span>{done ? '✓' : s}</span>
                <span className="hidden sm:inline">{labels[i]}</span>
              </div>
              {i < 2 && <div className="w-6 h-px bg-gray-300" />}
            </div>
          )
        })}
      </div>

      {/* エラー */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Step 1: ファイルアップロード */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FileUpload
              label="みしまやEDI CSV"
              description="761.お買い上げ速報.CSV"
              file={ediFile}
              onFileSelect={setEdiFile}
            />
            <FileUpload
              label="当方請求 CSV"
              description="東亜青果作成の請求ファイル"
              file={seikyuFile}
              onFileSelect={setSeikyuFile}
            />
          </div>
          <button
            onClick={handleUpload}
            disabled={!canUpload || loading}
            className="w-full py-3 rounded-xl font-semibold text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-blue-600 hover:bg-blue-700"
          >
            {loading ? '読み込み中...' : '次へ → 列を設定する'}
          </button>
        </div>
      )}

      {/* Step 2: 列設定 */}
      {step === 2 && ediCsv && seikyuCsv && (
        <div className="space-y-6">
          {/* CSVプレビュー */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-xs font-semibold text-blue-700 mb-1">EDI CSV 列一覧 ({ediCsv.data.length}行)</div>
              <div className="text-xs text-blue-600 flex flex-wrap gap-1">
                {ediCsv.headers.map((h) => (
                  <span key={h} className="bg-blue-100 px-1.5 py-0.5 rounded">{h}</span>
                ))}
              </div>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="text-xs font-semibold text-green-700 mb-1">請求 CSV 列一覧 ({seikyuCsv.data.length}行)</div>
              <div className="text-xs text-green-600 flex flex-wrap gap-1">
                {seikyuCsv.headers.map((h) => (
                  <span key={h} className="bg-green-100 px-1.5 py-0.5 rounded">{h}</span>
                ))}
              </div>
            </div>
          </div>

          <ColumnSelector
            ediHeaders={ediCsv.headers}
            seikyuHeaders={seikyuCsv.headers}
            ediCols={ediCols}
            seikyuCols={seikyuCols}
            コンテナ枚数={コンテナ枚数}
            onEdiChange={(k, v) => setEdiCols((prev) => ({ ...prev, [k]: v }))}
            onSeikyuChange={(k, v) => setSeikyuCols((prev) => ({ ...prev, [k]: v }))}
            onコンテナChange={setコンテナ枚数}
          />

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="px-6 py-3 rounded-xl font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              戻る
            </button>
            <button
              onClick={handleCalculate}
              className="flex-1 py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              照合を実行する
            </button>
          </div>
        </div>
      )}

      {/* Step 3: 結果 */}
      {step === 3 && summary && (
        <div className="space-y-4">
          <SummaryCard summary={summary} />

          {/* フィルター */}
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">
              照合結果 <span className="text-gray-400 font-normal text-sm">({results.length}件)</span>
            </h2>
            <div className="flex gap-2">
              <button
                onClick={reset}
                className="text-sm px-4 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                最初からやり直す
              </button>
            </div>
          </div>

          <ResultTable results={results} />

          {/* 差異がある場合の注意 */}
          {summary.差異件数 > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
              <strong>{summary.差異件数}件</strong>の差異があります。赤行を確認してください。
            </div>
          )}
        </div>
      )}
    </div>
  )
}
