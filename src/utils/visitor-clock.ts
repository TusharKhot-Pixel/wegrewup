import { useEffect, useState } from "react";

const STORAGE_KEY = "wegrewup_visitor_location";

let memoryLocation: string | null = null;
let inflightLookup: Promise<string | null> | null = null;

export interface VisitorTimeParts {
  h: string;
  m: string;
  tz: string;
}

export function getVisitorTimeParts(): VisitorTimeParts {
  const now = new Date();
  let h = String(now.getHours()).padStart(2, "0");
  let m = String(now.getMinutes()).padStart(2, "0");
  let tz = "";

  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(now);

    const hourPart = parts.find((p) => p.type === "hour")?.value;
    const minPart = parts.find((p) => p.type === "minute")?.value;
    if (hourPart) h = hourPart.slice(-2).padStart(2, "0");
    if (minPart) m = minPart.slice(-2).padStart(2, "0");
  } catch {
    // Fallback to Date getters above
  }

  try {
    const tzPart = new Intl.DateTimeFormat("en-US", {
      timeZoneName: "short",
    })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName")?.value;
    if (tzPart && /^[A-Z]{2,5}$/.test(tzPart)) {
      tz = tzPart;
    }
  } catch {
    // Omit short timezone abbreviation if unavailable
  }

  return { h, m, tz };
}

export function getFallbackLocationFromTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz || tz === "UTC" || tz.startsWith("Etc/")) {
      return "Local";
    }
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") {
      return "India";
    }
    const segment = tz.split("/").pop();
    if (!segment) return "Local";
    return segment.replace(/_/g, " ");
  } catch {
    return "Local";
  }
}

function readCachedLocation(): string | null {
  if (memoryLocation) return memoryLocation;
  if (typeof window === "undefined") return null;
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (stored && stored.trim()) {
      memoryLocation = stored.trim();
      return memoryLocation;
    }
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function saveCachedLocation(value: string) {
  memoryLocation = value;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Ignore storage access errors
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 3500): Promise<Record<string, unknown> | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Record<string, unknown>;
    return data && typeof data === "object" ? data : null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function formatLocation(city: unknown, country: unknown): string | null {
  const c = typeof city === "string" ? city.trim() : "";
  const co = typeof country === "string" ? country.trim() : "";
  if (c && co) return `${c}, ${co}`;
  if (c) return c;
  if (co) return co;
  return null;
}

async function resolveVisitorLocation(): Promise<string | null> {
  const cached = readCachedLocation();
  if (cached) return cached;

  if (!inflightLookup) {
    inflightLookup = (async () => {
      const primary = await fetchJsonWithTimeout("https://ipapi.co/json/");
      if (primary && !primary.error) {
        const formatted = formatLocation(primary.city, primary.country_name ?? primary.country);
        if (formatted) {
          saveCachedLocation(formatted);
          return formatted;
        }
      }

      const fallback = await fetchJsonWithTimeout("https://ipwho.is/");
      if (fallback && fallback.success !== false) {
        const formatted = formatLocation(fallback.city, fallback.country);
        if (formatted) {
          saveCachedLocation(formatted);
          return formatted;
        }
      }

      return null;
    })();
  }

  return inflightLookup;
}

export function useVisitorLocation(): string {
  const [location, setLocation] = useState<string>(() => {
    const cached = readCachedLocation();
    return cached ?? getFallbackLocationFromTimezone();
  });

  useEffect(() => {
    let active = true;
    resolveVisitorLocation().then((resolved) => {
      if (active && resolved) {
        setLocation(resolved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return location;
}
