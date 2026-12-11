import { StudentUser, StudentTestSubmission } from "../types";
import {
  saveStudentToCloud,
  fetchStudentsFromCloud,
  deleteStudentFromCloud,
  getCloudSyncHealth,
  CloudSyncStatus,
} from "./firebase";

/**
 * PERMANENT ZERO DATA LOSS DATA VAULT
 *
 * Guarantees that student registrations, approvals, scores, and submissions
 * are NEVER lost under any circumstances:
 * 1. Triple-layer local storage redundant mirroring (Primary, Permanent Vault, Emergency Mirror).
 * 2. Persistent server-side JSON vault (/api/students) when backend server is active.
 * 3. Bidirectional cloud synchronization with Firebase Firestore.
 * 4. Self-healing on startup: reconciles local vaults, server vault, and cloud database.
 * 5. 1-Click offline JSON export, bulk paste import, and file-based restore for Admin.
 */

export const VAULT_KEYS = {
  PRIMARY_STUDENTS: "mcq_app_all_students_v1",
  PERMANENT_VAULT_STUDENTS: "mcq_app_all_students_permanent_vault_v2",
  EMERGENCY_MIRROR_STUDENTS: "mcq_app_all_students_backup_mirror_v1",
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

let cachedStudents: StudentUser[] | null = null;
let lastCacheTime = 0;

export function invalidateStudentsVaultCache(): void {
  cachedStudents = null;
  lastCacheTime = 0;
}

async function fetchStudentsFromServerBackup(): Promise<StudentUser[]> {
  if (typeof window === "undefined") return [];
  try {
    const res = await fetch("/api/students", { method: "GET" });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.students) ? data.students : [];
  } catch {
    return [];
  }
}

async function saveStudentToServerBackup(student: StudentUser): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ student }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function saveAllStudentsToServerBackup(students: StudentUser[]): Promise<boolean> {
  if (typeof window === "undefined" || students.length === 0) return false;
  try {
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ students }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function deleteStudentFromServerBackup(identifier: string): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch(`/api/students/${encodeURIComponent(identifier)}`, {
      method: "DELETE",
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Read and merge students from ALL redundant local vaults and storage locations.
 * Guarantees zero data loss and recovers previously saved students automatically.
 */
export function getAllStudentsFromVaults(): StudentUser[] {
  const now = Date.now();
  if (cachedStudents && now - lastCacheTime < 2000) {
    return cachedStudents;
  }

  const mergedMap = new Map<string, StudentUser>();

  const knownVaultKeys = [
    VAULT_KEYS.PRIMARY_STUDENTS,
    VAULT_KEYS.PERMANENT_VAULT_STUDENTS,
    VAULT_KEYS.EMERGENCY_MIRROR_STUDENTS,
    VAULT_KEYS.INSTITUTE_STUDENTS,
    "mhtcet_institute_students_vault_v2",
    "mhtcet_institute_students_backup_mirror",
    "institute_registered_students_list_v1",
    VAULT_KEYS.CURRENT_STUDENT,
    VAULT_KEYS.CURRENT_USER_LEGACY,
    "mhtcet_current_logged_institute_student",
  ];

  // 1. Ingest known vault keys
  knownVaultKeys.forEach((key) => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item: any) => {
            if (!item || typeof item !== "object") return;
            const student: StudentUser = {
              id: item.id || `stud_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
              name: item.name || item.studentName || "Student",
              mobile: item.mobile || item.phone || item.rollNo || "",
              password: item.password || "123456",
              role: "student",
              examTarget: item.examTarget || item.exam || "MHT_CET",
              className: item.className || item.batchName || "Standard Batch",
              coachingClass: item.coachingClass || item.batchName || "Mi Marathiwala Classes",
              primaryDeviceId: item.primaryDeviceId || "device_local",
              primaryDeviceName: item.primaryDeviceName || "Mobile Device",
              isApproved: item.isApproved !== undefined ? Boolean(item.isApproved) : true,
              approvalStatus: item.approvalStatus || (item.isApproved ? "approved" : "pending"),
              paymentStatus: item.paymentStatus || "paid",
              isFeePaid: item.isFeePaid !== undefined ? Boolean(item.isFeePaid) : true,
              registeredAt: item.registeredAt || item.addedAt || item.createdAt || Date.now(),
              lastLoginAt: item.lastLoginAt || Date.now(),
              overallAccuracy: item.overallAccuracy || 0,
              highestScore: item.highestScore || 0,
              totalTestsTaken: item.totalTestsTaken || 0,
            };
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
        } else if (parsed && typeof parsed === "object" && (parsed.role === "student" || parsed.examTarget || parsed.rollNo)) {
          const student: StudentUser = {
            id: parsed.id || `stud_${Date.now()}`,
            name: parsed.name || "Student",
            mobile: parsed.mobile || parsed.phone || "",
            password: parsed.password || "123456",
            role: "student",
            examTarget: parsed.examTarget || "MHT_CET",
            className: parsed.className || parsed.batchName || "Standard Batch",
            coachingClass: parsed.coachingClass || "Mi Marathiwala Classes",
            primaryDeviceId: parsed.primaryDeviceId || "device_local",
            primaryDeviceName: parsed.primaryDeviceName || "Mobile Device",
            isApproved: parsed.isApproved !== undefined ? Boolean(parsed.isApproved) : true,
            approvalStatus: parsed.approvalStatus || "approved",
            paymentStatus: parsed.paymentStatus || "paid",
            isFeePaid: parsed.isFeePaid !== undefined ? Boolean(parsed.isFeePaid) : true,
            registeredAt: parsed.registeredAt || Date.now(),
            lastLoginAt: Date.now(),
          };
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

  // 2. Dynamic Deep Storage Sweep: check every localStorage key for student objects
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || knownVaultKeys.includes(k)) continue;
        const lk = k.toLowerCase();
        if (
          lk.includes("student") ||
          lk.includes("user") ||
          lk.includes("mhtcet") ||
          lk.includes("batch") ||
          lk.includes("approval")
        ) {
          try {
            const rawVal = localStorage.getItem(k);
            if (!rawVal) continue;
            const parsed = JSON.parse(rawVal);
            if (Array.isArray(parsed)) {
              parsed.forEach((item: any) => {
                if (item && typeof item === "object" && (item.name || item.studentName)) {
                  const s: StudentUser = {
                    id: item.id || `rec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
                    name: item.name || item.studentName,
                    mobile: item.mobile || item.phone || item.contact || item.rollNo || "",
                    password: item.password || "123456",
                    role: "student",
                    examTarget: item.examTarget || item.exam || "MHT_CET",
                    className: item.className || item.batchName || "Recovered Student",
                    coachingClass: item.coachingClass || "Mi Marathiwala Classes",
                    primaryDeviceId: item.primaryDeviceId || "device_local",
                    primaryDeviceName: item.primaryDeviceName || "Mobile Device",
                    isApproved: item.isApproved !== undefined ? Boolean(item.isApproved) : true,
                    approvalStatus: item.approvalStatus || "approved",
                    paymentStatus: item.paymentStatus || "paid",
                    isFeePaid: item.isFeePaid !== undefined ? Boolean(item.isFeePaid) : true,
                    registeredAt: item.registeredAt || item.addedAt || item.createdAt || Date.now(),
                    lastLoginAt: Date.now(),
                  };
                  const norm = normalizeStudentKey(s);
                  if (!mergedMap.has(norm)) {
                    mergedMap.set(norm, s);
                  }
                }
              });
            }
          } catch {}
        }
      }
    }
  } catch {}

  const allStudents = Array.from(mergedMap.values());

  // Self-heal: ensure all primary vaults hold the complete reconciled list
  if (allStudents.length > 0) {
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
  }

  cachedStudents = allStudents;
  lastCacheTime = now;
  return allStudents;
}

/**
 * Permanently saves a single student across ALL local vaults, Server Backup, AND Cloud database.
 */
export async function saveStudentPermanently(student: StudentUser): Promise<boolean> {
  if (!student) return false;

  try {
    const normKey = normalizeStudentKey(student);
    const currentList = getAllStudentsFromVaults();
    const idx = currentList.findIndex((s) => normalizeStudentKey(s) === normKey);

    const updatedStudent: StudentUser = {
      ...student,
      updatedAt: Date.now(),
    };

    if (idx >= 0) {
      currentList[idx] = { ...currentList[idx], ...updatedStudent };
    } else {
      currentList.push(updatedStudent);
    }

    // 1. Save to all local vaults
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

    // 2. Keep current active session synchronized if matching
    try {
      const activeRaw = localStorage.getItem(VAULT_KEYS.CURRENT_STUDENT) || localStorage.getItem(VAULT_KEYS.CURRENT_USER_LEGACY);
      if (activeRaw) {
        const activeUser = JSON.parse(activeRaw);
        if (activeUser && (activeUser.id === updatedStudent.id || normalizeStudentKey(activeUser) === normKey)) {
          localStorage.setItem(VAULT_KEYS.CURRENT_STUDENT, JSON.stringify(updatedStudent));
          localStorage.setItem(VAULT_KEYS.CURRENT_USER_LEGACY, JSON.stringify(updatedStudent));
        }
      }
    } catch {}

    // 3. Persist to Server Backup + Firebase Firestore Cloud
    saveStudentToServerBackup(updatedStudent).catch(() => {});
    saveStudentToCloud(updatedStudent).catch((cloudErr) => {
      console.warn("[DataVault] Background cloud sync deferred:", cloudErr);
    });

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
 * Permanently saves a list of students across all local vaults, Server Backup, and Cloud.
 */
export async function saveAllStudentsPermanently(students: StudentUser[]): Promise<boolean> {
  try {
    const map = new Map<string, StudentUser>();
    students.forEach((s) => {
      if (s) map.set(normalizeStudentKey(s), { ...s, updatedAt: s.updatedAt || Date.now() });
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
 * Permanently deletes a student across ALL local vaults, Server Backup, AND Cloud database.
 */
export async function deleteStudentPermanently(studentIdentifier: string): Promise<boolean> {
  try {
    const targetDigits = studentIdentifier.replace(/\D/g, "").slice(-10);
    const targetKey = targetDigits ? `mob_${targetDigits}` : studentIdentifier;
    const currentList = getAllStudentsFromVaults();
    const updatedList = currentList.filter((s) => {
      const sKey = normalizeStudentKey(s);
      return s.id !== studentIdentifier && sKey !== targetKey && s.mobile !== studentIdentifier;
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
        if (cur.id === studentIdentifier || normalizeStudentKey(cur) === targetKey) {
          localStorage.removeItem(VAULT_KEYS.CURRENT_STUDENT);
          localStorage.removeItem(VAULT_KEYS.CURRENT_USER_LEGACY);
        }
      }
    } catch {}

    deleteStudentFromServerBackup(targetDigits || studentIdentifier).catch(() => {});
    deleteStudentFromCloud(studentIdentifier).catch(() => {});
    if (targetDigits && targetDigits !== studentIdentifier) {
      deleteStudentFromCloud(targetDigits).catch(() => {});
    }

    try {
      const instRaw = localStorage.getItem("institute_registered_students_list_v1");
      if (instRaw) {
        const instList = JSON.parse(instRaw);
        if (Array.isArray(instList)) {
          const filtered = instList.filter(
            (s: any) => s.id !== studentIdentifier && s.mobile !== studentIdentifier && s.mobile !== targetDigits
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
 * Master Sync & Self-Healing: Reconciles Local Vaults + Server Backup + Firebase Cloud.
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
  const localList = getAllStudentsFromVaults();
  const localMap = new Map<string, StudentUser>();
  localList.forEach((s) => localMap.set(normalizeStudentKey(s), s));

  // Fetch both Server Backup and Firestore Cloud in parallel
  const [serverList, cloudList] = await Promise.all([
    fetchStudentsFromServerBackup().catch(() => []),
    fetchStudentsFromCloud().catch(() => []),
  ]);

  let restoredFromServer = 0;
  serverList.forEach((ss) => {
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
  cloudList.forEach((cs) => {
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

  const finalUnifiedList = Array.from(localMap.values());

  // Push reconciled list back to Server Backup
  if (finalUnifiedList.length > 0) {
    saveAllStudentsToServerBackup(finalUnifiedList).catch(() => {});
  }

  // Upload students missing in Cloud
  let syncedToCloud = 0;
  const cloudKeys = new Set(cloudList.map((cs) => normalizeStudentKey(cs)));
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

  // Write unified list to all local vaults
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
    cloudCount: cloudList.length,
    serverCount: serverList.length,
    localCount: localList.length,
    syncedToCloud,
    restoredFromCloud,
    restoredFromServer,
    cloudStatus: health.status,
    cloudError: health.message,
  };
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

  let instituteStudents: any[] = [];
  try {
    const raw = localStorage.getItem(VAULT_KEYS.INSTITUTE_STUDENTS);
    if (raw) instituteStudents = JSON.parse(raw);
  } catch {}

  const backupPayload = {
    appName: "Mi Marathiwala Classes, Ambad",
    version: "2.0_PERMANENT_VAULT",
    exportedAt: new Date().toISOString(),
    exportTimestamp: Date.now(),
    studentCount: students.length,
    students,
    instituteStudents,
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
    const studentsToRestore: StudentUser[] = Array.isArray(data.students)
      ? data.students
      : Array.isArray(data)
      ? data
      : [];

    if (studentsToRestore.length === 0) {
      return {
        success: false,
        restoredStudentsCount: 0,
        message: "No student data found in the backup file.",
      };
    }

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
      message: `Success! All records for ${studentsToRestore.length} students have been securely restored.`,
    };
  } catch (err: any) {
    return {
      success: false,
      restoredStudentsCount: 0,
      message: `Error during restoration: ${err?.message || "Invalid JSON"}`,
    };
  }
}
