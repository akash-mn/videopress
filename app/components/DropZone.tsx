"use client";
import { useCallback, useState, useRef, useEffect } from "react";
import { formatBytes, formatDuration } from "@/app/lib/utils";
import { VideoInfo } from "@/app/hooks/useVideoCompressor";

interface DropZoneProps {
  onFile: (file: File) => void;
  videoInfo: VideoInfo | null;
  currentFile: File | null;
}

function getFormatLabel(type: string, name: string): string {
  const ext = name.split(".").pop()?.toUpperCase() || "";
  if (ext) return ext;
  const map: Record<string, string> = {
    "video/mp4": "MP4", "video/quicktime": "MOV", "video/x-msvideo": "AVI",
    "video/x-matroska": "MKV", "video/webm": "WebM",
  };
  return map[type] || "VIDEO";
}

export default function DropZone({ onFile, videoInfo, currentFile }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!currentFile) { setThumbnail(null); return; }
    const url = URL.createObjectURL(currentFile);
    const vid = document.createElement("video");
    vid.preload = "metadata"; vid.muted = true; vid.playsInline = true;
    vid.onloadeddata = () => { vid.currentTime = Math.min(1.5, vid.duration * 0.1); };
    vid.onseeked = () => {
      const c = document.createElement("canvas");
      c.width = 640; c.height = Math.round((vid.videoHeight / vid.videoWidth) * 640) || 360;
      const ctx = c.getContext("2d");
      if (ctx) { ctx.drawImage(vid, 0, 0, c.width, c.height); setThumbnail(c.toDataURL("image/jpeg", 0.85)); }
      URL.revokeObjectURL(url);
    };
    vid.onerror = () => { setThumbnail(null); URL.revokeObjectURL(url); };
    vid.src = url;
  }, [currentFile]);

  const handle = useCallback((file: File) => {
    if (!file.type.startsWith("video/")) return;
    onFile(file);
  }, [onFile]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handle(file);
  }, [handle]);

  const fmt = videoInfo ? getFormatLabel(videoInfo.type, videoInfo.name) : "";

  return (
    <div
      className="liquid-glass"
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      style={{
        borderRadius: 20,
        overflow: "hidden",
        border: dragging
          ? "1px solid rgba(255,255,255,0.6)"
          : "1px solid rgba(255,255,255,0.18)",
        background: dragging ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.08)",
        transition: "border-color 0.18s ease, background 0.18s ease",
      }}
    >
      <input ref={inputRef} type="file" accept="video/*" style={{ display: "none" }}
        onChange={e => { const f = e.target.files?.[0]; if (f) handle(f); }} />

      {videoInfo ? (
        <>
          {/* Thumbnail */}
          <div style={{ position: "relative", background: "rgba(0,0,0,0.4)", aspectRatio: "16/7", overflow: "hidden" }}>
            {thumbnail
              ? <img src={thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              : <div style={{ width: "100%", height: "100%", background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none"><rect x="2" y="4" width="15" height="16" rx="2" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/><path d="M17 9l5-3v12l-5-3V9z" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"/></svg>
                </div>
            }
            {/* Overlay gradient */}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.5) 100%)" }}/>

            {/* Duration */}
            {videoInfo.duration > 0 && (
              <div className="liquid-glass" style={{
                position: "absolute", bottom: 10, right: 12,
                color: "#fff", fontSize: 11, fontWeight: 600, letterSpacing: "0.04em",
                padding: "3px 10px", borderRadius: 8,
              }}>
                {formatDuration(videoInfo.duration)}
              </div>
            )}
            {/* Format */}
            <div className="liquid-glass" style={{
              position: "absolute", top: 10, left: 12,
              color: "#fff", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em",
              padding: "3px 10px", borderRadius: 8,
            }}>
              {fmt}
            </div>
            {/* Resolution */}
            {videoInfo.width && (
              <div className="liquid-glass" style={{
                position: "absolute", top: 10, right: 12,
                color: "rgba(255,255,255,0.85)", fontSize: 10,
                padding: "3px 10px", borderRadius: 8,
              }}>
                {videoInfo.width}×{videoInfo.height}
              </div>
            )}
          </div>

          {/* Meta row */}
          <div style={{
            display: "flex", alignItems: "center", gap: 14,
            padding: "14px 18px",
            borderTop: "1px solid rgba(255,255,255,0.12)",
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontSize: 14, fontWeight: 500, color: "#fff",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                marginBottom: 6, letterSpacing: "-0.01em",
              }}>
                {videoInfo.name}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {[
                  formatBytes(videoInfo.size),
                  fmt,
                  videoInfo.width ? `${videoInfo.width}×${videoInfo.height}` : null,
                  videoInfo.duration > 0 ? formatDuration(videoInfo.duration) : null,
                ].filter(Boolean).map(tag => (
                  <span key={tag} className="glass-pill" style={{ fontSize: 10, padding: "2px 8px" }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Change button */}
            <button
              onClick={() => inputRef.current?.click()}
              className="glass-action-pill"
              style={{ fontSize: 12, padding: "6px 14px", borderRadius: 999 }}
            >
              Change
            </button>
          </div>
        </>
      ) : (
        /* Empty state */
        <div
          onClick={() => inputRef.current?.click()}
          style={{
            cursor: "pointer",
            padding: "52px 40px",
            textAlign: "center",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
          }}
        >
          {/* Upload icon */}
          <div className="liquid-glass" style={{
            width: 56, height: 56, borderRadius: 16,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 16V8M12 8l-3.5 3.5M12 8l3.5 3.5" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 20h16" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <p style={{ fontSize: 16, fontWeight: 500, color: "#fff", marginBottom: 6, letterSpacing: "-0.02em" }}>
              Drop your video here
            </p>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>
              or click to browse · MP4, MOV, AVI, MKV, WebM
            </p>
          </div>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
            Files stay on your device — nothing is uploaded
          </p>
        </div>
      )}
    </div>
  );
}