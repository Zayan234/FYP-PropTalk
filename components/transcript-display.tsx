"use client"

import { Button } from "@/components/ui/button"
import { useState } from "react"

interface TranscriptDisplayProps {
  transcript: string
  isLoading: boolean
  error: string
  onClear: () => void
}

export default function TranscriptDisplay({ transcript, isLoading, error, onClear }: TranscriptDisplayProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(transcript)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground mb-2">Transcribed Text</h2>
        <p className="text-sm text-muted-foreground">This text will be sent to our AI model for response generation</p>
      </div>

      {/* Transcript box */}
      <div className="bg-background border border-border rounded-lg p-6 mb-6 min-h-32">
        <p className="text-foreground text-lg leading-relaxed whitespace-pre-wrap">{transcript}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-background border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground mb-1">Character Count</p>
          <p className="text-2xl font-bold text-primary">{transcript.length}</p>
        </div>
        <div className="bg-background border border-border rounded-lg p-4">
          <p className="text-xs text-muted-foreground mb-1">Word Count</p>
          <p className="text-2xl font-bold text-accent">{transcript.split(/\s+/).filter((w) => w.length > 0).length}</p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3">
        <Button
          onClick={handleCopy}
          className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground px-4 py-2 rounded-lg transition-all"
        >
          {copied ? "✓ Copied" : "Copy Text"}
        </Button>
        <Button
          onClick={onClear}
          className="flex-1 bg-muted hover:bg-muted/80 text-muted-foreground px-4 py-2 rounded-lg transition-all"
        >
          Clear
        </Button>
      </div>

      {/* Info */}
      <p className="text-xs text-muted-foreground mt-4 text-center">
        Ready to send this text to the AI model for response generation
      </p>
    </div>
  )
}
