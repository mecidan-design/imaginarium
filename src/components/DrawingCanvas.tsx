import React, { useEffect, useRef, useState } from 'react'

interface DrawingCanvasProps {
  initialDataUrl?: string
  onChange: (dataUrl: string) => void
}

const PALETTE = [
  '#2B1C12', // ink
  '#D9814C', // starter terracotta
  '#8FA373', // character sage
  '#E0AE42', // object honey
  '#9279B4', // phrase lavender
  '#667A8E', // twist slate
  '#C94A5A', // rose
  '#2B7A78', // teal
  '#FFFFFF', // eraser / white
]

export function DrawingCanvas({ initialDataUrl, onChange }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [color, setColor] = useState(PALETTE[0])
  const [brushSize, setBrushSize] = useState(4)
  const [mode, setMode] = useState<'scene' | 'cover'>('scene')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#FFFDF8'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    if (initialDataUrl) {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      }
      img.src = initialDataUrl
    }
  }, []) // initialize once on mount

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    canvas.setPointerCapture(e.pointerId)
    const pt = getPoint(e)
    ctx.beginPath()
    ctx.moveTo(pt.x, pt.y)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = color
    ctx.lineWidth = color === '#FFFFFF' ? brushSize * 3 : brushSize
    setDrawing(true)
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing) return
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const pt = getPoint(e)
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
  }

  function handlePointerUp() {
    if (!drawing) return
    setDrawing(false)
    const canvas = canvasRef.current
    if (canvas) {
      onChange(canvas.toDataURL('image/png'))
    }
  }

  function clearCanvas() {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.fillStyle = '#FFFDF8'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    onChange('')
  }

  function downloadSketch() {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'imaginarium-sketch.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="storybook-surface rounded-3xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎨</span>
          <h3 className="font-display text-lg text-ink">Story Sketch Pad</h3>
        </div>
        <div className="inline-flex rounded-full bg-paper-100 border border-paper-300 p-0.5 text-xs font-body font-extrabold">
          <button
            type="button"
            onClick={() => setMode('scene')}
            className={`px-3 py-1 rounded-full transition-colors ${
              mode === 'scene' ? 'bg-deck-state text-white' : 'text-ink-muted'
            }`}
          >
            Scene
          </button>
          <button
            type="button"
            onClick={() => setMode('cover')}
            className={`px-3 py-1 rounded-full transition-colors ${
              mode === 'cover' ? 'bg-deck-state text-white' : 'text-ink-muted'
            }`}
          >
            Book Cover Variant
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {PALETTE.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={c === '#FFFFFF' ? 'Eraser' : `Color ${c}`}
              title={c === '#FFFFFF' ? 'Eraser' : c}
              className={`w-7 h-7 rounded-full border-2 transition-transform ${
                color === c ? 'scale-115 ring-2 ring-machine-orange ring-offset-1' : 'border-paper-300'
              }`}
              style={{ backgroundColor: c }}
            >
              {c === '#FFFFFF' && <span className="text-[0.65rem]">🧽</span>}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-body font-bold text-ink-muted flex items-center gap-1.5">
            Size
            <input
              type="range"
              min={2}
              max={16}
              value={brushSize}
              onChange={e => setBrushSize(Number(e.target.value))}
              className="w-20 accent-deck-state"
            />
          </label>
          <button
            type="button"
            onClick={clearCanvas}
            className="px-2.5 py-1 rounded-full text-xs font-body font-extrabold bg-paper-200 hover:bg-paper-300 text-ink"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={downloadSketch}
            className="px-2.5 py-1 rounded-full text-xs font-body font-extrabold bg-paper-200 hover:bg-paper-300 text-ink"
          >
            💾 PNG
          </button>
        </div>
      </div>

      {/* Drawing Canvas */}
      <div
        className={`relative rounded-2xl border-2 border-paper-300 overflow-hidden bg-[#FFFDF8] shadow-inner ${
          mode === 'cover' ? 'max-w-sm mx-auto w-full' : 'w-full'
        }`}
      >
        {mode === 'cover' && (
          <div className="pointer-events-none absolute inset-x-4 top-3 border-b border-dashed border-paper-300 pb-1 text-center text-[0.68rem] font-body font-extrabold uppercase tracking-widest text-ink-muted/60">
            Book Cover Title Area
          </div>
        )}
        <canvas
          ref={canvasRef}
          width={800}
          height={mode === 'cover' ? 560 : 420}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-auto touch-none cursor-crosshair block"
        />
      </div>
    </div>
  )
}
