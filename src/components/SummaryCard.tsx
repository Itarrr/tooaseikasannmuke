import { Summary, formatYen } from '@/lib/calculator'

type Props = {
  summary: Summary
}

export default function SummaryCard({ summary }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {/* 照合結果 */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="text-xs text-gray-500 mb-1">照合件数</div>
        <div className="text-2xl font-bold text-gray-800">{summary.total件数}<span className="text-sm font-normal ml-1">件</span></div>
        <div className="text-xs mt-2 space-y-0.5">
          <div className="text-green-600">一致: {summary.一致件数}件</div>
          <div className="text-red-600">差異あり: {summary.差異件数}件</div>
          {summary.edi_only件数 > 0 && <div className="text-orange-500">EDIのみ: {summary.edi_only件数}件</div>}
          {summary.seikyu_only件数 > 0 && <div className="text-purple-500">請求のみ: {summary.seikyu_only件数}件</div>}
        </div>
      </div>

      {/* 請求小計 */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="text-xs text-gray-500 mb-1">請求小計（税抜）</div>
        <div className="text-xl font-bold text-gray-800">{formatYen(summary.seikyu合計)}</div>
        <div className="text-xs text-gray-500 mt-2">消費税(8%): {formatYen(summary.消費税合計)}</div>
      </div>

      {/* コンテナ */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="text-xs text-gray-500 mb-1">コンテナ金額</div>
        <div className="text-xl font-bold text-gray-800">{formatYen(summary.コンテナ金額)}</div>
        <div className="text-xs text-gray-500 mt-2">{summary.コンテナ金額 / 700}枚 × ¥700</div>
      </div>

      {/* 請求合計 */}
      <div className="bg-blue-600 rounded-xl p-4 text-white">
        <div className="text-xs text-blue-200 mb-1">請求合計（税込＋コンテナ）</div>
        <div className="text-xl font-bold">{formatYen(summary.請求合計)}</div>
        <div className="text-xs text-blue-200 mt-2">
          {formatYen(summary.seikyu合計)} + {formatYen(summary.消費税合計)} + {formatYen(summary.コンテナ金額)}
        </div>
      </div>
    </div>
  )
}
