"use client";

import { useState, useEffect, useRef } from "react";
import Navbar from "@/app/components/Navbar";
import DropZone from "@/app/components/DropZone";
import QualitySelector from "@/app/components/QualitySelector";
import ProgressPanel from "@/app/components/ProgressPanel";
import ResultPanel from "@/app/components/ResultPanel";
import StatsBar from "@/app/components/StatsBar";
import {
  useVideoCompressor,
  CompressionQuality,
} from "@/app/hooks/useVideoCompressor";

const BG_VIDEO =
 "/images/hf_20260611_183632_c311af08-e4b7-458f-81e7-79847a49b3d3.mp4";

/* ── Boomerang (ping-pong) video background ── */
function BgVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const framesRef = useRef<ImageBitmap[]>([]);
  const frameIdxRef = useRef(0);
  const dirRef = useRef<1 | -1>(1);
  const captureCompleteRef = useRef(false);
  const rafRef = useRef<number>(0);
  const lastFrameTime = useRef(0);
  const FRAME_INTERVAL = 1000 / 30; // 30fps

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onCanPlay = () => setVideoReady(true);
    const onError = () => setVideoFailed(true);

    video.addEventListener("canplay", onCanPlay);
    video.addEventListener("error", onError);

    // Timeout fallback — if no canplay in 4s, show gradient bg
    const timeout = setTimeout(() => {
      if (!videoReady) setVideoFailed(true);
    }, 4000);

    return () => {
      video.removeEventListener("canplay", onCanPlay);
      video.removeEventListener("error", onError);
      clearTimeout(timeout);
    };
  }, [videoReady]);

  // Boomerang capture + playback
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !videoReady) return;

    const MAX_W = 960;
    let capturing = false;

    const onLoadedMeta = () => {
      const ratio = video.videoHeight / video.videoWidth;
      canvas.width = Math.min(MAX_W, video.videoWidth);
      canvas.height = Math.round(canvas.width * ratio);
    };

    const onEnded = async () => {
      // Video finished — start capturing frames for boomerang
      if (captureCompleteRef.current) return;
      capturing = true;
      video.style.display = "none";
      canvas.style.display = "block";

      // Seek through and capture frames
      const frames: ImageBitmap[] = [];
      const duration = video.duration;
      const totalFrames = Math.min(Math.round(duration * 30), 180); // max 180 frames
      for (let i = 0; i < totalFrames; i++) {
        video.currentTime = (i / totalFrames) * duration;
        await new Promise<void>((res) => {
          const onSeeked = async () => {
            video.removeEventListener("seeked", onSeeked);
            try {
              const bm = await createImageBitmap(video);
              frames.push(bm);
            } catch {}
            res();
          };
          video.addEventListener("seeked", onSeeked, { once: true });
        });
      }

      framesRef.current = frames;
      captureCompleteRef.current = true;

      // Start boomerang loop
      const ctx = canvas.getContext("2d");
      if (!ctx || frames.length === 0) return;

      const draw = (ts: number) => {
        if (ts - lastFrameTime.current >= FRAME_INTERVAL) {
          lastFrameTime.current = ts;
          const idx = frameIdxRef.current;
          if (frames[idx])
            ctx.drawImage(frames[idx], 0, 0, canvas.width, canvas.height);
          frameIdxRef.current += dirRef.current;
          if (frameIdxRef.current >= frames.length - 1) dirRef.current = -1;
          if (frameIdxRef.current <= 0) dirRef.current = 1;
        }
        rafRef.current = requestAnimationFrame(draw);
      };
      rafRef.current = requestAnimationFrame(draw);
    };

    if (video.readyState >= 1) onLoadedMeta();
    else video.addEventListener("loadedmetadata", onLoadedMeta, { once: true });
    video.addEventListener("ended", onEnded, { once: true });

    return () => {
      cancelAnimationFrame(rafRef.current);
      framesRef.current.forEach((f) => f.close?.());
    };
  }, [videoReady]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        transform: "scale(1.06)",
        transformOrigin: "center",
        overflow: "hidden",
        /* Gorgeous sky-blue fallback gradient matching the quietpress reference */
        background: videoFailed
          ? "linear-gradient(160deg, #1a6fa8 0%, #2d9de0 25%, #4eb8f0 50%, #2a8fc4 75%, #1a5c8a 100%)"
          : "#0a1628",
      }}
    >
      {/* The actual video — plays once to capture */}
      <video
        ref={videoRef}
        src={BG_VIDEO}
        muted
        playsInline
        autoPlay
        crossOrigin="anonymous"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
          display: "block",
        }}
        onLoadStart={() => setVideoReady(false)}
      />

      {/* Canvas for boomerang playback (hidden until capture complete) */}
      <canvas
        ref={canvasRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "none",
        }}
      />

      {/* Overlay for text legibility */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, rgba(5,15,35,0.3) 0%, rgba(5,15,35,0.08) 45%, rgba(5,15,35,0.4) 100%)",
          zIndex: 1,
        }}
      />
    </div>
  );
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<CompressionQuality>("balanced");
  const {
    status,
    progress,
    progressLabel,
    videoInfo,
    result,
    error,
    compress,
    reset,
  } = useVideoCompressor();

  const handleFile = (f: File) => setFile(f);
  const handleCompress = () => {
    if (file) compress(file, quality);
  };
  const handleReset = () => {
    setFile(null);
    reset();
  };

  const isProcessing = status === "loading" || status === "compressing";
  const isDone = status === "done";

  return (
    <div
      style={{ minHeight: "100vh", position: "relative", overflow: "hidden" }}
    >
      {/* ── Background ── */}
      <BgVideo />

      {/* ── Navbar ── */}
      <Navbar />

      {/* ── Content ── */}
      <div style={{ position: "relative", zIndex: 10 }}>
        {/* Hero */}
        <section
          style={{
            paddingTop: "clamp(96px, 14vw, 140px)",
            paddingBottom: 0,
            paddingLeft: "clamp(20px, 5vw, 40px)",
            paddingRight: "clamp(20px, 5vw, 40px)",
            maxWidth: 680,
            margin: "0 auto",
          }}
        >
          {/* Tag badge */}
          <div className="animate-fade-up delay-1" style={{ marginBottom: 20 }}>
            <span
              className="liquid-glass"
              style={{
                display: "inline-block",
                background: "rgba(255,255,255,0.16)",
                borderRadius: 10,
                padding: "5px 14px",
                fontSize: 12,
                color: "#fff",
                letterSpacing: "0.02em",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#2ecc71",
                  marginRight: 7,
                  verticalAlign: "middle",
                  animation: "pulse-dot 2s infinite",
                }}
              />
              100% browser-based · No uploads · Free
            </span>
          </div>

          {/* Headline */}
          <h1
            className="animate-fade-up delay-2"
            style={{
              fontSize: "clamp(36px, 6.5vw, 64px)",
              fontFamily: "var(--font-heading)",
              fontWeight: 400,
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              color: "#fff",
              marginBottom: 20,
            }}
          >
            compress videos.
            <br />
            keep the quality.
          </h1>

          {/* Subtext */}
          <p
            className="animate-fade-up delay-3"
            style={{
              fontSize: "clamp(14px, 2vw, 17px)",
              color: "rgba(255,255,255,0.75)",
              lineHeight: 1.65,
              marginBottom: 0,
              maxWidth: 440,
            }}
          >
            Shrink your files up to 90% using FFmpeg running directly in your
            browser. Your files{" "}
            <strong style={{ color: "#fff", fontWeight: 500 }}>
              never leave your device
            </strong>
            .
          </p>

          <StatsBar />
        </section>

        {/* Divider */}
        {/* <div style={{
          height: 1,
          maxWidth: 640,
          margin: "32px clamp(20px, 5vw, 40px) 0",
          background: "rgba(255,255,255,0.12)",
        }}/> */}

        {/* Tool section */}
        <section
          style={{
            maxWidth: 680,
            margin: "0 auto",
            padding: "28px clamp(20px, 5vw, 40px) 80px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {isDone && result ? (
            <ResultPanel result={result} onReset={handleReset} />
          ) : isProcessing ? (
            <ProgressPanel
              progress={progress}
              label={progressLabel}
              status={status as "loading" | "compressing"}
            />
          ) : (
            <>
              <DropZone
                onFile={handleFile}
                videoInfo={videoInfo}
                currentFile={file}
              />

              {file && (
                <div
                  className="animate-fade-up"
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  <QualitySelector value={quality} onChange={setQuality} />

                  {error && (
                    <div
                      className="liquid-glass"
                      style={{
                        borderRadius: 12,
                        padding: "12px 16px",
                        color: "rgba(255,120,120,0.95)",
                        fontSize: 13,
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 10,
                        border: "1px solid rgba(255,100,100,0.25)",
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        style={{ flexShrink: 0, marginTop: 1 }}
                      >
                        <path
                          d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                          stroke="rgba(255,100,100,0.9)"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 8,
                      marginTop: 4,
                    }}
                  >
                    <button
                      onClick={handleCompress}
                      className="white-pill"
                      style={{ fontSize: 14, padding: "0.6em 1.6em" }}
                    >
                      Compress video →
                    </button>
                    <button
                      onClick={handleReset}
                      className="glass-action-pill"
                      style={{ fontSize: 13, padding: "0.6em 1.2em" }}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {!file && (
                <div
                  className="animate-fade-in liquid-glass"
                  style={{ marginTop: 4, borderRadius: 16 }}
                >
                  <p
                    style={{
                      fontSize: 10,
                      color: "rgba(255,255,255,0.45)",
                      textTransform: "uppercase",
                      letterSpacing: "0.12em",
                      padding: "16px 20px 14px",
                      borderBottom: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    How it works
                  </p>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3,1fr)",
                    }}
                  >
                    {[
                      {
                        n: "01",
                        title: "Drop your video",
                        desc: "Any format — MP4, MOV, AVI, MKV, WebM",
                      },
                      {
                        n: "02",
                        title: "Pick compression",
                        desc: "From ultra-light to maximum savings",
                      },
                      {
                        n: "03",
                        title: "Download instantly",
                        desc: "Preview then save your compressed file",
                      },
                    ].map((step, i) => (
                      <div
                        key={step.n}
                        style={{
                          padding: "18px 20px",
                          borderRight:
                            i < 2 ? "1px solid rgba(255,255,255,0.08)" : "none",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 10,
                            color: "rgba(255,255,255,0.35)",
                            fontWeight: 600,
                            letterSpacing: "0.08em",
                          }}
                        >
                          {step.n}
                        </span>
                        <p
                          style={{
                            fontSize: 13,
                            fontWeight: 500,
                            color: "#fff",
                            margin: "7px 0 5px",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          {step.title}
                        </p>
                        <p
                          style={{
                            fontSize: 11,
                            color: "rgba(255,255,255,0.5)",
                            lineHeight: 1.55,
                          }}
                        >
                          {step.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Footer */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          borderTop: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div
          style={{
            maxWidth: 680,
            margin: "0 auto",
            padding: "16px clamp(20px, 5vw, 40px)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {/* Left: brand name */}
          <span
            style={{
              fontSize: 13,
              color: "rgba(255,255,255,0.4)",
              letterSpacing: "-0.01em",
            }}
          >
            VideoPress®
          </span>

          {/* Right: credits & contact */}
          <div
            style={{
              display: "flex",
              gap: 20,
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.5)" }}>
              Built by Akash M N
            </span>
            <a
              href="mailto:akashmnmdy@gmail.com"
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.5)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,0.7)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,0.5)")
              }
            >
              akashmnmdy@gmail.com
            </a>
            <a
              href="https://github.com/akash-mn/videopress" // ← replace with your actual URL
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.5)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,0.7)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,0.5)")
              }
            >
              GitHub
            </a>
             <a
              href="https://akashmn.vercel.app/" // ← replace with your actual URL
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 11,
                color: "rgba(255,255,255,0.5)",
                textDecoration: "none",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,0.7)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,0.5)")
              }
            >
              Portfolio
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
      `}</style>
    </div>
  );
}
