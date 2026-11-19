"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  meetingId:            string;
  existingTranscript?:  string | null;
};

type Status = "idle" | "recording" | "saving" | "saved";

function MicIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
    </svg>
  );
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function RecordingPanel({ meetingId, existingTranscript }: Props) {
  const supabase = createClient();
  const router   = useRouter();

  const hasExisting = !!existingTranscript?.trim();

  const [status,         setStatus]         = useState<Status>(hasExisting ? "saved" : "idle");
  const [transcript,     setTranscript]     = useState(existingTranscript ?? "");
  const [interim,        setInterim]        = useState("");
  const [elapsed,        setElapsed]        = useState(0);
  const [generatingMemo, setGeneratingMemo] = useState(false);
  const [memoSaved,      setMemoSaved]      = useState(false);
  const [error,          setError]          = useState<string | null>(null);

  const recognitionRef  = useRef<SpeechRecognition | null>(null);
  const isRecordingRef  = useRef(false);
  const accumulatedRef  = useRef(existingTranscript ?? "");
  const timerRef        = useRef<ReturnType<typeof setInterval> | null>(null);

  // Live timer — counts up while recording
  useEffect(() => {
    if (status === "recording") {
      setElapsed(0);
      timerRef.current = setInterval(() => setElapsed((s) => s + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  // ─── Recording ───────────────────────────────────────────────────

  function startRecording() {
    const API = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!API) {
      setError("Speech recognition requires Chrome. Try opening this page in Chrome.");
      return;
    }

    // Start fresh — don't append to a previous transcript
    accumulatedRef.current = "";
    setTranscript("");
    setInterim("");

    const recognition = new API();
    recognition.continuous     = true;
    recognition.interimResults = true;
    recognition.lang           = "en-US";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimChunk = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          const spacer = accumulatedRef.current && !accumulatedRef.current.endsWith(" ") ? " " : "";
          accumulatedRef.current += spacer + chunk.trim();
          setTranscript(accumulatedRef.current);
          setInterim("");
        } else {
          interimChunk += chunk;
        }
      }
      if (interimChunk) setInterim(interimChunk);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "no-speech") return;
      setError(`Recording error: ${event.error}`);
      isRecordingRef.current = false;
      setStatus("idle");
      setInterim("");
    };

    // Chrome stops recognition after ~60 s of silence — restart automatically
    recognition.onend = () => {
      if (!isRecordingRef.current) return;
      setTimeout(() => {
        if (isRecordingRef.current) recognition.start();
      }, 1000);
    };

    recognitionRef.current = recognition;
    isRecordingRef.current = true;
    recognition.start();
    setStatus("recording");
    setError(null);
  }

  // ─── Stop & Save ─────────────────────────────────────────────────

  async function stopAndSave() {
    isRecordingRef.current = false;
    recognitionRef.current?.stop();
    setInterim("");
    setStatus("saving");

    const final = accumulatedRef.current.trim();

    const { error: saveError } = await supabase
      .from("meetings")
      .update({ transcript: final })
      .eq("id", meetingId);

    if (saveError) {
      setError(`Failed to save: ${saveError.message}`);
      setStatus("recording");
      return;
    }

    setStatus("saved");
  }

  // ─── Generate Memo ───────────────────────────────────────────────

  async function handleGenerateMemo() {
    setGeneratingMemo(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-memo", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ meetingId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to generate memo");
        setGeneratingMemo(false);
        return;
      }
    } catch {
      setError("Server error — check the terminal");
      setGeneratingMemo(false);
      return;
    }

    setGeneratingMemo(false);
    setMemoSaved(true);
    router.refresh();
  }

  // ─── Render ──────────────────────────────────────────────────────

  return (
    <div className="space-y-4">

      {/* ── IDLE ─────────────────────────────────────────────────── */}
      {status === "idle" && (
        <button
          onClick={startRecording}
          className="flex items-center gap-2.5 bg-forest hover:bg-forest/90
                     text-white font-semibold text-sm px-5 py-3 rounded-lg
                     transition-colors"
        >
          <MicIcon />
          Start Recording
        </button>
      )}

      {/* ── RECORDING ────────────────────────────────────────────── */}
      {status === "recording" && (
        <div className="space-y-4">

          {/* Status row */}
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
              <span className="text-red-500 text-sm font-semibold">Recording...</span>
              <span className="text-slate text-xs font-mono ml-1 tabular-nums">
                {formatTime(elapsed)}
              </span>
            </span>
            <button
              onClick={stopAndSave}
              className="border border-forest text-forest bg-white hover:bg-forest
                         hover:text-white text-xs font-semibold px-4 py-2
                         rounded-lg transition-colors"
            >
              Stop &amp; Save Transcript
            </button>
          </div>

          {/* Live transcript */}
          {(transcript || interim) ? (
            <div className="bg-gray-50 rounded-lg px-4 py-3 max-h-52 overflow-y-auto">
              <p className="text-ink text-xs leading-relaxed whitespace-pre-wrap">
                {transcript}
                {interim && <span className="text-slate/50"> {interim}</span>}
                <span className="text-slate/40 animate-pulse"> |</span>
              </p>
            </div>
          ) : (
            <p className="text-slate text-xs">Listening… start speaking.</p>
          )}

        </div>
      )}

      {/* ── SAVING ───────────────────────────────────────────────── */}
      {status === "saving" && (
        <p className="text-slate text-sm">Saving transcript…</p>
      )}

      {/* ── SAVED ────────────────────────────────────────────────── */}
      {status === "saved" && (
        <div className="space-y-4">

          {/* Action row */}
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-forest text-sm font-semibold">
              Transcript saved
            </span>
            <button
              onClick={handleGenerateMemo}
              disabled={generatingMemo}
              className="bg-forest hover:bg-forest/90 disabled:bg-forest/40
                         disabled:cursor-not-allowed text-white text-xs font-semibold
                         px-4 py-2 rounded-lg transition-colors"
            >
              {generatingMemo ? "Generating…" : "Generate Memo"}
            </button>
            {memoSaved && !generatingMemo && (
              <span className="text-forest text-xs font-semibold">Memo saved ✓</span>
            )}
            <button
              onClick={() => {
                setStatus("idle");
                setTranscript("");
                setMemoSaved(false);
                accumulatedRef.current = "";
              }}
              className="text-slate text-xs hover:text-ink transition-colors underline underline-offset-2"
            >
              Record again
            </button>
          </div>

          {/* Saved transcript */}
          {transcript && (
            <div className="bg-gray-50 rounded-lg px-4 py-3 max-h-52 overflow-y-auto">
              <p className="text-ink text-xs leading-relaxed whitespace-pre-wrap">
                {transcript}
              </p>
            </div>
          )}

        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}

    </div>
  );
}
