"use client";

import { resolveMediaKind } from "@/lib/themes";

export default function BackgroundMedia({ theme, onMediaError }) {
  const url = (theme?.bgUrl || "").trim();
  const kind = resolveMediaKind(url, theme?.bgType);

  if (kind === "none") return null;

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {kind === "video" ? (
        <video
          key={url}
          src={url}
          autoPlay
          loop
          muted
          playsInline
          onError={() => onMediaError?.("Could not load video from this URL.")}
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          key={url}
          src={url}
          alt=""
          onError={() =>
            onMediaError?.("Could not load image/GIF from this URL.")
          }
          className="w-full h-full object-cover"
        />
      )}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ backgroundColor: "var(--am-scrim)" }}
      />
    </div>
  );
}
