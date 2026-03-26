export interface BrandingConfig {
  // Identity
  platformName: string;
  slogan: string;

  // Logos (base64 data URLs or external URLs)
  logoUrl: string;
  logoIconUrl: string; // small/square version
  faviconUrl: string;
  loginCoverUrl: string;

  // Colors (HSL string format: "H S% L%")
  colorPrimary: string;
  colorSecondary: string;
  colorAccent: string;
  colorBackground: string;
  colorForeground: string;
  colorButton: string;
  colorButtonText: string;
  colorTextPrimary: string;

  // Sidebar
  sidebarBackground: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarAccent: string;

  // Layout
  layout: "default" | "compact";
  darkMode: boolean;
}

export const DEFAULT_BRANDING: BrandingConfig = {
  platformName: "Reconhece",
  slogan: "Plataforma de Cultura",

  logoUrl: "",
  logoIconUrl: "",
  faviconUrl: "",
  loginCoverUrl: "",

  colorPrimary: "#1a3a6b",
  colorSecondary: "#e9ecf2",
  colorAccent: "#2eaadc",
  colorBackground: "#f5f6f9",
  colorForeground: "#0f172a",
  colorButton: "#1a3a6b",
  colorButtonText: "#ffffff",
  colorTextPrimary: "#0f172a",

  sidebarBackground: "#0d1526",
  sidebarForeground: "#c4cdd8",
  sidebarPrimary: "#2eaadc",
  sidebarAccent: "#1a2540",

  layout: "default",
  darkMode: false,
};

// Convert hex to HSL string for CSS vars (e.g. "222 73% 33%")
export function hexToHsl(hex: string): string {
  let r = 0, g = 0, b = 0;
  const h = hex.replace("#", "");
  if (h.length === 3) {
    r = parseInt(h[0] + h[0], 16);
    g = parseInt(h[1] + h[1], 16);
    b = parseInt(h[2] + h[2], 16);
  } else if (h.length === 6) {
    r = parseInt(h.substring(0, 2), 16);
    g = parseInt(h.substring(2, 4), 16);
    b = parseInt(h.substring(4, 6), 16);
  }
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let hue = 0, sat = 0;
  const lig = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    sat = lig > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) hue = ((b - r) / d + 2) / 6;
    else hue = ((r - g) / d + 4) / 6;
  }
  return `${Math.round(hue * 360)} ${Math.round(sat * 100)}% ${Math.round(lig * 100)}%`;
}

export function hslToHex(hslStr: string): string {
  const parts = hslStr.match(/[\d.]+/g);
  if (!parts || parts.length < 3) return "#000000";
  const h = parseFloat(parts[0]) / 360;
  const s = parseFloat(parts[1]) / 100;
  const l = parseFloat(parts[2]) / 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
