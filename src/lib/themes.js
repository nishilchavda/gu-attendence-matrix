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
};

const VALID_PRESETS = new Set(THEME_PRESETS.map((t) => t.id));

export function sanitizeTheme(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_THEME };
  return {
    preset: VALID_PRESETS.has(raw.preset) ? raw.preset : DEFAULT_THEME.preset,
  };
}

export function getPresetLabel(presetId) {
  return THEME_PRESETS.find((t) => t.id === presetId)?.label || "Swiss Light";
}
