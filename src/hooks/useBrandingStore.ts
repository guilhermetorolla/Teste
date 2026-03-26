import { useState, useCallback, useEffect } from "react";
import { BrandingConfig, DEFAULT_BRANDING, hexToHsl } from "@/data/brandingTypes";

const STORAGE_KEY = "reconhece:branding";

function loadBranding(): BrandingConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_BRANDING, ...JSON.parse(raw) } : { ...DEFAULT_BRANDING };
  } catch {
    return { ...DEFAULT_BRANDING };
  }
}

function saveBranding(config: BrandingConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

function applyBrandingToDOM(config: BrandingConfig) {
  const root = document.documentElement;

  // Apply color CSS variables
  root.style.setProperty("--primary", hexToHsl(config.colorPrimary));
  root.style.setProperty("--secondary", hexToHsl(config.colorSecondary));
  root.style.setProperty("--accent", hexToHsl(config.colorAccent));
  root.style.setProperty("--background", hexToHsl(config.colorBackground));
  root.style.setProperty("--foreground", hexToHsl(config.colorForeground));

  // Sidebar
  root.style.setProperty("--sidebar-background", hexToHsl(config.sidebarBackground));
  root.style.setProperty("--sidebar-foreground", hexToHsl(config.sidebarForeground));
  root.style.setProperty("--sidebar-primary", hexToHsl(config.sidebarPrimary));
  root.style.setProperty("--sidebar-accent", hexToHsl(config.sidebarAccent));

  // Ring / gold tokens mapped to primary/accent
  root.style.setProperty("--ring", hexToHsl(config.colorPrimary));
  root.style.setProperty("--gold", hexToHsl(config.colorAccent));

  // Document title
  document.title = config.platformName || "Reconhece";

  // Favicon
  if (config.faviconUrl) {
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = config.faviconUrl;
  }
}

export function useBrandingStore() {
  const [config, setConfig] = useState<BrandingConfig>(loadBranding);

  // Apply branding on mount and when config changes
  useEffect(() => {
    applyBrandingToDOM(config);
  }, [config]);

  const updateConfig = useCallback((updates: Partial<BrandingConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...updates };
      saveBranding(next);
      return next;
    });
  }, []);

  const resetToDefault = useCallback(() => {
    setConfig({ ...DEFAULT_BRANDING });
    saveBranding(DEFAULT_BRANDING);
    // Remove inline styles to restore CSS defaults
    const root = document.documentElement;
    [
      "--primary", "--secondary", "--accent", "--background", "--foreground",
      "--sidebar-background", "--sidebar-foreground", "--sidebar-primary", "--sidebar-accent",
      "--ring", "--gold",
    ].forEach((v) => root.style.removeProperty(v));
    document.title = DEFAULT_BRANDING.platformName;
  }, []);

  return { config, updateConfig, resetToDefault };
}

// Lightweight hook to read branding and apply CSS vars on mount
export function useBranding(): BrandingConfig {
  const [config] = useState<BrandingConfig>(loadBranding);
  useEffect(() => {
    applyBrandingToDOM(config);
  }, [config]);
  return config;
}
