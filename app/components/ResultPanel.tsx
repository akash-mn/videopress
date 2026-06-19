
"use client";
import { useRef, useState } from "react";
import { CompressResult } from "@/app/hooks/useVideoCompressor";
import { formatBytes } from "@/app/lib/utils";

interface ResultPanelProps {
  result: CompressResult;
  onReset: () => void;
}

export default function ResultPanel({ result, onReset }: ResultPanelProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (playing) { videoRef.current.pause(); } else { videoRef.current.play(); }
  };

  const download = () => {
    const a = document.createElement("a");
    a.href = result.url; a.download = result.name; a.click();
  };

  const savings = Math.round(result.savings);
  const savingsGood = savings >= 40;

  return (
    <div className="liquid-glass animate-fade-up" style={{ borderRadius: 20, overflow: "hidden" }}>

      {/* Stats header row */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1px 1fr 1px auto",
        alignItems: "stretch",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}>
        <div style={{ padding: "20px 22px" }}>
          <p style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Original</p>
          <p style={{ fontSize: 26, fontWeight: 600, fontFamily: "var(--font-heading)", letterSpacing: "-0.03em", color: "#fff" }}>
            {formatBytes(result.originalSize)}
          </p>
        </div>
        <div style={{ background: "rgba(255,255,255,0.1)" }}/>
        <div style={{ padding: "20px 22px" }}>
          <p style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>Compressed</p>
          <p style={{ fontSize: 26, fontWeight: 600, fontFamily: "var(--font-heading)", letterSpacing: "-0.03em", color: "#fff" }}>
            {formatBytes(result.compressedSize)}
          </p>
        </div>
        <div style={{ background: "rgba(255,255,255,0.1)" }}/>
        <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
          <p style={{ fontSize: 10, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Saved</p>
          <span style={{
            fontSize: 22, fontWeight: 700,
            fontFamily: "var(--font-heading)",
            color: savingsGood ? "#2ecc71" : "#fff",
            letterSpacing: "-0.03em",
            textShadow: savingsGood ? "0 0 20px rgba(46,204,113,0.5)" : "none",
          }}>
            −{savings}%
          </span>
        </div>
      </div>

      {/* Video preview */}
      <div style={{ position: "relative", background: "rgba(0,0,0,0.4)", aspectRatio: "16/9" }}>
        <video
          ref={videoRef}
          src={result.url}
          style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
          onEnded={() => setPlaying(false)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
        />
        {/* Play overlay */}
        <button onClick={togglePlay} style={{
          position: "absolute", inset: 0,
          background: playing ? "transparent" : "rgba(0,0,0,0.25)",
          border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.2s ease",
        }}>
          {!playing && (
            <div className="liquid-glass" style={{
              width: 60, height: 60, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M6 4l14 8-14 8V4z" fill="white"/>
              </svg>
            </div>
          )}
        </button>
        {/* Bottom bar */}
        <div style={{
          position: "absolute", bottom: 0, left: 0, right: 0,
          background: "linear-gradient(transparent, rgba(0,0,0,0.6))",
          padding: "28px 16px 14px",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <button onClick={togglePlay} style={{ background: "none", border: "none", cursor: "pointer", color: "#fff", display: "flex", padding: 0 }}>
            {playing
              ? <svg width="15" height="15" viewBox="0 0 24 24" fill="white"><rect x="5" y="4" width="4" height="16" rx="1"/><rect x="15" y="4" width="4" height="16" rx="1"/></svg>
              : <svg width="15" height="15" viewBox="0 0 24 24" fill="white"><path d="M6 4l14 8-14 8V4z"/></svg>
            }
          </button>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.55)", flex: 1 }}>{result.name}</span>
          <span className="liquid-glass" style={{ fontSize: 10, color: "#fff", padding: "2px 9px", borderRadius: 6 }}>Preview</span>
        </div>
      </div>

      {/* Action row */}
      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr",
        borderTop: "1px solid rgba(255,255,255,0.1)",
      }}>
        <button
          onClick={download}
          className="white-pill"
          style={{
            borderRadius: 0, padding: "18px 20px", fontSize: 14, fontWeight: 500,
            borderRight: "1px solid rgba(255,255,255,0.1)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.88"}
          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M12 4v12M6 14l6 6 6-6M4 20h16" stroke="#111" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Download {formatBytes(result.compressedSize)}
        </button>
        <button
          onClick={onReset}
          className="glass-action-pill"
          style={{
            borderRadius: 0, padding: "18px 20px", fontSize: 14,
            display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <path d="M3 12a9 9 0 109-9H3" stroke="white" strokeWidth="1.8" strokeLinecap="round"/>
            <path d="M3 7v5h5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Compress another
        </button>
      </div>

      {/* Share strip */}
      <div
        onClick={async () => {
          try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
        }}
        style={{
          borderTop: "1px solid rgba(255,255,255,0.08)",
          padding: "12px 20px",
          display: "flex", alignItems: "center", gap: 10,
          cursor: "pointer",
          transition: "background 0.15s ease",
        }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "transparent"}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
          <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" strokeLinecap="round"/>
        </svg>
        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", flex: 1 }}>
          {copied ? "Link copied to clipboard" : "Share VideoPress with a friend"}
        </span>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
          <path d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
      </div>
    </div>
  );
}