"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  meetingId:           string;
  existingTranscript?: string | null;
};

type State = "idle" | "recording" | "saving" | "saved";

function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export default function RecordingBar({ meetingId, existingTranscript }: Props) {
  const supabase = createClient();

  const [state,    setState]    = useState<State>("idle");
  const [liveText, setLiveText] = useState(existingTranscript ?? "");
  const [error,    setError]    = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isRecordingRef = useRef(false);
  const accumulatedRef = useRef(existingTranscript ?? "");

  function startRecording() {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setError("Speech recognition is not supported in this browser. Please use Chrome or Safari.");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous     = true;
    recognition.interimResults = true;
    recognition.lang           = "en-US";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          accumulatedRef.current += (accumulatedRef.current ? " " : "") + chunk.trim();
        } else {
          interim += chunk;
        }
      }
      setLiveText(accumulatedRef.current + (interim ? " " + interim : ""));
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "no-speech") return;
      setError(`Recording error: ${event.error}`);
      isRecordingRef.current = false;
      setState("idle");
    };

    // Chrome stops after ~60 s of silence — restart automatically
    recognition.onend = () => {
      if (isRecordingRef.current) recognition.start();
    };

    recognitionRef.current = recognition;
    isRecordingRef.current = true;
    recognition.start();
    setState("recording");
    setError(null);
  }

  async function stopAndSave() {
    isRecordingRef.current = false;
    recognitionRef.current?.stop();
    setState("saving");

    const transcript = accumulatedRef.current.trim();

    const { error: saveError } = await supabase
      .from("meetings")
      .update({ transcript })
      .eq("id", meetingId);

    if (saveError) {
      setError(`Failed to save: ${saveError.message}`);
      setState("idle");
      return;
    }

    setState("saved");
  }

  return (
    <div className="space-y-4">

      {/* Controls row */}
      <div className="flex items-center gap-3">
        {state === "idle" && (
          <button
            onClick={startRecording}
            className="bg-forest hover:bg-forest/90 text-white text-xs font-semibold
                       px-4 py-2 rounded-lg transition-colors"
          >
            Start Recording
          </button>
        )}

        {state === "recording" && (
          <>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0" />
              <span className="text-red-500 text-xs font-semibold">Recording</span>
            </span>
            <button
              onClick={stopAndSave}
              className="border border-forest text-forest bg-white hover:bg-forest
                         hover:text-white text-xs font-semibold px-3 py-1.5
                         rounded-lg transition-colors"
            >
              Stop & Save
            </button>
          </>
        )}

        {state === "saving" && (
          <span className="text-slate text-xs">Saving transcript…</span>
        )}

        {state === "saved" && (
          <>
            <span className="text-forest text-xs font-semibold">
              Transcript saved — {wordCount(accumulatedRef.current)} words
            </span>
            <button
              disabled
              className="border border-gray-200 text-slate text-xs font-semibold
                         px-3 py-1.5 rounded-lg opacity-50 cursor-not-allowed"
              title="Coming in Phase 6B"
            >
              Generate Memo
            </button>
          </>
        )}

        {/* Word count when idle with existing transcript */}
        {state === "idle" && liveText && (
          <span className="text-slate text-xs">
            {wordCount(liveText)} words saved
          </span>
        )}
      </div>

      {/* Live / saved transcript text */}
      {liveText && (
        <div className="bg-gray-50 rounded-lg px-4 py-3 max-h-48 overflow-y-auto">
          <p className="text-ink text-xs leading-relaxed whitespace-pre-wrap">
            {liveText}
            {state === "recording" && (
              <span className="text-slate/50 ml-1">|</span>
            )}
          </p>
        </div>
      )}

      {!liveText && state === "idle" && (
        <p className="text-slate text-sm">
          No transcript yet. Press Start Recording to begin.
        </p>
      )}

      {error && <p className="text-red-500 text-xs">{error}</p>}

    </div>
  );
}
