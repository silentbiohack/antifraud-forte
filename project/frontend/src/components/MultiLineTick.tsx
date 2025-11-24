import React from 'react'

type Props = { x?: number, y?: number, payload?: { value: string }, fontSize?: number, maxLines?: number, wordsPerLine?: number }

const MultiLineTick: React.FC<Props> = ({ x = 0, y = 0, payload, fontSize = 11, maxLines = 3, wordsPerLine = 2 }) => {
  const raw = String(payload?.value ?? '')
  const words = raw.replace(/[_]/g, ' ').split(/\s+/).filter(Boolean)
  const lines: string[] = []
  for (let i = 0; i < words.length; i += wordsPerLine) {
    lines.push(words.slice(i, i + wordsPerLine).join(' '))
    if (lines.length === maxLines - 1 && i + wordsPerLine < words.length && words.length / wordsPerLine > maxLines) {
      lines.push(words.slice(i + wordsPerLine).join(' '))
      break
    }
  }
  return (
    <text x={x} y={y} textAnchor="middle" fill="#555" fontSize={fontSize}>
      {lines.map((line, idx) => (
        <tspan key={idx} x={x} dy={idx === 0 ? 12 : 12}>{line}</tspan>
      ))}
    </text>
  )
}

export default MultiLineTick