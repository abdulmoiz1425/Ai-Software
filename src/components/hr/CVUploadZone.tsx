'use client'

import { useState, useRef, useCallback, DragEvent, ChangeEvent } from 'react'
import { Upload, CheckCircle, X, Loader2, AlertCircle, Brain, FileText } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ScoreBadge } from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import type { Candidate } from '@/types'

interface QueueItem {
  id:       string
  file:     File
  name:     string
  sizeMb:   number
  status:   'processing' | 'scored' | 'error'
  progress: number
  score?:   number
  error?:   string
}

interface Props {
  selectedJobId:       string
  selectedJobTitle:    string
  onCandidateScreened?: (candidate: Candidate) => void
}

export function CVUploadZone({ selectedJobId, selectedJobTitle, onCandidateScreened }: Props) {
  const [isDragging, setIsDragging] = useState(false)
  const [queue, setQueue]           = useState<QueueItem[]>([])
  const inputRef                    = useRef<HTMLInputElement>(null)

  const setItemStatus = useCallback(
    (id: string, patch: Partial<QueueItem>) =>
      setQueue(prev => prev.map(f => f.id === id ? { ...f, ...patch } : f)),
    []
  )

  const processFile = useCallback(async (item: QueueItem) => {
    if (!selectedJobId) {
      setItemStatus(item.id, { status: 'error', error: 'No job selected' })
      return
    }

    // Animate progress to 80 % while waiting for AI
    const progressTick = setInterval(() => {
      setQueue(prev => prev.map(f => {
        if (f.id !== item.id || f.status !== 'processing') return f
        const next = Math.min(f.progress + 3, 82)
        return { ...f, progress: next }
      }))
    }, 120)

    try {
      const form = new FormData()
      form.append('file',  item.file)
      form.append('jobId', selectedJobId)

      const res  = await fetch('/api/hr/screening', { method: 'POST', body: form })
      const data = await res.json()

      clearInterval(progressTick)

      if (!res.ok || !data.success) {
        setItemStatus(item.id, {
          status: 'error',
          error:  data.error ?? 'Screening failed',
        })
        return
      }

      const candidate = data.data as Candidate
      setItemStatus(item.id, { status: 'scored', progress: 100, score: candidate.aiScore })
      onCandidateScreened?.(candidate)
    } catch (e) {
      clearInterval(progressTick)
      setItemStatus(item.id, {
        status: 'error',
        error:  e instanceof Error ? e.message : 'Network error',
      })
    }
  }, [selectedJobId, setItemStatus, onCandidateScreened])

  const addFiles = useCallback((files: File[]) => {
    const valid = files.filter(f => f.name.toLowerCase().endsWith('.pdf'))
    if (!valid.length) return

    const newItems: QueueItem[] = valid.map(f => ({
      id:       Math.random().toString(36).slice(2),
      file:     f,
      name:     f.name,
      sizeMb:   parseFloat((f.size / 1048576).toFixed(2)),
      status:   'processing',
      progress: 0,
    }))

    setQueue(prev => [...prev, ...newItems])
    newItems.forEach(item => processFile(item))
  }, [processFile])

  const onDrop       = useCallback((e: DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    addFiles(Array.from(e.dataTransfer.files))
  }, [addFiles])
  const onDragOver   = (e: DragEvent) => { e.preventDefault(); setIsDragging(true)  }
  const onDragLeave  = () => setIsDragging(false)
  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(Array.from(e.target.files))
    e.target.value = ''
  }

  const remove = (id: string) => setQueue(prev => prev.filter(f => f.id !== id))

  const scoredCount     = queue.filter(f => f.status === 'scored').length
  const processingCount = queue.filter(f => f.status === 'processing').length

  return (
    <div className="space-y-5">

      {/* ── Drop zone ── */}
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'relative flex flex-col items-center justify-center gap-6 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 py-16 px-10 text-center overflow-hidden',
          isDragging ? 'scale-[1.01]' : 'hover:opacity-90'
        )}
        style={{
          borderColor: isDragging ? 'var(--accent)' : 'rgba(255,255,255,0.12)',
          background:  isDragging
            ? 'radial-gradient(ellipse at 50% 50%, rgba(96,165,250,0.12) 0%, rgba(99,102,241,0.06) 60%, transparent 100%)'
            : 'radial-gradient(ellipse at 50% 100%, rgba(99,102,241,0.05) 0%, transparent 60%)',
        }}>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={onInputChange}
        />

        {/* Subtle grid overlay */}
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            opacity: isDragging ? 1 : 0.5,
          }} />

        {/* Upload icon */}
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{
              background:  isDragging ? 'rgba(96,165,250,0.20)' : 'var(--accent-light)',
              color:       'var(--accent)',
              border:      `1px solid ${isDragging ? 'rgba(96,165,250,0.50)' : 'rgba(99,102,241,0.20)'}`,
              boxShadow:   isDragging ? '0 0 32px rgba(96,165,250,0.30)' : '0 0 20px rgba(99,102,241,0.12)',
              transition:  'all 0.2s',
            }}>
            <Upload size={25} />
          </div>
          {isDragging && (
            <div className="absolute -inset-3 rounded-3xl border-2 animate-ping opacity-30"
              style={{ borderColor: 'var(--accent)' }} />
          )}
        </div>

        <div className="relative">
          <p className="text-[16px] font-black mb-1.5" style={{ color: 'var(--foreground)' }}>
            {isDragging ? 'Release to upload' : 'Drag & drop CVs here'}
          </p>
          <p className="text-[13.5px]" style={{ color: 'var(--muted)' }}>
            PDF only · Up to 50 files at once · 10 MB max each
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={e => { e.stopPropagation(); inputRef.current?.click() }}>
          Browse Files
        </Button>

        {/* "Screening for" badge */}
        {selectedJobTitle && (
          <div className="absolute top-4 right-4 flex items-center gap-1.5 text-[11.5px] px-3.5 py-2 rounded-xl font-semibold"
            style={{
              background: 'var(--accent-light)',
              color:      'var(--accent)',
              border:     '1px solid rgba(99,102,241,0.20)',
            }}>
            <Brain size={25} />
            {selectedJobTitle}
          </div>
        )}
      </div>

      {/* ── Progress summary ── */}
      {queue.length > 0 && (
        <div className="flex items-center gap-6 px-2">
          <span className="text-[13px] font-semibold" style={{ color: 'var(--muted)' }}>
            {queue.length} file{queue.length !== 1 ? 's' : ''} queued
          </span>
          {processingCount > 0 && (
            <span className="flex items-center gap-2 text-[13px] font-semibold"
              style={{ color: 'var(--warning)' }}>
              <Loader2 size={25} className="animate-spin" />
              {processingCount} processing…
            </span>
          )}
          {scoredCount > 0 && (
            <span className="flex items-center gap-2 text-[13px] font-semibold"
              style={{ color: 'var(--success)' }}>
              <CheckCircle size={25} />
              {scoredCount} scored
            </span>
          )}
        </div>
      )}

      {/* ── File queue ── */}
      {queue.length > 0 && (
        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
          {queue.map(file => {
            const isError = file.status === 'error'
            const isDone  = file.status === 'scored'
            const statusColor = isDone ? 'var(--success)' : isError ? 'var(--danger)' : 'var(--accent)'
            const statusBg    = isDone ? 'var(--success-light)' : isError ? 'var(--danger-light)' : 'var(--accent-light)'

            return (
              <div key={file.id} className="glass-sm flex items-center gap-4 px-5 py-5">

                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: statusBg, color: statusColor }}>
                  {isDone    ? <CheckCircle size={25} />
                    : isError ? <AlertCircle size={25} />
                    : <Brain size={25} className="animate-pulse" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText size={25} style={{ color: 'var(--muted)', flexShrink: 0 }} />
                      <p className="text-[13.5px] font-semibold truncate" style={{ color: 'var(--foreground)' }}>
                        {file.name}
                      </p>
                    </div>
                    {isDone && file.score !== undefined
                      ? <ScoreBadge score={file.score} />
                      : <span className="text-[12px] shrink-0" style={{ color: 'var(--muted)' }}>
                          {file.sizeMb} MB
                        </span>
                    }
                  </div>

                  <div className="h-2.5 rounded-full overflow-hidden mb-2" style={{ background: 'var(--muted-bg)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width:      `${file.progress}%`,
                        background: isDone
                          ? 'linear-gradient(90deg, var(--success), #6ee7b7)'
                          : isError
                          ? 'var(--danger)'
                          : 'linear-gradient(90deg, var(--accent), #93c5fd)',
                      }}
                    />
                  </div>

                  <p className="text-[12px]" style={{ color: isError ? 'var(--danger)' : 'var(--muted)' }}>
                    {file.status === 'processing' ? `AI Screening… ${file.progress}%`
                      : isDone  ? 'AI screening complete ✓'
                      : (file.error ?? 'Processing error')}
                  </p>
                </div>

                <button onClick={() => remove(file.id)}
                  className="shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-opacity hover:opacity-60"
                  style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--muted)' }}>
                  <X size={25} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
