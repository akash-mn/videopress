

"use client";

interface ProgressPanelProps {
  progress: number;
  label: string;
  status: "loading" | "compressing";
}

const STEPS = [
  { id: "load",     label: "Loading engine", threshold: 15 },
  { id: "read",     label: "Reading file",   threshold: 20 },
  { id: "compress", label: "Compressing",    threshold: 95 },
  { id: "package",  label: "Packaging",      threshold: 100 },
];

export default function ProgressPanel({ progress, label }: ProgressPanelProps) {
  return (
    <div className="liquid-glass animate-fade-up" style={{ borderRadius: 20, overflow: "hidden" }}>

      {/* Top bar: label + percentage */}
      <div style={{
        padding: "22px 24px 18px",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Glass spinner */}
          <div style={{
            width: 20, height: 20,
            border: "2px solid rgba(255,255,255,0.15)",
            borderTopColor: "rgba(255,255,255,0.9)",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
            flexShrink: 0,
          }}/>
          <span style={{ fontSize: 15, color: "#fff", fontWeight: 400, letterSpacing: "-0.01em" }}>
            {label}
          </span>
        </div>
        <div className="liquid-glass" style={{
          borderRadius: 999, padding: "3px 12px",
          fontSize: 13, color: "#fff", fontWeight: 500,
        }}>
          {Math.round(progress)}%
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: "rgba(255,255,255,0.08)", position: "relative" }}>
        <div style={{
          position: "absolute", left: 0, top: 0, bottom: 0,
          width: `${progress}%`,
          background: "linear-gradient(90deg, rgba(255,255,255,0.6), rgba(255,255,255,0.95))",
          transition: "width 0.35s ease",
          borderRadius: "0 2px 2px 0",
        }}/>
        {/* Glow dot at progress edge */}
        {progress > 2 && progress < 100 && (
          <div style={{
            position: "absolute", top: "50%", left: `${progress}%`,
            transform: "translate(-50%, -50%)",
            width: 8, height: 8, borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 0 10px rgba(255,255,255,0.8)",
            transition: "left 0.35s ease",
          }}/>
        )}
      </div>

      {/* Steps row */}
      <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        {STEPS.map((step, i) => {
          const done   = progress >= step.threshold;
          const active = progress >= (STEPS[i-1]?.threshold ?? 0) && !done;
          return (
            <div key={step.id} style={{
              flex: 1, padding: "14px 16px",
              borderRight: i < STEPS.length - 1 ? "1px solid rgba(255,255,255,0.08)" : "none",
              display: "flex", flexDirection: "column", gap: 7,
            }}>
              {/* Dot */}
              <div style={{
                width: 7, height: 7, borderRadius: "50%",
                background: done ? "#2ecc71" : active ? "#fff" : "rgba(255,255,255,0.2)",
                boxShadow: done ? "0 0 6px rgba(46,204,113,0.7)" : active ? "0 0 6px rgba(255,255,255,0.5)" : "none",
                transition: "all 0.25s ease",
              }}/>
              <span style={{
                fontSize: 11,
                color: done ? "rgba(255,255,255,0.9)" : active ? "#fff" : "rgba(255,255,255,0.35)",
                letterSpacing: "0.01em",
                transition: "color 0.25s ease",
              }}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <div style={{ padding: "14px 24px" }}>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
          Processing in your browser — no data leaves your device.
        </p>
      </div>
    </div>
  );
}