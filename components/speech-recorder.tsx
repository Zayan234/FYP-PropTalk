"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"

interface SpeechRecorderProps {
  onTranscriptUpdate: (text: string) => void
  onLoadingChange: (loading: boolean) => void
  onError: (error: string) => void
}

export default function SpeechRecorder({ onTranscriptUpdate, onLoadingChange, onError }: SpeechRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const SILENCE_THRESHOLD = 25  // Lower threshold = more sensitive
  const SILENCE_DURATION = 2000 // 2 seconds of silence to stop recording

  useEffect(() => {
    return () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current)
      }
    }
  }, [])

  const detectSilence = () => {
    if (!analyserRef.current) return false

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
    analyserRef.current.getByteFrequencyData(dataArray)

    const average = dataArray.reduce((a, b) => a + b) / dataArray.length
    return average < SILENCE_THRESHOLD
  }

  const startRecording = async () => {
    try {
      onError("")
      // Request high-quality audio with specific constraints
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 48000,
          sampleSize: 16,
          channelCount: 1
        }
      })
      streamRef.current = stream

      // Setup audio context for silence detection
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      analyserRef.current = audioContextRef.current.createAnalyser()
      const source = audioContextRef.current.createMediaStreamSource(stream)
      source.connect(analyserRef.current)

      // Try different audio formats for better compatibility
      let options: MediaRecorderOptions = { audioBitsPerSecond: 128000 }

      // Try to use the best available format
      if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
        options.mimeType = 'audio/webm;codecs=opus'
      } else if (MediaRecorder.isTypeSupported('audio/webm')) {
        options.mimeType = 'audio/webm'
      } else if (MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')) {
        options.mimeType = 'audio/ogg;codecs=opus'
      }

      console.log('[v0] Using audio format:', options.mimeType)

      const mediaRecorder = new MediaRecorder(stream, options)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
          console.log('[v0] Audio chunk received:', event.data.size, 'bytes')
        }
      }

      // Request data every 100ms for smoother recording
      mediaRecorder.start(100)
      setIsRecording(true)
      console.log('[v0] Recording started with format:', options.mimeType)

      // Start silence detection
      const checkSilence = () => {
        if (detectSilence()) {
          if (silenceTimeoutRef.current) clearTimeout(silenceTimeoutRef.current)
          silenceTimeoutRef.current = setTimeout(() => {
            if (isRecording) {
              stopRecording()
            }
          }, SILENCE_DURATION)
        } else {
          if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current)
            silenceTimeoutRef.current = null
          }
        }

        if (mediaRecorderRef.current?.state === "recording") {
          requestAnimationFrame(checkSilence)
        }
      }

      checkSilence()
    } catch (err) {
      onError("Microphone access denied. Please allow microphone access to use this feature.")
      console.error("Error accessing microphone:", err)
    }
  }

  const stopRecording = async () => {
    if (!mediaRecorderRef.current) return

    setIsRecording(false)
    setIsProcessing(true)
    onLoadingChange(true)

    mediaRecorderRef.current.stop()

    mediaRecorderRef.current.onstop = async () => {
      try {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" })

        console.log("[v0] Audio blob created, size:", audioBlob.size, "bytes")
        if (audioBlob.size === 0) {
          throw new Error("Audio blob is empty. Please try speaking again.")
        }

        if (audioBlob.size < 1000) {
          throw new Error("Audio recording too short. Please speak for at least 1 second.")
        }

        const formData = new FormData()
        formData.append("file", audioBlob, "audio.webm")

        console.log("[v0] Sending audio to backend API...")

        const response = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        })

        console.log("[v0] Backend response status:", response.status)
        console.log("[v0] Response headers:", Object.fromEntries(response.headers))

        const responseText = await response.text()
        console.log("[v0] Raw response:", responseText)

        let data
        try {
          data = JSON.parse(responseText)
        } catch (parseError) {
          console.error("[v0] Failed to parse JSON response:", parseError)
          throw new Error(`Invalid response from server: ${responseText.substring(0, 100)}`)
        }

        if (!response.ok) {
          const errorMessage = data.error || "Failed to transcribe audio"
          console.error("[v0] Error details:", data)
          throw new Error(errorMessage)
        }

        console.log("[v0] Transcription result:", data.text)

        if (data.text && data.text.trim()) {
          onTranscriptUpdate(data.text)
        } else {
          throw new Error("No transcription text received")
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to transcribe audio"
        onError(errorMessage)
        console.error("[v0] Error transcribing:", err)
      } finally {
        setIsProcessing(false)
        onLoadingChange(false)

        // Cleanup
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop())
        }
        if (audioContextRef.current) {
          audioContextRef.current.close()
        }
      }
    }
  }

  const handleManualStop = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      stopRecording()
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
      <div className="flex flex-col items-center gap-6">
        {/* Microphone Icon with animation */}
        <div className={`relative ${isRecording ? "animate-pulse-glow" : ""}`}>
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${isRecording ? "bg-gradient-to-br from-primary to-accent" : "bg-gradient-to-br from-muted to-muted/50"
              }`}
          >
            <svg
              className={`w-10 h-10 ${isRecording ? "text-primary-foreground" : "text-muted-foreground"}`}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
              <path d="M17 16.91c-1.48 1.46-3.51 2.36-5.77 2.36-2.26 0-4.29-.9-5.77-2.36l-1.1 1.1c1.86 1.86 4.41 3 7.07 3s5.21-1.14 7.07-3l-1.1-1.1zM12 19c2.21 0 4-1.79 4-4h-8c0 2.21 1.79 4 4 4z" />
            </svg>
          </div>
          {isRecording && <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping"></div>}
        </div>

        {/* Status text */}
        <div className="text-center">
          <p className="text-lg font-semibold text-foreground">
            {isRecording ? "Listening..." : isProcessing ? "Processing..." : "Ready to listen"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {isRecording
              ? "Speak naturally. Recording will stop after silence."
              : isProcessing
                ? "Transcribing your speech..."
                : "Click the button below to start recording"}
          </p>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 mt-4">
          {!isRecording && !isProcessing ? (
            <Button
              onClick={startRecording}
              className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground px-8 py-6 text-lg font-semibold rounded-lg transition-all"
            >
              Start Recording
            </Button>
          ) : isRecording ? (
            <Button
              onClick={handleManualStop}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground px-8 py-6 text-lg font-semibold rounded-lg transition-all"
            >
              Stop Recording
            </Button>
          ) : null}
        </div>

        {/* Info text */}
        <p className="text-xs text-muted-foreground text-center max-w-md">
          Your speech will be automatically converted to text using local Whisper. All processing happens on your
          machine for privacy.
        </p>

        {/* Tips */}
        {!isRecording && !isProcessing && (
          <div className="text-xs text-muted-foreground text-center max-w-md mt-2 p-3 bg-muted/50 rounded-lg">
            <p className="font-semibold mb-1">Tips for better accuracy:</p>
            <ul className="text-left space-y-1">
              <li>• Speak clearly and at normal volume</li>
              <li>• Reduce background noise</li>
              <li>• Speak for at least 2-3 seconds</li>
              <li>• Position microphone 6-12 inches from mouth</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
