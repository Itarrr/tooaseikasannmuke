'use client'

type SelectProps = {
  label: string
  value: string
  options: string[]
  onChange: (val: string) => void
  required?: boolean
}

function ColSelect({ label, value, options, onChange, required }: SelectProps) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium text-gray-700 w-28 shrink-0">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">-- 列を選択 --</option>
        {options.map((h) => (
          <option key={h} value={h}>{h}</option>
        ))}
      </select>
    </div>
  )
}

type Props = {
  ediHeaders: string[]
  seikyuHeaders: string[]
  ediCols: { 伝票番号: string; 金額: string; 商品名: string }
  seikyuCols: { 伝票番号: string; 単価: string; 数量: string; 商品名: string; 産地: string; 日付: string }
  コンテナ枚数: number
  onEdiChange: (key: string, val: string) => void
  onSeikyuChange: (key: string, val: string) => void
  onコンテナChange: (val: number) => void
}

export default function ColumnSelector({
  ediHeaders,
  seikyuHeaders,
  ediCols,
  seikyuCols,
  コンテナ枚数,
  onEdiChange,
  onSeikyuChange,
  onコンテナChange,
}: Props) {
  return (
    <div className="space-y-6">
      {/* みしまやEDI CSV */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded">EDI</span>
          みしまやEDI CSV の列設定
        </h3>
        <div className="space-y-3">
          <ColSelect label="伝票番号" required value={ediCols.伝票番号} options={ediHeaders} onChange={(v) => onEdiChange('伝票番号', v)} />
          <ColSelect label="金額（税抜）" required value={ediCols.金額} options={ediHeaders} onChange={(v) => onEdiChange('金額', v)} />
          <ColSelect label="商品名" value={ediCols.商品名} options={ediHeaders} onChange={(v) => onEdiChange('商品名', v)} />
        </div>
      </div>

      {/* 当方請求 CSV */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded">請求</span>
          当方請求 CSV の列設定
        </h3>
        <div className="space-y-3">
          <ColSelect label="伝票番号" required value={seikyuCols.伝票番号} options={seikyuHeaders} onChange={(v) => onSeikyuChange('伝票番号', v)} />
          <ColSelect label="単価" required value={seikyuCols.単価} options={seikyuHeaders} onChange={(v) => onSeikyuChange('単価', v)} />
          <ColSelect label="数量" required value={seikyuCols.数量} options={seikyuHeaders} onChange={(v) => onSeikyuChange('数量', v)} />
          <ColSelect label="商品名" value={seikyuCols.商品名} options={seikyuHeaders} onChange={(v) => onSeikyuChange('商品名', v)} />
          <ColSelect label="産地" value={seikyuCols.産地} options={seikyuHeaders} onChange={(v) => onSeikyuChange('産地', v)} />
          <ColSelect label="日付" value={seikyuCols.日付} options={seikyuHeaders} onChange={(v) => onSeikyuChange('日付', v)} />
        </div>
      </div>

      {/* コンテナ枚数 */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded">手入力</span>
          コンテナ枚数
        </h3>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 w-28 shrink-0">枚数</label>
          <input
            type="number"
            min="0"
            value={コンテナ枚数}
            onChange={(e) => onコンテナChange(parseInt(e.target.value) || 0)}
            className="w-32 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-sm text-gray-500">枚 × ¥700 = <strong>¥{(コンテナ枚数 * 700).toLocaleString()}</strong></span>
        </div>
      </div>
    </div>
  )
}
