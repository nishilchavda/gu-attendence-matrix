export const THEME_PRESETS = [
  {
    id: "light",
    label: "Swiss Light",
    swatchBg: "#ffffff",
    swatchAccent: "#111111",
    swatchBorder: "#e5e5e5",
  },
  {
    id: "dark",
    label: "Black (Dark)",
    swatchBg: "#121215",
    swatchAccent: "#f4f4f5",
    swatchBorder: "#2a2a32",
  },
  {
    id: "blue",
    label: "Cobalt Blue",
    swatchBg: "#eff6ff",
    swatchAccent: "#1d4ed8",
    swatchBorder: "#bfdbfe",
  },
  {
    id: "pink",
    label: "Rose Pink",
    swatchBg: "#fdf2f8",
    swatchAccent: "#be185d",
    swatchBorder: "#fbcfe8",
  },
  {
    id: "emerald",
    label: "Forest Green",
    swatchBg: "#ecfdf5",
    swatchAccent: "#047857",
    swatchBorder: "#a7f3d0",
  },
  {
    id: "violet",
    label: "Royal Violet",
    swatchBg: "#f5f3ff",
    swatchAccent: "#6d28d9",
    swatchBorder: "#ddd6fe",
  },
  {
    id: "amber",
    label: "Warm Amber",
    swatchBg: "#fffbeb",
    swatchAccent: "#b45309",
    swatchBorder: "#fde68a",
  },
];

export const DEFAULT_THEME = {
  preset: "light",
  bgType: "auto", // "auto" | "image" | "video"
  bgUrl: "",
};

const VALID_PRESETS = new Set(THEME_PRESETS.map((t) => t.id));
const VALID_BG_TYPES = new Set(["auto", "image", "video"]);

export function sanitizeTheme(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_THEME };
  return {
    preset: VALID_PRESETS.has(raw.preset) ? raw.preset : DEFAULT_THEME.preset,
    bgType: VALID_BG_TYPES.has(raw.bgType) ? raw.bgType : DEFAULT_THEME.bgType,
    bgUrl: typeof raw.bgUrl === "string" ? raw.bgUrl.trim() : "",
  };
}

export function isValidHttpUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch (_) {
    return false;
  }
}

export function resolveMediaKind(url, bgType = "auto") {
  if (!isValidHttpUrl(url)) return "none";
  if (bgType === "image" || bgType === "video") return bgType;

  try {
    const pathname = new URL(url.trim()).pathname.toLowerCase();
    if (/\.(mp4|webm|ogg|mov|m4v)$/.test(pathname)) {
      return "video";
    }
  } catch (_) {}
  return "image";
}

export function getPresetLabel(presetId) {
  return THEME_PRESETS.find((t) => t.id === presetId)?.label || "Swiss Light";
}
