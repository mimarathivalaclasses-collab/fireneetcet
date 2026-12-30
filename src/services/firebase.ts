import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  getDocs,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import firebaseAppletConfig from "../../firebase-applet-config.json";
import { StudentUser, UserFeedbackReport, TestResultData, StudentTestSubmission, AgentUser, AppViewLogItem } from "../types";

export const firebaseConfig = firebaseAppletConfig;

// Initialize Firebase App & provisioned Firestore database safely
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
if (typeof window !== "undefined") {
  void testConnection();
}

// Firestore Collections
export const COLLECTIONS = {
  STUDENTS: "students",
  AGENTS: "agents",
  FEEDBACK_REPORTS: "feedback_reports",
  TEST_RESULTS: "test_results",
  TEST_SUBMISSIONS: "student_test_submissions",
  INSTITUTES: "institutes",
  SYSTEM_CONFIG: "system_config",
};

export type CloudSyncStatus = "connected" | "permission_denied" | "offline" | "unknown";

export interface CloudSyncHealth {
  status: CloudSyncStatus;
  projectId: string;
  lastCheckedAt: number;
  errorCode?: string;
  message?: string;
}

export const FIREBASE_STATUS_EVENT = "ncj_firebase_status_updated";

let cloudHealth: CloudSyncHealth = {
  status: "unknown",
  projectId: firebaseConfig.projectId,
  lastCheckedAt: 0,
};

export function getCloudSyncHealth(): CloudSyncHealth {
  return cloudHealth;
}

function updateCloudHealth(status: CloudSyncStatus, error?: any, customMessage?: string): void {
  const code = error?.code ? String(error.code) : undefined;
  const rawMessage = error?.message ? String(error.message) : undefined;
  cloudHealth = {
    status,
    projectId: firebaseConfig.projectId,
    lastCheckedAt: Date.now(),
    errorCode: code,
    message: customMessage || rawMessage,
  };
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(FIREBASE_STATUS_EVENT, { detail: cloudHealth }));
  }
}

function classifyFirestoreError(error: any): CloudSyncStatus {
  const code = String(error?.code || "").toLowerCase();
  const msg = String(error?.message || "").toLowerCase();
  if (code.includes("permission-denied") || msg.includes("permission") || msg.includes("insufficient permissions")) {
    return "permission_denied";
  }
  return "offline";
}

function normalizeDocId(identifier: string): string {
  const cleanDigits = String(identifier || "").replace(/\D/g, "");
  if (cleanDigits.length >= 10) return cleanDigits.slice(-10);
  return String(identifier || "").trim() || `doc_${Date.now()}`;
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const cleaned: Record<string, any> = {};
    for (const [k, v] of Object.entries(value as Record<string, any>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefinedDeep(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

export const RECOMMENDED_FIRESTORE_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }
    function isAdmin() {
      return isSignedIn() && (
        request.auth.token.email == 'mimarathivalaclasses@gmail.com' ||
        request.auth.token.admin == true
      );
    }
    function isValidId(id) {
      return id is string && id.size() > 0 && id.size() <= 128;
    }
    match /students/{studentId} {
      allow read: if isAdmin() || (isSignedIn() && (resource.data.ownerUid == request.auth.uid || request.auth.uid == studentId));
      allow create: if isSignedIn()
        && isValidId(studentId)
        && request.resource.data.name is string && request.resource.data.name.size() > 0
        && request.resource.data.mobile is string && request.resource.data.mobile.matches('^[0-9]{10}$')
        && (!('password' in request.resource.data));
      allow update: if isAdmin() || (
        isSignedIn() && resource.data.ownerUid == request.auth.uid
        && !('isApproved' in request.resource.data.diff(resource.data).affectedKeys())
        && !('approvalStatus' in request.resource.data.diff(resource.data).affectedKeys())
        && !('role' in request.resource.data.diff(resource.data).affectedKeys())
      );
      allow delete: if isAdmin() || (isSignedIn() && resource.data.ownerUid == request.auth.uid);
    }
    match /agents/{agentId} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.ownerUid == request.auth.uid);
      allow create, update: if isAdmin() || (isSignedIn() && resource.data.ownerUid == request.auth.uid);
      allow delete: if isAdmin();
    }
    match /student_test_submissions/{submissionId} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.ownerUid == request.auth.uid);
      allow create: if isSignedIn() && isValidId(submissionId) && request.resource.data.score is number;
      allow update, delete: if isAdmin();
    }
    match /test_results/{resultId} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.ownerUid == request.auth.uid);
      allow create: if isSignedIn() && isValidId(resultId);
      allow update, delete: if isAdmin();
    }
    match /feedback_reports/{reportId} {
      allow read: if isAdmin() || (isSignedIn() && resource.data.ownerUid == request.auth.uid);
      allow create: if isSignedIn() && isValidId(reportId) && request.resource.data.description is string;
      allow update, delete: if isAdmin();
    }
    match /institutes/{instituteId} {
      allow read: if true;
      allow create, update, delete: if isAdmin();
    }
    match /system_config/{configId} {
      allow read, write: if isAdmin();
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}`;

export async function testCloudConnection(): Promise<CloudSyncHealth> {
  try {
    const colRef = collection(db, COLLECTIONS.STUDENTS);
    const snap = await getDocs(colRef);
    updateCloudHealth("connected", undefined, `Firestore connected (${snap.size} student records in cloud).`);
    return cloudHealth;
  } catch (error: any) {
    const status = classifyFirestoreError(error);
    const friendly =
      status === "permission_denied"
        ? `Firestore rejected access (PERMISSION_DENIED) on project "${firebaseConfig.projectId}". Publish the updated Security Rules in Firebase Console.`
        : `Cloud Firestore unreachable: ${error?.message || "Network offline"}`;
    updateCloudHealth(status, error, friendly);
    return cloudHealth;
  }
}

// ==========================================
// 1. STUDENT REGISTRATION & CLOUD SYNC
// ==========================================

export async function saveStudentToCloud(student: StudentUser): Promise<boolean> {
  try {
    const id = String(student.id || "");
    const digits = String(student.mobile || "").replace(/\D/g, "").slice(-10);
    if (
      student.role === "admin" ||
      id.startsWith("demo_") ||
      id.startsWith("inst_") ||
      id.startsWith("stud_inst_") ||
      /^stud_10\d\d$/.test(id) ||
      digits === "9800000000" ||
      digits === "9999999999" ||
      digits.length < 10
    ) {
      return false;
    }
    const docId = normalizeDocId(student.mobile || student.id);
    const docRef = doc(db, COLLECTIONS.STUDENTS, docId);
    const { password: _omittedPassword, ...safeStudent } = student;
    const cleanPayload = stripUndefinedDeep({
      ...safeStudent,
      mobile: digits,
      updatedAt: Date.now(),
    });
    await setDoc(docRef, cleanPayload, { merge: true });
    updateCloudHealth("connected");
    return true;
  } catch (error) {
    const status = classifyFirestoreError(error);
    updateCloudHealth(status, error);
    console.warn("Firestore saveStudentToCloud error, saved locally:", error);
    return false;
  }
}

export async function fetchStudentsFromCloud(): Promise<StudentUser[]> {
  try {
    const colRef = collection(db, COLLECTIONS.STUDENTS);
    const snap = await getDocs(colRef);
    const cloudList: StudentUser[] = [];
    snap.forEach((docSnap) => {
      cloudList.push(docSnap.data() as StudentUser);
    });
    updateCloudHealth("connected", undefined, `Cloud sync active (${cloudList.length} records).`);
    return cloudList;
  } catch (error) {
    const status = classifyFirestoreError(error);
    updateCloudHealth(
      status,
      error,
      status === "permission_denied"
        ? `Firebase Firestore rules blocked read access on project "${firebaseConfig.projectId}".`
        : "Offline mode — using local vaults and server backup."
    );
    console.warn("Firestore fetchStudentsFromCloud error, falling back to local:", error);
    return [];
  }
}

export async function updateStudentApprovalInCloud(
  studentIdentifier: string,
  approvalStatus: "approved" | "pending" | "rejected",
  isApproved: boolean
): Promise<boolean> {
  try {
    const docRef = doc(db, COLLECTIONS.STUDENTS, normalizeDocId(studentIdentifier));
    await updateDoc(
      docRef,
      stripUndefinedDeep({
        approvalStatus,
        isApproved,
        updatedAt: Date.now(),
      })
    );
    updateCloudHealth("connected");
    return true;
  } catch (error: any) {
    if (String(error?.code || "").includes("not-found")) {
      return false;
    }
    updateCloudHealth(classifyFirestoreError(error), error);
    console.warn("Firestore updateStudentApprovalInCloud error:", error);
    return false;
  }
}

export async function deleteStudentFromCloud(studentIdentifier: string): Promise<boolean> {
  try {
    const docRef = doc(db, COLLECTIONS.STUDENTS, normalizeDocId(studentIdentifier));
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn("Firestore deleteStudentFromCloud error:", error);
    return false;
  }
}

// ==========================================
// 2. USER FEEDBACK & ERROR REPORTS CLOUD SYNC
// ==========================================

export async function saveFeedbackReportToCloud(report: UserFeedbackReport): Promise<boolean> {
  try {
    const docRef = doc(db, COLLECTIONS.FEEDBACK_REPORTS, report.id);
    await setDoc(
      docRef,
      stripUndefinedDeep({
        ...report,
        updatedAt: Date.now(),
      }),
      { merge: true }
    );
    return true;
  } catch (error) {
    console.warn("Firestore saveFeedbackReportToCloud error:", error);
    return false;
  }
}

export async function fetchFeedbackReportsFromCloud(): Promise<UserFeedbackReport[]> {
  try {
    const colRef = collection(db, COLLECTIONS.FEEDBACK_REPORTS);
    const snap = await getDocs(colRef);
    const reports: UserFeedbackReport[] = [];
    snap.forEach((docSnap) => {
      reports.push(docSnap.data() as UserFeedbackReport);
    });
    return reports.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (error) {
    console.warn("Firestore fetchFeedbackReportsFromCloud error:", error);
    return [];
  }
}

export async function updateFeedbackReportStatusInCloud(
  reportId: string,
  status: "pending" | "resolved",
  adminReply?: string
): Promise<boolean> {
  try {
    const docRef = doc(db, COLLECTIONS.FEEDBACK_REPORTS, reportId);
    await updateDoc(
      docRef,
      stripUndefinedDeep({
        status,
        adminReply: adminReply || "",
        updatedAt: Date.now(),
      })
    );
    return true;
  } catch (error) {
    console.warn("Firestore updateFeedbackReportStatusInCloud error:", error);
    return false;
  }
}

export async function deleteFeedbackReportFromCloud(reportId: string): Promise<boolean> {
  try {
    const docRef = doc(db, COLLECTIONS.FEEDBACK_REPORTS, reportId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.warn("Firestore deleteFeedbackReportFromCloud error:", error);
    return false;
  }
}

// ==========================================
// 3. TEST RESULT & SUBMISSION CLOUD BACKUP
// ==========================================

export async function saveTestResultToCloud(result: TestResultData, userMobile?: string): Promise<boolean> {
  try {
    const docId = `result_${result.testId || Date.now()}`;
    const docRef = doc(db, COLLECTIONS.TEST_RESULTS, docId);
    await setDoc(
      docRef,
      stripUndefinedDeep({
        ...result,
        userMobile: userMobile || "anonymous",
        savedAt: Date.now(),
      })
    );
    return true;
  } catch (error) {
    console.warn("Firestore saveTestResultToCloud error:", error);
    return false;
  }
}

export async function saveStudentTestSubmissionToCloud(submission: StudentTestSubmission): Promise<boolean> {
  try {
    const docId = submission.id || `sub_${submission.studentMobile}_${Date.now()}`;
    const docRef = doc(db, COLLECTIONS.TEST_SUBMISSIONS, docId);
    await setDoc(
      docRef,
      stripUndefinedDeep({
        ...submission,
        savedAt: Date.now(),
      })
    );
    return true;
  } catch (error) {
    console.warn("Firestore saveStudentTestSubmissionToCloud error:", error);
    return false;
  }
}

export async function fetchStudentTestSubmissionsFromCloud(): Promise<StudentTestSubmission[]> {
  try {
    const colRef = collection(db, COLLECTIONS.TEST_SUBMISSIONS);
    const snap = await getDocs(colRef);
    const submissions: StudentTestSubmission[] = [];
    snap.forEach((docSnap) => {
      submissions.push(docSnap.data() as StudentTestSubmission);
    });
    return submissions.sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0));
  } catch (error) {
    console.warn("Firestore fetchStudentTestSubmissionsFromCloud error:", error);
    return [];
  }
}

// ==========================================
// 4. OFFICIAL AGENT PARTNERS CLOUD SYNC
// ==========================================

export async function saveAgentToCloud(agent: AgentUser): Promise<boolean> {
  try {
    const docId = normalizeDocId(agent.mobile || agent.agentCode || agent.id);
    const docRef = doc(db, COLLECTIONS.AGENTS, docId);
    await setDoc(
      docRef,
      stripUndefinedDeep({
        ...agent,
        updatedAt: Date.now(),
      }),
      { merge: true }
    );
    return true;
  } catch (error) {
    console.warn("Firestore saveAgentToCloud offline/error, saved to localStorage:", error);
    return false;
  }
}

export async function fetchAgentsFromCloud(): Promise<AgentUser[]> {
  try {
    const colRef = collection(db, COLLECTIONS.AGENTS);
    const snap = await getDocs(colRef);
    const cloudAgents: AgentUser[] = [];
    snap.forEach((docSnap) => {
      cloudAgents.push(docSnap.data() as AgentUser);
    });
    return cloudAgents;
  } catch (error) {
    console.warn("Firestore fetchAgentsFromCloud error:", error);
    return [];
  }
}

// ==========================================
// 5. APP OPEN & VIEW TRACKING CLOUD SYNC
// ==========================================

export async function saveAppViewLogsToCloud(logs: AppViewLogItem[]): Promise<boolean> {
  try {
    const docRef = doc(db, COLLECTIONS.SYSTEM_CONFIG, "app_view_logs_v1");
    await setDoc(
      docRef,
      stripUndefinedDeep({
        logs: logs.slice(0, 150),
        updatedAt: Date.now(),
      }),
      { merge: true }
    );
    return true;
  } catch (error) {
    console.warn("Firestore saveAppViewLogsToCloud skipped/error:", error);
    return false;
  }
}

export async function fetchAppViewLogsFromCloud(): Promise<AppViewLogItem[]> {
  try {
    const docRef = doc(db, COLLECTIONS.SYSTEM_CONFIG, "app_view_logs_v1");
    const snap = await getDoc(docRef);
    if (!snap.exists()) return [];
    const data = snap.data();
    return Array.isArray(data?.logs) ? (data.logs as AppViewLogItem[]) : [];
  } catch (error) {
    console.warn("Firestore fetchAppViewLogsFromCloud error:", error);
    return [];
  }
}

