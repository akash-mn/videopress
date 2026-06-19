


"use client";

const STATS = [
  { value: "90%",  label: "Max size reduction" },
  { value: "0 MB", label: "Uploaded to servers" },
  { value: "Free", label: "No account needed"  },
  { value: "WASM", label: "Powered by FFmpeg"  },
];

export default function StatsBar() {
  return (
    <div className="liquid-glass animate-fade-up delay-3" style={{
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      borderRadius: 16,
      overflow: "hidden",
      marginTop: 32,
    }}>
      {STATS.map((s, i) => (
        <div key={s.value} style={{
          padding: "18px 12px",
          textAlign: "center",
          borderRight: i < STATS.length - 1 ? "1px solid rgba(255,255,255,0.12)" : "none",
        }}>
          <p style={{
            fontSize: 22, fontWeight: 600,
            fontFamily: "var(--font-heading)",
            color: "#fff",
            letterSpacing: "-0.03em",
            lineHeight: 1,
          }}>
            {s.value}
          </p>
          <p style={{
            fontSize: 10, color: "rgba(255,255,255,0.55)",
            marginTop: 5, textTransform: "uppercase", letterSpacing: "0.07em",
          }}>
            {s.label}
          </p>
        </div>
      ))}
      <style>{`
        @media (max-width: 480px) {
          .stats-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
      `}</style>
    </div>
  );
}