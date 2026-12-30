import { AppViewLogItem, ExamType, StudentUser } from "../types";
import { getOrCreateDeviceId, getDeviceName } from "../utils/deviceSecurity";
import { fetchAppViewLogsFromCloud, saveAppViewLogsToCloud } from "./firebase";
import { hasAnalyticsConsent } from "../utils/privacyConsent";
import { getAdminAuthHeaders, getAdminToken } from "../utils/adminAuth";

const VIEW_LOGS_STORAGE_KEY = "mcq_app_view_logs_v1";
const SESSION_VISIT_ID_KEY = "mcq_current_visit_session_id";
const MAX_LOCAL_LOGS = 200;

export const VIEW_LOGS_EVENT_NAME = "mimarathiwala_view_logs_updated";

function getOrCreateVisitSessionId(): string {
  if (typeof window === "undefined") return `visit_${Date.now()}`;
  try {
    let sid = sessionStorage.getItem(SESSION_VISIT_ID_KEY);
    if (!sid) {
      sid = `visit_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(SESSION_VISIT_ID_KEY, sid);
    }
    return sid;
  } catch {
    return `visit_${Date.now()}`;
  }
}

export function getAppViewLogs(): AppViewLogItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(VIEW_LOGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => (b.lastActiveAt || b.openedAt || 0) - (a.lastActiveAt || a.openedAt || 0));
  } catch {
    return [];
  }
}

function mergeViewLogs(existing: AppViewLogItem[], incoming: AppViewLogItem[]): AppViewLogItem[] {
  const map = new Map<string, AppViewLogItem>();
  [...existing, ...incoming].forEach((item) => {
    if (!item || !item.sessionId) return;
    const prev = map.get(item.sessionId);
    if (!prev) {
      map.set(item.sessionId, {
        ...item,
        id: item.id || item.sessionId,
        viewsVisited: Array.isArray(item.viewsVisited) ? item.viewsVisited : [],
        totalPageViews: item.totalPageViews || (item.viewsVisited?.length || 1),
      });
    } else {
      const mergedViews = Array.from(
        new Set([...(prev.viewsVisited || []), ...(item.viewsVisited || [])])
      ).slice(0, 30);
      const bestName =
        item.viewerName && item.viewerName !== "Guest Visitor"
          ? item.viewerName
          : prev.viewerName || "Guest Visitor";
      const bestMobile =
        item.viewerMobile && item.viewerMobile !== "Guest"
          ? item.viewerMobile
          : prev.viewerMobile || "Guest";
      const bestRole =
        item.viewerRole && item.viewerRole !== "guest"
          ? item.viewerRole
          : prev.viewerRole || "guest";

      map.set(item.sessionId, {
        ...prev,
        ...item,
        id: item.sessionId,
        viewerName: bestName,
        viewerMobile: bestMobile,
        viewerRole: bestRole,
        openedAt: Math.min(prev.openedAt || item.openedAt || Date.now(), item.openedAt || Date.now()),
        lastActiveAt: Math.max(prev.lastActiveAt || 0, item.lastActiveAt || Date.now()),
        viewsVisited: mergedViews,
        totalPageViews: Math.max(prev.totalPageViews || 0, item.totalPageViews || mergedViews.length || 1),
      });
    }
  });

  return Array.from(map.values())
    .sort((a, b) => (b.lastActiveAt || b.openedAt || 0) - (a.lastActiveAt || a.openedAt || 0))
    .slice(0, MAX_LOCAL_LOGS);
}

let cloudSyncTimeout: ReturnType<typeof setTimeout> | null = null;

/**
 * Records an app open or screen/tab view ONLY after the user consents to analytics tracking.
 */
export function recordAppView(params: {
  viewName: string;
  currentUser: StudentUser | null;
  examTarget: ExamType;
}): AppViewLogItem | null {
  if (typeof window === "undefined") return null;
  if (!hasAnalyticsConsent()) return null;

  try {
    const sessionId = getOrCreateVisitSessionId();
    const now = Date.now();
    const cleanView = String(params.viewName || "home").trim() || "home";
    const existingList = getAppViewLogs();
    const prev = existingList.find((item) => item.sessionId === sessionId);

    const viewerName = params.currentUser?.name?.trim() || "Guest Visitor";
    const viewerMobile = params.currentUser?.mobile?.trim() || "Guest";
    const viewerRole: "student" | "admin" | "guest" =
      params.currentUser?.role === "admin"
        ? "admin"
        : params.currentUser
        ? "student"
        : "guest";

    const nextViews = Array.from(new Set([...(prev?.viewsVisited || []), cleanView])).slice(0, 30);

    const updatedItem: AppViewLogItem = {
      id: sessionId,
      sessionId,
      viewerName:
        viewerName !== "Guest Visitor" ? viewerName : prev?.viewerName || "Guest Visitor",
      viewerMobile:
        viewerMobile !== "Guest" ? viewerMobile : prev?.viewerMobile || "Guest",
      viewerRole: viewerRole !== "guest" ? viewerRole : prev?.viewerRole || "guest",
      examTarget: params.examTarget || prev?.examTarget || "NEET",
      openedAt: prev?.openedAt || now,
      lastActiveAt: now,
      viewsVisited: nextViews,
      totalPageViews: (prev?.totalPageViews || 0) + (prev && prev.viewsVisited.slice(-1)[0] === cleanView ? 0 : 1),
      deviceId: prev?.deviceId || getOrCreateDeviceId(),
      deviceName: prev?.deviceName || getDeviceName(),
      sourceHost: window.location.hostname || "localhost",
    };

    const merged = mergeViewLogs(existingList, [updatedItem]);
    localStorage.setItem(VIEW_LOGS_STORAGE_KEY, JSON.stringify(merged));
    window.dispatchEvent(new CustomEvent(VIEW_LOGS_EVENT_NAME, { detail: merged }));

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ log: updatedItem }),
    }).catch(() => {});

    if (cloudSyncTimeout) clearTimeout(cloudSyncTimeout);
    cloudSyncTimeout = setTimeout(() => {
      saveAppViewLogsToCloud(getAppViewLogs()).catch(() => {});
    }, 2500);

    return updatedItem;
  } catch {
    return null;
  }
}

/**
 * Fetches and reconciles app view logs across Local, Server (/api/views - Admin protected), and Firebase Cloud.
 */
export async function syncAppViewLogs(): Promise<AppViewLogItem[]> {
  const localLogs = getAppViewLogs();
  const hasAdmin = Boolean(getAdminToken());

  const [serverLogs, cloudLogs] = await Promise.all([
    hasAdmin
      ? fetch("/api/views", { headers: getAdminAuthHeaders() })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => (Array.isArray(d?.logs) ? (d.logs as AppViewLogItem[]) : []))
          .catch(() => [])
      : Promise.resolve([]),
    hasAdmin ? fetchAppViewLogsFromCloud().catch(() => []) : Promise.resolve([]),
  ]);

  const unified = mergeViewLogs(localLogs, [...serverLogs, ...cloudLogs]);
  try {
    localStorage.setItem(VIEW_LOGS_STORAGE_KEY, JSON.stringify(unified));
  } catch {}

  if (unified.length > 0 && hasAnalyticsConsent() && typeof window !== "undefined") {
    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logs: unified.slice(0, 50) }),
    }).catch(() => {});
  }

  return unified;
}

export async function clearAllAppViewLogs(): Promise<void> {
  try {
    localStorage.removeItem(VIEW_LOGS_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_VISIT_ID_KEY);
  } catch {}

  await Promise.allSettled([
    getAdminToken()
      ? fetch("/api/views", { method: "DELETE", headers: getAdminAuthHeaders() }).catch(() => {})
      : Promise.resolve(),
    saveAppViewLogsToCloud([]).catch(() => {}),
  ]);

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(VIEW_LOGS_EVENT_NAME, { detail: [] }));
  }
}
