"use client";

import { useState, useRef, useCallback } from "react";

export type CompressionQuality = "ultralight" | "light" | "balanced" | "heavy";
export type CompressionStatus = "idle" | "loading" | "compressing" | "done" | "error";

export interface VideoInfo {
  name: string;
  size: number;
  duration: number;
  width?: number;
  height?: number;
  type: string;
}

export interface CompressResult {
  blob: Blob;
  url: string;
  originalSize: number;
  compressedSize: number;
  savings: number;
  name: string;
}

interface UseVideoCompressorReturn {
  status: CompressionStatus;
  progress: number;
  progressLabel: string;
  videoInfo: VideoInfo | null;
  result: CompressResult | null;
  error: string | null;
  compress: (file: File, quality: CompressionQuality) => Promise<void>;
  reset: () => void;
}

const QUALITY_PRESETS: Record<CompressionQuality, { crf: number; label: string }> = {
  ultralight: { crf: 18, label: "Ultra Light — minimal compression" },
  light: { crf: 26, label: "Light — good quality, smaller file" },
  balanced: { crf: 32, label: "Balanced — great savings, solid quality" },
  heavy: { crf: 40, label: "Heavy — maximum compression" },
};

export function useVideoCompressor(): UseVideoCompressorReturn {
  const [status, setStatus] = useState<CompressionStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [result, setResult] = useState<CompressResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ffmpegRef = useRef<import("@ffmpeg/ffmpeg").FFmpeg | null>(null);

  const getVideoInfo = useCallback((file: File): Promise<VideoInfo> => {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        resolve({
          name: file.name,
          size: file.size,
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
          type: file.type,
        });
        URL.revokeObjectURL(url);
      };
      video.onerror = () => {
        resolve({ name: file.name, size: file.size, duration: 0, type: file.type });
        URL.revokeObjectURL(url);
      };
      video.src = url;
    });
  }, []);

  const compress = useCallback(async (file: File, quality: CompressionQuality) => {
    setStatus("loading");
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      const info = await getVideoInfo(file);
      setVideoInfo(info);

      setProgressLabel("Loading compression engine…");
      setProgress(5);

      const { FFmpeg } = await import("@ffmpeg/ffmpeg");
      const { fetchFile, toBlobURL } = await import("@ffmpeg/util");

      if (!ffmpegRef.current) {
        ffmpegRef.current = new FFmpeg();
      }
      const ffmpeg = ffmpegRef.current;

      if (!ffmpeg.loaded) {
        const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
        await ffmpeg.load({
          coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
          wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
        });
      }

      setStatus("compressing");
      setProgress(15);
      setProgressLabel("Reading video file…");

      const inputName = "input." + (file.name.split(".").pop() || "mp4");
      const outputName = "output.mp4";

      ffmpeg.on("progress", ({ progress: p, time }) => {
        const pct = Math.min(95, 15 + Math.round(p * 80));
        setProgress(pct);
        if (info.duration > 0 && time > 0) {
          const elapsed = time / 1000000;
          const remaining = Math.max(0, info.duration - elapsed);
          if (remaining > 1) {
            setProgressLabel(`Compressing… ${Math.round(remaining)}s remaining`);
          } else {
            setProgressLabel("Finalizing…");
          }
        } else {
          setProgressLabel(`Compressing… ${Math.round(p * 100)}%`);
        }
      });

      await ffmpeg.writeFile(inputName, await fetchFile(file));

      const { crf } = QUALITY_PRESETS[quality];

      // Use libx264 with CRF for size reduction without quality presets that add overhead
      await ffmpeg.exec([
        "-i", inputName,
        "-c:v", "libx264",
        "-crf", String(crf),
        "-preset", "fast",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        "-y",
        outputName,
      ]);

      setProgressLabel("Packaging output…");
      setProgress(97);

      const data = await ffmpeg.readFile(outputName);
      const uint8 = data instanceof Uint8Array ? data : new Uint8Array(data as unknown as ArrayBuffer);
      const blob = new Blob([uint8.buffer as ArrayBuffer], { type: "video/mp4" });
      const url = URL.createObjectURL(blob);

      const savings = ((file.size - blob.size) / file.size) * 100;

      setResult({
        blob,
        url,
        originalSize: file.size,
        compressedSize: blob.size,
        savings: Math.max(0, savings),
        name: file.name.replace(/\.[^.]+$/, "") + "_compressed.mp4",
      });

      setProgress(100);
      setProgressLabel("Done!");
      setStatus("done");
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Compression failed. Please try another file.");
      setStatus("error");
    }
  }, [getVideoInfo]);

  const reset = useCallback(() => {
    if (result?.url) URL.revokeObjectURL(result.url);
    setStatus("idle");
    setProgress(0);
    setProgressLabel("");
    setVideoInfo(null);
    setResult(null);
    setError(null);
  }, [result]);

  return { status, progress, progressLabel, videoInfo, result, error, compress, reset };
}
