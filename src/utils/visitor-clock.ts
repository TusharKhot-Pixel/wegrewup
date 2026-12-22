import { useState } from "react";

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

export function useVisitorLocation(): string {
  const [location] = useState<string>(() => getFallbackLocationFromTimezone());
  return location;
}
