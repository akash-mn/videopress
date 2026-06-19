


"use client";
import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* ── Fixed glass nav ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 24px",
      }}>

        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Quarter-circle SVG icon */}
          <svg width="20" height="20" viewBox="0 0 256 256" fill="white">
            <path d="M 256 256 L 128 256 C 198.692 256 256 198.692 256 128 C 256 57.308 198.692 0 128 0 C 57.308 0 0 57.308 0 128 C 0 198.692 57.308 256 128 256 L 0 256 L 0 0 L 256 0 Z M 128 104 C 141.255 104 152 114.745 152 128 C 152 141.255 141.255 152 128 152 C 114.745 152 104 141.255 104 128 C 104 114.745 114.745 104 128 104 Z"/>
          </svg>
          <span style={{
            fontSize: 15, fontFamily: "var(--font-heading)",
            color: "#fff", letterSpacing: "-0.03em", fontWeight: 400,
          }}>
            VideoPress
          </span>
        </div>

        {/* Desktop center links */}
        <div className="nav-links" style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {["Privacy", "How it works", "GitHub", "Compress"].map(l => (
            <a key={l} href="#" style={{
              fontSize: 14, color: "rgba(255,255,255,0.85)", textDecoration: "none",
              transition: "color 0.15s ease",
            }}
            onMouseEnter={e => (e.currentTarget.style.color = "#fff")}
            onMouseLeave={e => (e.currentTarget.style.color = "rgba(255,255,255,0.85)")}
            >
              {l}
            </a>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* White pill CTA */}
          <Link
            href=" https://digitalheroesco.com" 
            target="_blank"
            className="nav-cta"
            style={{
              background: "#fff", color: "#111",
              border: "none", borderRadius: 999,
              padding: "6px 8px 6px 6px",
              display: "flex", alignItems: "center", gap: 8,
              cursor: "pointer", fontFamily: "var(--font-body)", fontSize: 13,
              transition: "transform 0.15s ease",
            }}
            onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.04)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
          >
            <span style={{
              width: 26, height: 26, borderRadius: 8, background: "#1d4ed8",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              {/* Compress icon */}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M8 3H5a2 2 0 00-2 2v3m18 0V5a2 2 0 00-2-2h-3M3 16v3a2 2 0 002 2h3m8 0h3a2 2 0 002-2v-3" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span className="nav-cta-text">Built for Digital Heroes</span>
          </Link>

          {/* Mobile hamburger */}
          <button
            className="nav-ham liquid-glass"
            onClick={() => setOpen(!open)}
            style={{
              width: 36, height: 36, borderRadius: 10,
              display: "none", alignItems: "center", justifyContent: "center",
              background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)",
              cursor: "pointer",
            }}
            aria-label="Menu"
          >
            {open ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M3 12h18M3 6h18M3 18h18" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {open && (
        <div className="liquid-glass animate-fade-in" style={{
          position: "fixed", top: 62, left: 16, right: 16, zIndex: 40,
          borderRadius: 16, padding: 8,
        }}>
          {["Privacy", "How it works", "GitHub", "Compress", "Built for Digital Heroes"].map((l, i) => (
            <a key={l} href={i === 4 ? " https://digitalheroesco.com" : "#"}
             target={i === 4 ? "_blank" : undefined}   
            onClick={() => setOpen(false)} style={{
              display: "block", padding: "12px 16px",
              fontSize: 15, color: i === 4 ? "#fff" : "rgba(255,255,255,0.85)",
              textDecoration: i === 4 ? "underline" : "none",
              textUnderlineOffset: 3, borderRadius: 10,
              transition: "background 0.15s ease",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
            >{l}</a>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 700px) {
          .nav-links    { display: none !important; }
          .nav-cta      { display: none !important; }
          .nav-cta-text { display: none; }
          .nav-ham      { display: flex !important; }
        }
        @media (min-width: 701px) {
          .nav-ham { display: none !important; }
        }
      `}</style>
    </>
  );
}