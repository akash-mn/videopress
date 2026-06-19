


"use client";
import { CompressionQuality } from "@/app/hooks/useVideoCompressor";

interface QualitySelectorProps {
  value: CompressionQuality;
  onChange: (q: CompressionQuality) => void;
}

const options: { id: CompressionQuality; label: string; desc: string; reduction: string }[] = [
  { id: "ultralight", label: "Ultra Light", desc: "Tiny compression, maximum quality",    reduction: "~20–35%" },
  { id: "light",      label: "Light",       desc: "Small savings, great visual quality",  reduction: "~35–55%" },
  { id: "balanced",   label: "Balanced",    desc: "Best of both worlds",                  reduction: "~55–75%" },
  { id: "heavy",      label: "Heavy",       desc: "Maximum savings, acceptable quality",  reduction: "~70–85%" },
];

export default function QualitySelector({ value, onChange }: QualitySelectorProps) {
  return (
    <div>
      <p style={{
        fontSize: 10, color: "rgba(255,255,255,0.5)", marginBottom: 10,
        textTransform: "uppercase", letterSpacing: "0.12em",
      }}>
        Compression level
      </p>
      <div className="liquid-glass" style={{
        display: "grid", gridTemplateColumns: "1fr 1fr",
        borderRadius: 16, overflow: "hidden",
      }}>
        {options.map((opt, i) => {
          const active = value === opt.id;
          const borderRight = i % 2 === 0 ? "1px solid rgba(255,255,255,0.1)" : "none";
          const borderBottom = i < 2 ? "1px solid rgba(255,255,255,0.1)" : "none";
          return (
            <button
              key={opt.id}
              onClick={() => onChange(opt.id)}
              style={{
                background: active ? "rgba(255,255,255,0.2)" : "transparent",
                border: "none",
                borderRight, borderBottom,
                padding: "16px 18px",
                textAlign: "left",
                cursor: "pointer",
                transition: "background 0.18s ease",
                position: "relative",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 5 }}>
                <span style={{
                  fontSize: 13, fontWeight: 500,
                  color: active ? "#fff" : "rgba(255,255,255,0.75)",
                  letterSpacing: "-0.01em",
                }}>
                  {opt.label}
                </span>
                <span style={{
                  fontSize: 10,
                  color: active ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.4)",
                  padding: "2px 7px",
                  borderRadius: 99,
                  border: `1px solid ${active ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.12)"}`,
                  marginLeft: 8, flexShrink: 0,
                  transition: "all 0.18s ease",
                }}>
                  {opt.reduction}
                </span>
              </div>
              <p style={{ fontSize: 11, color: active ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.35)", lineHeight: 1.45 }}>
                {opt.desc}
              </p>
              {/* Active indicator dot */}
              {active && (
                <div style={{
                  position: "absolute", top: 10, right: 10,
                  width: 6, height: 6, borderRadius: "50%",
                  background: "#2ecc71",
                  boxShadow: "0 0 6px rgba(46,204,113,0.8)",
                }}/>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}