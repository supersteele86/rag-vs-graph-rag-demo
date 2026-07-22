import React from 'react'

interface QueryInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isLoading: boolean
}

export function QueryInput({ value, onChange, onSubmit, isLoading }: QueryInputProps) {
  const isEmpty = value.trim().length === 0

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !isEmpty && !isLoading) {
      onSubmit()
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <textarea
        className="w-full rounded-lg border border-gray-300 bg-white p-3 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
        rows={3}
        placeholder="Ask a question about the corpus..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">{value.length}/2000</span>
        <button
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isEmpty || isLoading || value.length > 2000}
          onClick={onSubmit}
        >
          {isLoading ? 'Running…' : 'Submit'}
        </button>
      </div>
    </div>
  )
}
