'use client'

import { useRef, useState } from 'react'

type Props = {
  label: string
  description: string
  file: File | null
  onFileSelect: (file: File) => void
}

export default function FileUpload({ label, description, file, onFileSelect }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) onFileSelect(dropped)
  }

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
        dragging
          ? 'border-blue-500 bg-blue-50'
          : file
          ? 'border-green-400 bg-green-50'
          : 'border-gray-300 bg-white hover:border-blue-400 hover:bg-blue-50'
      }`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onFileSelect(f)
        }}
      />

      {file ? (
        <div>
          <div className="text-green-600 text-2xl mb-1">✓</div>
          <div className="font-semibold text-green-700">{file.name}</div>
          <div className="text-sm text-gray-500 mt-1">クリックして変更</div>
        </div>
      ) : (
        <div>
          <div className="text-gray-400 text-3xl mb-2">📄</div>
          <div className="font-semibold text-gray-700">{label}</div>
          <div className="text-sm text-gray-500 mt-1">{description}</div>
          <div className="text-xs text-gray-400 mt-2">クリックまたはドラッグ＆ドロップ</div>
        </div>
      )}
    </div>
  )
}
