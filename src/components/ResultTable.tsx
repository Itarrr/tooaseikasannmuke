import { MatchResult, formatYen } from '@/lib/calculator'

type Props = {
  results: MatchResult[]
}

const statusLabel: Record<MatchResult['status'], { label: string; className: string }> = {
  matched: { label: '一致', className: 'bg-green-100 text-green-700' },
  diff:    { label: '差異あり', className: 'bg-red-100 text-red-700' },
  edi_only: { label: 'EDIのみ', className: 'bg-orange-100 text-orange-700' },
  seikyu_only: { label: '請求のみ', className: 'bg-purple-100 text-purple-700' },
}

export default function ResultTable({ results }: Props) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">伝票番号</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">日付</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">商品名</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">産地</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">数量</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">単価</th>
              <th className="text-right px-4 py-3 font-semibold text-blue-700 whitespace-nowrap">EDI金額</th>
              <th className="text-right px-4 py-3 font-semibold text-green-700 whitespace-nowrap">請求金額</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">消費税(8%)</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">差異</th>
              <th className="text-center px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">状態</th>
            </tr>
          </thead>
          <tbody>
            {results.map((row, i) => {
              const isDiff = row.status === 'diff'
              const isEdiOnly = row.status === 'edi_only'
              const isSeikyuOnly = row.status === 'seikyu_only'
              const rowBg = isDiff
                ? 'bg-red-50'
                : isEdiOnly
                ? 'bg-orange-50'
                : isSeikyuOnly
                ? 'bg-purple-50'
                : i % 2 === 0
                ? 'bg-white'
                : 'bg-gray-50'

              const st = statusLabel[row.status]

              return (
                <tr key={row.伝票番号} className={`border-b border-gray-100 ${rowBg}`}>
                  <td className="px-4 py-2.5 font-mono text-xs text-gray-600">{row.伝票番号}</td>
                  <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">{row.日付}</td>
                  <td className="px-4 py-2.5 text-gray-800">
                    {row.商品名_seikyu || row.商品名_edi}
                  </td>
                  <td className="px-4 py-2.5 text-gray-600">{row.産地}</td>
                  <td className="px-4 py-2.5 text-right text-gray-700">{row.数量 || '-'}</td>
                  <td className="px-4 py-2.5 text-right text-gray-700">
                    {row.単価 ? formatYen(row.単価) : '-'}
                  </td>
                  <td className="px-4 py-2.5 text-right text-blue-700 font-medium">
                    {row.edi金額 ? formatYen(row.edi金額) : '-'}
                  </td>
                  <td className="px-4 py-2.5 text-right text-green-700 font-medium">
                    {row.seikyu金額 ? formatYen(row.seikyu金額) : '-'}
                  </td>
                  <td className="px-4 py-2.5 text-right text-gray-600">
                    {row.消費税 ? formatYen(row.消費税) : '-'}
                  </td>
                  <td className={`px-4 py-2.5 text-right font-semibold ${isDiff ? 'text-red-600' : 'text-gray-400'}`}>
                    {row.差異 !== 0 ? (row.差異 > 0 ? '+' : '') + formatYen(row.差異) : '±0'}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${st.className}`}>
                      {st.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {results.length === 0 && (
        <div className="text-center py-12 text-gray-400">結果がありません</div>
      )}
    </div>
  )
}
