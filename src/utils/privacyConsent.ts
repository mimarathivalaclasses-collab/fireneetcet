export type PrivacyConsentState = "accepted" | "essential_only" | "unset";

const CONSENT_STORAGE_KEY = "mimarathiwala_privacy_consent_v1";
export const CONSENT_EVENT_NAME = "mimarathiwala_consent_updated";
export const CURRENT_PRIVACY_VERSION = "2026-12-v1";

export interface StoredConsentRecord {
  status: Exclude<PrivacyConsentState, "unset">;
  version: string;
  updatedAt: number;
}

export function getPrivacyConsentRecord(): StoredConsentRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && (parsed.status === "accepted" || parsed.status === "essential_only")) {
      return parsed as StoredConsentRecord;
    }
  } catch {}
  return null;
}

export function getPrivacyConsent(): PrivacyConsentState {
  return getPrivacyConsentRecord()?.status || "unset";
}

export function hasAnalyticsConsent(): boolean {
  return getPrivacyConsent() === "accepted";
}

export function setPrivacyConsent(status: Exclude<PrivacyConsentState, "unset">): void {
  if (typeof window === "undefined") return;
  const record: StoredConsentRecord = {
    status,
    version: CURRENT_PRIVACY_VERSION,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {}
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT_NAME, { detail: record }));
}

export function openCookieSettingsBanner(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("mimarathiwala_open_cookie_settings"));
}
