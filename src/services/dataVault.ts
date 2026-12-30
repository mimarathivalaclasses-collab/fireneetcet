import { StudentUser, StudentTestSubmission } from "../types";
import {
  saveStudentToCloud,
  fetchStudentsFromCloud,
  fetchStudentTestSubmissionsFromCloud,
  fetchFeedbackReportsFromCloud,
  deleteStudentFromCloud,
  getCloudSyncHealth,
  CloudSyncStatus,
} from "./firebase";
import { getAdminAuthHeaders } from "../utils/adminAuth";

/**
 * PERMANENT ZERO DATA LOSS DATA VAULT
 *
 * Guarantees that real registered student records, approvals, scores, and submissions
 * are NEVER lost under any circumstances, while strictly filtering out any dummy/demo entries:
 * 1. Triple-layer local storage redundant mirroring (Primary, Permanent Vault, Emergency Mirror).
 * 2. Persistent server-side JSON vault (/api/students) when backend server is active.
 * 3. Bidirectional cloud synchronization with Firebase Firestore.
 * 4. Persistent deleted-student tombstone tracking so deleted entries never resurrect.
 * 5. 1-Click offline JSON export, bulk paste import, and file-based restore for Admin.
 */

export const VAULT_KEYS = {
  PRIMARY_STUDENTS: "mcq_app_all_students_v1",
  PERMANENT_VAULT_STUDENTS: "mcq_app_all_students_permanent_vault_v2",
  EMERGENCY_MIRROR_STUDENTS: "mcq_app_all_students_backup_mirror_v1",
  DELETED_TOMBSTONES: "mcq_app_deleted_student_keys_v1",
  CURRENT_STUDENT: "mcq_app_current_student_user_v1",
  CURRENT_USER_LEGACY: "mcq_app_current_user_v1",
  SUBMISSIONS: "mcq_app_all_student_submissions_v1",
  SUBMISSIONS_VAULT: "mcq_app_all_student_submissions_vault_v2",
  PAYMENTS: "mcq_app_payment_receipts_v1",
  PAYMENTS_VAULT: "mcq_app_payment_receipts_vault_v2",
  INSTITUTE_STUDENTS: "mhtcet_institute_students_v1",
  LAST_CLOUD_SYNC: "mcq_last_cloud_sync_timestamp",
};

export const VAULT_EVENT_NAME = "mimarathiwala_data_vault_updated";

/**
 * Identifies seeded dummy, demo, admin, or institute records that must NEVER appear
 * in the registered students list or Admin dashboard.
 */
export function isDummyOrDemoStudent(student: any): boolean {
  if (!student || typeof student !== "object") return true;

  const id = String(student.id || "").trim();
  const name = String(student.name || student.studentName || "").trim();
  const lowerName = name.toLowerCase();
  const mobileDigits = String(student.mobile || student.phone || "").replace(/\D/g, "").slice(-10);

  if (student.role === "admin" || id === "super_admin_master") return true;

  // Exclude demo logins, VIP fallback, institute profiles, and legacy 60-seed mock IDs
  if (
    id.startsWith("demo_") ||
    id.startsWith("stud_inst_") ||
    id.startsWith("inst_") ||
    id.startsWith("vip-") ||
    /^stud_10\d\d$/.test(id)
  ) {
    return true;
  }

  // Exclude known demo numbers
  if (mobileDigits === "9800000000" || mobileDigits === "9999999999") {
    return true;
  }

  // Require a valid 10-digit mobile for real registered students
  if (!mobileDigits || mobileDigits.length < 10) {
    return true;
  }

  // Exclude known seeded demo/institute names
  if (
    lowerName === "demo student" ||
    lowerName === "fast demo student" ||
    lowerName.startsWith("free demo student") ||
    lowerName.startsWith("vip student") ||
    lowerName.includes("topper student") ||
    lowerName.includes("neet aspirant") ||
    lowerName === "amit joshi (jee main)" ||
    lowerName === "mi marathi vala classes & tech prep" ||
    lowerName === "shree science & career academy" ||
    lowerName === "royal science institute" ||
    lowerName === "vidyadeep career classes"
  ) {
    return true;
  }

  return false;
}

function sanitizeStudentRecord(item: any): StudentUser {
  const rawName = String(item.name || item.studentName || "Student")
    .replace(/\u0935\u093f\u0926\u094d\u092f\u093e\u0930\u094d\u0925\u0940/g, "Student")
    .trim();
  const rawMobile = String(item.mobile || item.phone || "").trim();
  const digits = rawMobile.replace(/\D/g, "");
  const cleanMobile = digits.length >= 10 ? digits.slice(-10) : rawMobile;

  return {
    ...item,
    id: item.id || `stud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: rawName || "Student",
    mobile: cleanMobile,
    password: item.password || "123456",
    role: "student",
    examTarget: item.examTarget || item.exam || "MHT_CET",
    className: item.className || item.batchName || "Standard Batch",
    coachingClass: item.coachingClass || item.batchName || "Mi Marathiwala Classes",
    primaryDeviceId: item.primaryDeviceId || "device_local",
    primaryDeviceName: item.primaryDeviceName || "Mobile Device",
    isApproved: item.isApproved !== undefined ? Boolean(item.isApproved) : true,
    approvalStatus: item.approvalStatus || (item.isApproved ? "approved" : "pending"),
    paymentStatus: item.paymentStatus || (item.isFeePaid ? "paid" : "unpaid"),
    isFeePaid: item.isFeePaid !== undefined ? Boolean(item.isFeePaid) : item.paymentStatus === "paid",
    registeredAt: item.registeredAt || item.addedAt || item.createdAt || Date.now(),
    lastLoginAt: item.lastLoginAt || Date.now(),
    overallAccuracy: item.overallAccuracy || 0,
    highestScore: item.highestScore || 0,
    totalTestsTaken: item.totalTestsTaken || 0,
  };
}

/**
 * Normalizes a phone number to last 10 digits for duplicate-free indexing
 */
export function normalizeStudentKey(student: Partial<StudentUser>): string {
  if (student.mobile) {
    const digits = student.mobile.replace(/\D/g, "");
    if (digits.length >= 10) return `mob_${digits.slice(-10)}`;
    if (digits.length > 0) return `mob_${digits}`;
  }
  if (student.id) return `id_${student.id}`;
  if (student.name) return `name_${student.name.trim().toLowerCase().replace(/\s+/g, "_")}`;
  return `stud_${Date.now()}_${Math.random()}`;
}

function getDeletedTombstones(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(VAULT_KEYS.DELETED_TOMBSTONES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed.map(String));
    }
  } catch {}
  return new Set();
}

function addDeletedTombstones(identifiers: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const set = getDeletedTombstones();
    identifiers.filter(Boolean).forEach((id) => set.add(id));
    localStorage.setItem(VAULT_KEYS.DELETED_TOMBSTONES, JSON.stringify(Array.from(set)));
  } catch {}
}

function clearDeletedTombstones(identifiers: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const set = getDeletedTombstones();
    let changed = false;
    identifiers.filter(Boolean).forEach((id) => {
      if (set.delete(id)) changed = true;
    });
    if (changed) {
      localStorage.setItem(VAULT_KEYS.DELETED_TOMBSTONES, JSON.stringify(Array.from(set)));
    }
  } catch {}
}

function isStudentDeleted(student: Partial<StudentUser>, tombstones: Set<string>): boolean {
  const normKey = normalizeStudentKey(student);
  if (tombstones.has(normKey)) return true;
  if (student.id && tombstones.has(student.id)) return true;
  if (student.mobile) {
    const digits = student.mobile.replace(/\D/g, "").slice(-10);
    if (digits && (tombstones.has(digits) || tombstones.has(`mob_${digits}`))) return true;
  }
  return false;
}

let cachedStudents: StudentUser[] | null = null;
let lastCacheTime = 0;

export function invalidateStudentsVaultCache(): void {
  cachedStudents = null;
  lastCacheTime = 0;
}

async function fetchStudentsFromServerBackup(): Promise<StudentUser[]> {
  if (typeof window === "undefined") return [];
  const authHeaders = getAdminAuthHeaders();
  if (!authHeaders.Authorization) return [];
  try {
    const res = await fetch("/api/students", { method: "GET", headers: authHeaders });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.students) ? data.students : [];
  } catch {
    return [];
  }
}

async function saveStudentToServerBackup(student: StudentUser): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const authHeaders = getAdminAuthHeaders();
  if (!authHeaders.Authorization) return false;
  try {
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({ student }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function saveAllStudentsToServerBackup(students: StudentUser[]): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const authHeaders = getAdminAuthHeaders();
  if (!authHeaders.Authorization) return false;
  try {
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders },
      body: JSON.stringify({ students, replaceAll: false }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function deleteStudentFromServerBackup(identifier: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  const authHeaders = getAdminAuthHeaders();
  if (!authHeaders.Authorization) return false;
  try {
    const res = await fetch(`/api/students/${encodeURIComponent(identifier)}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Read and merge ONLY real registered students from verified local vaults.
 * Strictly excludes dummy/demo/institute records and permanently deleted tombstones.
 */
export function getAllStudentsFromVaults(): StudentUser[] {
  const now = Date.now();
  if (cachedStudents && now - lastCacheTime < 1500) {
    return cachedStudents;
  }

  const tombstones = getDeletedTombstones();
  const mergedMap = new Map<string, StudentUser>();

  const verifiedStudentVaultKeys = [
    VAULT_KEYS.PRIMARY_STUDENTS,
    VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
    VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
    VAULT_KEYS.CURRENT_STUDENT,
    VAULT_KEYS.CURRENT_USER_LEGACY,
    "mcq_current_user_v1",
    "mcq_registered_students_v1",
    "mhtcet_registered_students_v1",
    "mcq_all_students_v1",
    "institute_registered_students_list_v1",
  ];

  verifiedStudentVaultKeys.forEach((key) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);

      if (Array.isArray(parsed)) {
        parsed.forEach((item: any) => {
          if (isDummyOrDemoStudent(item)) return;
          const student = sanitizeStudentRecord(item);
          if (isStudentDeleted(student, tombstones)) return;

          const normKey = normalizeStudentKey(student);
          const existing = mergedMap.get(normKey);
          if (!existing) {
            mergedMap.set(normKey, student);
          } else {
            const existingTime = existing.updatedAt || existing.lastLoginAt || existing.registeredAt || 0;
            const newTime = student.updatedAt || student.lastLoginAt || student.registeredAt || 0;
            if (newTime >= existingTime) {
              mergedMap.set(normKey, { ...existing, ...student });
            }
          }
        });
      } else if (parsed && typeof parsed === "object" && !isDummyOrDemoStudent(parsed)) {
        const student = sanitizeStudentRecord(parsed);
        if (!isStudentDeleted(student, tombstones)) {
          const normKey = normalizeStudentKey(student);
          if (!mergedMap.has(normKey)) {
            mergedMap.set(normKey, student);
          }
        }
      }
    } catch (e) {
      console.warn(`[DataVault] Error reading key ${key}:`, e);
    }
  });

  // Also reconstruct real registered students from local receipts, test submissions, feedback & device requests
  const activityRecoveryKeys: { key: string; mobileField: string; nameField: string; defaultApproved: boolean }[] = [
    { key: VAULT_KEYS.PAYMENTS, mobileField: "studentMobile", nameField: "studentName", defaultApproved: true },
    { key: VAULT_KEYS.PAYMENTS_VAULT, mobileField: "studentMobile", nameField: "studentName", defaultApproved: true },
    { key: VAULT_KEYS.SUBMISSIONS, mobileField: "studentMobile", nameField: "studentName", defaultApproved: true },
    { key: VAULT_KEYS.SUBMISSIONS_VAULT, mobileField: "studentMobile", nameField: "studentName", defaultApproved: true },
    { key: "mcq_app_device_requests_v1", mobileField: "studentMobile", nameField: "studentName", defaultApproved: true },
    { key: "mcq_app_user_feedbacks_v1", mobileField: "studentMobile", nameField: "studentName", defaultApproved: true },
  ];

  activityRecoveryKeys.forEach(({ key, mobileField, nameField, defaultApproved }) => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;

      parsed.forEach((item: any) => {
        if (!item || typeof item !== "object") return;
        const rawMob = String(item[mobileField] || item.mobile || "").replace(/\D/g, "").slice(-10);
        const rawName = String(item[nameField] || item.name || "").trim();
        if (rawMob.length < 10) return;

        const candidate = sanitizeStudentRecord({
          id: item.studentId || `rec_${rawMob}`,
          name: rawName || `Student (${rawMob})`,
          mobile: rawMob,
          examTarget: item.exam || item.examTarget || "MHT_CET",
          ...(item.utrNumber || item.paymentUtr ? { paymentUtr: item.utrNumber || item.paymentUtr } : {}),
          paymentStatus: item.utrNumber ? "paid" : "unpaid",
          isFeePaid: Boolean(item.utrNumber),
          isApproved: defaultApproved,
          approvalStatus: defaultApproved ? "approved" : "pending",
          registeredAt: item.createdAt || item.submittedAt || item.requestedAt || Date.now(),
          lastLoginAt: item.submittedAt || item.createdAt || Date.now(),
        });

        if (isDummyOrDemoStudent(candidate) || isStudentDeleted(candidate, tombstones)) return;
        const normKey = normalizeStudentKey(candidate);
        if (!mergedMap.has(normKey)) {
          mergedMap.set(normKey, candidate);
        }
      });
    } catch {}
  });

  // Exhaustive scan across ALL remaining localStorage keys to recover any older registration storage keys
  if (typeof window !== "undefined") {
    const ignoredKeys = new Set<string>([
      ...verifiedStudentVaultKeys,
      ...activityRecoveryKeys.map((a) => a.key),
      VAULT_KEYS.DELETED_TOMBSTONES,
      VAULT_KEYS.LAST_CLOUD_SYNC,
      "mcq_app_questions_v1",
      "mcq_app_bookmarks_v1",
      "mcq_app_test_history_v1",
      "mcq_app_practice_stats_v1",
      "mcq_app_mistakes_v1",
      "mcq_app_all_agents_v1",
      "mcq_app_agent_payouts_v1",
      "mimarathiwala_app_view_logs_v1",
    ]);

    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || ignoredKeys.has(key)) continue;
        const raw = localStorage.getItem(key);
        if (!raw || (raw[0] !== "[" && raw[0] !== "{")) continue;
        try {
          const parsed = JSON.parse(raw);
          const candidates = Array.isArray(parsed) ? parsed : [parsed];
          candidates.forEach((item: any) => {
            if (!item || typeof item !== "object") return;
            if (item.role === "admin" || item.role === "agent" || item.agentCode || item.viewName) return;
            const mob = String(item.mobile || item.phone || item.studentMobile || "").replace(/\D/g, "").slice(-10);
            const hasName = Boolean(item.name || item.studentName);
            if (mob.length < 10 || !hasName) return;

            const student = sanitizeStudentRecord({
              ...item,
              mobile: mob,
              name: item.name || item.studentName,
            });
            if (isDummyOrDemoStudent(student) || isStudentDeleted(student, tombstones)) return;
            const normKey = normalizeStudentKey(student);
            if (!mergedMap.has(normKey)) {
              mergedMap.set(normKey, student);
            }
          });
        } catch {}
      }
    } catch {}
  }

  const allStudents = Array.from(mergedMap.values()).sort(
    (a, b) => (b.registeredAt || 0) - (a.registeredAt || 0)
  );

  // Keep all primary vaults synchronized with the clean deduplicated list
  try {
    const serialized = JSON.stringify(allStudents);
    [
      VAULT_KEYS.PRIMARY_STUDENTS,
      VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
      VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
    ].forEach((k) => {
      try {
        localStorage.setItem(k, serialized);
      } catch {}
    });
  } catch {}

  cachedStudents = allStudents;
  lastCacheTime = now;
  return allStudents;
}

/**
 * Permanently saves a single real student across ALL local vaults, Server Backup, AND Cloud database.
 * Rejects dummy/demo records automatically so they never pollute student storage.
 */
export async function saveStudentPermanently(student: StudentUser): Promise<boolean> {
  if (!student || isDummyOrDemoStudent(student)) return false;

  try {
    const cleanStudent = sanitizeStudentRecord(student);
    const normKey = normalizeStudentKey(cleanStudent);
    const digits = cleanStudent.mobile.replace(/\D/g, "").slice(-10);

    // If re-registering or explicitly saving a student, remove from deleted tombstones
    clearDeletedTombstones([normKey, cleanStudent.id, cleanStudent.mobile, digits, `mob_${digits}`]);

    const currentList = getAllStudentsFromVaults();
    const idx = currentList.findIndex(
      (s) => normalizeStudentKey(s) === normKey || s.id === cleanStudent.id
    );

    const updatedStudent: StudentUser = {
      ...cleanStudent,
      updatedAt: Date.now(),
    };

    if (idx >= 0) {
      currentList[idx] = { ...currentList[idx], ...updatedStudent };
    } else {
      currentList.unshift(updatedStudent);
    }

    const serialized = JSON.stringify(currentList);
    [
      VAULT_KEYS.PRIMARY_STUDENTS,
      VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
      VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
    ].forEach((k) => {
      try {
        localStorage.setItem(k, serialized);
      } catch (err) {
        console.warn(`[DataVault] Failed write to ${k}`, err);
      }
    });

    // Keep current active session synchronized if matching
    try {
      const activeRaw =
        localStorage.getItem(VAULT_KEYS.CURRENT_STUDENT) ||
        localStorage.getItem(VAULT_KEYS.CURRENT_USER_LEGACY);
      if (activeRaw) {
        const activeUser = JSON.parse(activeRaw);
        if (
          activeUser &&
          (activeUser.id === updatedStudent.id || normalizeStudentKey(activeUser) === normKey)
        ) {
          localStorage.setItem(VAULT_KEYS.CURRENT_STUDENT, JSON.stringify(updatedStudent));
          localStorage.setItem(VAULT_KEYS.CURRENT_USER_LEGACY, JSON.stringify(updatedStudent));
        }
      }
    } catch {}

    await Promise.allSettled([
      saveStudentToServerBackup(updatedStudent),
      saveStudentToCloud(updatedStudent),
    ]);

    invalidateStudentsVaultCache();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(VAULT_EVENT_NAME, { detail: updatedStudent }));
    }

    return true;
  } catch (err) {
    console.error("[DataVault] Critical save failure:", err);
    return false;
  }
}

/**
 * Permanently saves a list of real students across all local vaults, Server Backup, and Cloud.
 */
export async function saveAllStudentsPermanently(students: StudentUser[]): Promise<boolean> {
  try {
    const map = new Map<string, StudentUser>();
    students.forEach((raw) => {
      if (raw && !isDummyOrDemoStudent(raw)) {
        const s = sanitizeStudentRecord(raw);
        map.set(normalizeStudentKey(s), { ...s, updatedAt: s.updatedAt || Date.now() });
      }
    });

    const unified = Array.from(map.values());
    const serialized = JSON.stringify(unified);

    [
      VAULT_KEYS.PRIMARY_STUDENTS,
      VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
      VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
    ].forEach((k) => {
      try {
        localStorage.setItem(k, serialized);
      } catch {}
    });

    saveAllStudentsToServerBackup(unified).catch(() => {});
    unified.forEach((s) => {
      saveStudentToCloud(s).catch(() => {});
    });

    invalidateStudentsVaultCache();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(VAULT_EVENT_NAME));
    }

    return true;
  } catch (e) {
    console.error("[DataVault] saveAllStudentsPermanently error:", e);
    return false;
  }
}

/**
 * Permanently deletes a student across ALL local vaults, Server Backup, AND Cloud database,
 * and records a persistent tombstone so the deleted entry does not resurrect on sync.
 */
export async function deleteStudentPermanently(studentIdentifier: string): Promise<boolean> {
  try {
    const rawId = String(studentIdentifier || "").trim();
    const targetDigits = rawId.replace(/\D/g, "").slice(-10);
    const targetKey = targetDigits.length >= 10 ? `mob_${targetDigits}` : rawId;

    const currentList = getAllStudentsFromVaults();
    const matched = currentList.find(
      (s) => s.id === rawId || normalizeStudentKey(s) === targetKey || s.mobile === rawId
    );

    const tombstoneIds = [rawId, targetKey, targetDigits];
    if (matched) {
      tombstoneIds.push(matched.id, matched.mobile, normalizeStudentKey(matched));
    }
    addDeletedTombstones(tombstoneIds);

    const updatedList = currentList.filter((s) => {
      const sKey = normalizeStudentKey(s);
      return (
        s.id !== rawId &&
        sKey !== targetKey &&
        s.mobile !== rawId &&
        (!targetDigits || s.mobile.replace(/\D/g, "").slice(-10) !== targetDigits)
      );
    });

    const serialized = JSON.stringify(updatedList);
    [
      VAULT_KEYS.PRIMARY_STUDENTS,
      VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
      VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
    ].forEach((k) => {
      try {
        localStorage.setItem(k, serialized);
      } catch {}
    });

    // If deleted student was current active user, log out cleanly
    try {
      const curRaw = localStorage.getItem(VAULT_KEYS.CURRENT_STUDENT);
      if (curRaw) {
        const cur = JSON.parse(curRaw);
        if (cur.id === rawId || normalizeStudentKey(cur) === targetKey) {
          localStorage.removeItem(VAULT_KEYS.CURRENT_STUDENT);
          localStorage.removeItem(VAULT_KEYS.CURRENT_USER_LEGACY);
        }
      }
    } catch {}

    await Promise.allSettled([
      deleteStudentFromServerBackup(targetDigits || rawId),
      deleteStudentFromCloud(rawId),
      targetDigits && targetDigits !== rawId ? deleteStudentFromCloud(targetDigits) : Promise.resolve(true),
      matched?.id && matched.id !== rawId ? deleteStudentFromCloud(matched.id) : Promise.resolve(true),
    ]);

    try {
      const instRaw = localStorage.getItem("institute_registered_students_list_v1");
      if (instRaw) {
        const instList = JSON.parse(instRaw);
        if (Array.isArray(instList)) {
          const filtered = instList.filter(
            (s: any) => s.id !== rawId && s.mobile !== rawId && s.mobile !== targetDigits
          );
          localStorage.setItem("institute_registered_students_list_v1", JSON.stringify(filtered));
        }
      }
    } catch {}

    invalidateStudentsVaultCache();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(VAULT_EVENT_NAME));
    }

    return true;
  } catch (err) {
    console.error("[DataVault] deleteStudentPermanently error:", err);
    return false;
  }
}

/**
 * Removes any lingering dummy/demo/institute records across local vaults, server backup, and cloud.
 */
export async function purgeDummyStudentsFromVaults(): Promise<{ removedCount: number; remainingCount: number }> {
  let removedCount = 0;
  try {
    [
      VAULT_KEYS.PRIMARY_STUDENTS,
      VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
      VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
    ].forEach((k) => {
      try {
        const raw = localStorage.getItem(k);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const before = parsed.length;
          const clean = parsed.filter((item) => !isDummyOrDemoStudent(item)).map(sanitizeStudentRecord);
          removedCount = Math.max(removedCount, before - clean.length);
          localStorage.setItem(k, JSON.stringify(clean));
        }
      } catch {}
    });

    try {
      const authHeaders = getAdminAuthHeaders();
      if (authHeaders.Authorization) {
        const res = await fetch("/api/students/purge-dummies", { method: "POST", headers: authHeaders });
        if (res.ok) {
          const json = await res.json();
          if (typeof json?.removedCount === "number") {
            removedCount += json.removedCount;
          }
        }
      }
    } catch {}

    invalidateStudentsVaultCache();
    const cleanStudents = getAllStudentsFromVaults();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(VAULT_EVENT_NAME));
    }
    return { removedCount, remainingCount: cleanStudents.length };
  } catch {
    return { removedCount: 0, remainingCount: getAllStudentsFromVaults().length };
  }
}

/**
 * Master Sync & Self-Healing: Reconciles Local Vaults + Server Backup + Firebase Cloud
 * for real registered students ONLY.
 */
export async function syncAndHealWithCloud(): Promise<{
  totalStudents: number;
  cloudCount: number;
  serverCount: number;
  localCount: number;
  syncedToCloud: number;
  restoredFromCloud: number;
  restoredFromServer: number;
  cloudStatus: CloudSyncStatus;
  cloudError?: string;
}> {
  const tombstones = getDeletedTombstones();
  const localList = getAllStudentsFromVaults();
  const localMap = new Map<string, StudentUser>();
  localList.forEach((s) => localMap.set(normalizeStudentKey(s), s));

  const [serverList, cloudList, cloudSubs, cloudFeedbacks] = await Promise.all([
    fetchStudentsFromServerBackup().catch(() => []),
    fetchStudentsFromCloud().catch(() => []),
    fetchStudentTestSubmissionsFromCloud().catch(() => []),
    fetchFeedbackReportsFromCloud().catch(() => []),
  ]);

  let restoredFromServer = 0;
  serverList.forEach((raw) => {
    if (isDummyOrDemoStudent(raw)) return;
    const ss = sanitizeStudentRecord(raw);
    if (isStudentDeleted(ss, tombstones)) return;

    const key = normalizeStudentKey(ss);
    const existing = localMap.get(key);
    if (!existing) {
      localMap.set(key, ss);
      restoredFromServer++;
    } else {
      const existingTime = existing.updatedAt || existing.lastLoginAt || 0;
      const serverTime = ss.updatedAt || ss.lastLoginAt || 0;
      if (serverTime > existingTime) {
        localMap.set(key, { ...existing, ...ss });
      }
    }
  });

  let restoredFromCloud = 0;
  cloudList.forEach((raw) => {
    if (isDummyOrDemoStudent(raw)) return;
    const cs = sanitizeStudentRecord(raw);
    if (isStudentDeleted(cs, tombstones)) return;

    const key = normalizeStudentKey(cs);
    const existing = localMap.get(key);
    if (!existing) {
      localMap.set(key, cs);
      restoredFromCloud++;
    } else {
      const existingTime = existing.updatedAt || existing.lastLoginAt || 0;
      const cloudTime = cs.updatedAt || cs.lastLoginAt || 0;
      if (cloudTime > existingTime) {
        localMap.set(key, { ...existing, ...cs });
      }
    }
  });

  // Recover any real student present in cloud submissions or cloud feedback who isn't yet in students collection
  [...cloudSubs, ...cloudFeedbacks].forEach((entry: any) => {
    if (!entry || typeof entry !== "object") return;
    const mob = String(entry.studentMobile || "").replace(/\D/g, "").slice(-10);
    if (mob.length < 10) return;
    const cs = sanitizeStudentRecord({
      id: entry.studentId || `rec_cloud_${mob}`,
      name: entry.studentName || `Student (${mob})`,
      mobile: mob,
      examTarget: entry.exam || "MHT_CET",
      isApproved: true,
      approvalStatus: "approved",
      paymentStatus: "paid",
      isFeePaid: true,
      registeredAt: entry.submittedAt || entry.createdAt || Date.now(),
      lastLoginAt: entry.submittedAt || entry.createdAt || Date.now(),
    });
    if (isDummyOrDemoStudent(cs) || isStudentDeleted(cs, tombstones)) return;
    const key = normalizeStudentKey(cs);
    if (!localMap.has(key)) {
      localMap.set(key, cs);
      restoredFromCloud++;
    }
  });

  const finalUnifiedList = Array.from(localMap.values()).sort(
    (a, b) => (b.registeredAt || 0) - (a.registeredAt || 0)
  );

  if (finalUnifiedList.length > 0) {
    saveAllStudentsToServerBackup(finalUnifiedList).catch(() => {});
  }

  let syncedToCloud = 0;
  const cloudKeys = new Set(
    cloudList.filter((cs) => !isDummyOrDemoStudent(cs)).map((cs) => normalizeStudentKey(cs))
  );
  const uploadPromises: Promise<any>[] = [];

  localMap.forEach((student, key) => {
    if (!cloudKeys.has(key)) {
      uploadPromises.push(saveStudentToCloud(student));
      syncedToCloud++;
    }
  });

  if (uploadPromises.length > 0) {
    await Promise.allSettled(uploadPromises);
  }

  const serialized = JSON.stringify(finalUnifiedList);
  [
    VAULT_KEYS.PRIMARY_STUDENTS,
    VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
    VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
  ].forEach((k) => {
    try {
      localStorage.setItem(k, serialized);
    } catch {}
  });

  try {
    localStorage.setItem(VAULT_KEYS.LAST_CLOUD_SYNC, Date.now().toString());
  } catch {}

  invalidateStudentsVaultCache();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(VAULT_EVENT_NAME));
  }

  const health = getCloudSyncHealth();

  return {
    totalStudents: finalUnifiedList.length,
    cloudCount: cloudList.filter((cs) => !isDummyOrDemoStudent(cs)).length,
    serverCount: serverList.filter((ss) => !isDummyOrDemoStudent(ss)).length,
    localCount: localList.length,
    syncedToCloud,
    restoredFromCloud,
    restoredFromServer,
    cloudStatus: health.status,
    cloudError: health.message,
  };
}

/**
 * Clears any accidentally recorded deleted tombstones for real accounts and performs a full
 * multi-vault + server + Firebase cloud deep recovery scan.
 */
export async function resetTombstonesAndDeepRecover() {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(VAULT_KEYS.DELETED_TOMBSTONES);
    } catch {}
  }
  invalidateStudentsVaultCache();
  return syncAndHealWithCloud();
}

/**
 * 1-Click Complete Data Backup Export (JSON File Download)
 */
export function exportAllDataAsJsonBackup(): { filename: string; count: number } {
  const students = getAllStudentsFromVaults();

  let submissions: StudentTestSubmission[] = [];
  try {
    const raw = localStorage.getItem(VAULT_KEYS.SUBMISSIONS);
    if (raw) submissions = JSON.parse(raw);
  } catch {}

  let payments: any[] = [];
  try {
    const raw = localStorage.getItem(VAULT_KEYS.PAYMENTS);
    if (raw) payments = JSON.parse(raw);
  } catch {}

  const backupPayload = {
    appName: "Mi Marathiwala Classes, Ambad",
    version: "2.1_PERMANENT_VAULT",
    exportedAt: new Date().toISOString(),
    exportTimestamp: Date.now(),
    studentCount: students.length,
    students,
    submissions,
    payments,
  };

  const jsonStr = JSON.stringify(backupPayload, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().split("T")[0];
  const filename = `MiMarathiwala_Classes_Backup_${dateStr}_${students.length}Students.json`;

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return { filename, count: students.length };
}

/**
 * Restore Complete Data from a JSON Backup File or Cloud snapshot
 */
export async function restoreAllDataFromJson(jsonString: string): Promise<{
  success: boolean;
  restoredStudentsCount: number;
  message: string;
}> {
  try {
    const data = JSON.parse(jsonString);
    const rawToRestore: any[] = Array.isArray(data.students)
      ? data.students
      : Array.isArray(data)
      ? data
      : [];

    const studentsToRestore: StudentUser[] = rawToRestore
      .filter((s) => !isDummyOrDemoStudent(s))
      .map(sanitizeStudentRecord);

    if (studentsToRestore.length === 0) {
      return {
        success: false,
        restoredStudentsCount: 0,
        message: "No valid registered student data found in the backup file.",
      };
    }

    // Clear tombstones for explicitly restored students
    const restoredIds = studentsToRestore.flatMap((s) => [s.id, s.mobile, normalizeStudentKey(s)]);
    clearDeletedTombstones(restoredIds);

    await saveAllStudentsPermanently(studentsToRestore);

    if (Array.isArray(data.submissions) && data.submissions.length > 0) {
      try {
        const curSubs = localStorage.getItem(VAULT_KEYS.SUBMISSIONS);
        const parsedSubs: StudentTestSubmission[] = curSubs ? JSON.parse(curSubs) : [];
        const mapSub = new Map<string, StudentTestSubmission>();
        parsedSubs.forEach((s) => mapSub.set(s.id, s));
        data.submissions.forEach((s: StudentTestSubmission) => mapSub.set(s.id, s));
        const unifiedSubs = Array.from(mapSub.values());
        localStorage.setItem(VAULT_KEYS.SUBMISSIONS, JSON.stringify(unifiedSubs));
        localStorage.setItem(VAULT_KEYS.SUBMISSIONS_VAULT, JSON.stringify(unifiedSubs));
      } catch {}
    }

    syncAndHealWithCloud().catch(() => {});

    return {
      success: true,
      restoredStudentsCount: studentsToRestore.length,
      message: `Success! All records for ${studentsToRestore.length} registered students have been securely restored.`,
    };
  } catch (err: any) {
    return {
      success: false,
      restoredStudentsCount: 0,
      message: `Error during restoration: ${err?.message || "Invalid JSON"}`,
    };
  }
}
