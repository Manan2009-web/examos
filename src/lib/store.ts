import { 
  Student, 
  Faculty, 
  VivaSession, 
  WrittenExam, 
  ExamResponse, 
  AIReport,
  Department,
  Semester,
  Class,
  Notification,
  ActiveSession
} from "../types";
import { getFirebaseDb } from "./firebase";
import { 
  doc, 
  setDoc, 
  getDocs, 
  collection, 
  updateDoc 
} from "firebase/firestore";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  // Fail-over alert log, do not crash frontend if we want to allow smooth local fallback
}

// Academic Structures presets
export const ACADEMIC_STRUCTURE_LIST = ["Diploma", "Degree", "Engineering", "Polytechnic", "Other Institutions"];

// Hardcoded initial seeds to inject into Firestore if empty, ensuring zero blank state
const seedDepartments: Department[] = [
  { id: "dept-ce", name: "Computer Engineering" },
  { id: "dept-it", name: "Information Technology" },
  { id: "dept-mech", name: "Mechanical" },
  { id: "dept-civil", name: "Civil" },
  { id: "dept-elec", name: "Electrical" },
  { id: "dept-entc", name: "Electronics" },
  { id: "dept-other", name: "Other Departments" }
];

const seedSemesters: Semester[] = Array.from({ length: 8 }, (_, i) => ({
  id: `sem-${i + 1}`,
  name: `Semester ${i + 1}`
}));

const seedClasses: Class[] = [
  { id: "cls-ce4", name: "CE Sem 4", departmentId: "dept-ce", semesterId: "sem-4" },
  { id: "cls-cea", name: "CE-A", departmentId: "dept-ce", semesterId: "sem-4" },
  { id: "cls-ceb", name: "CE-B", departmentId: "dept-ce", semesterId: "sem-4" },
  { id: "cls-it6", name: "IT Sem 6", departmentId: "dept-it", semesterId: "sem-6" },
  { id: "cls-ita", name: "IT-A", departmentId: "dept-it", semesterId: "sem-6" },
  { id: "cls-mech3", name: "Mechanical Sem 3", departmentId: "dept-mech", semesterId: "sem-3" },
  { id: "cls-mecha", name: "ME-A", departmentId: "dept-mech", semesterId: "sem-3" }
];

const seedStudents: Student[] = [
  { 
    id: "s-1", 
    name: "Arjun Mehta", 
    enrollmentNumber: "EN-2026-041", 
    academicStructure: "Engineering",
    department: "Computer Engineering", 
    semester: "Semester 4", 
    class: "CE-A",
    createdAt: Date.now() - 10 * 86400000 
  },
  { 
    id: "s-2", 
    name: "Sarah Jenkins", 
    enrollmentNumber: "EN-2026-088", 
    academicStructure: "Engineering",
    department: "Information Technology", 
    semester: "Semester 6", 
    class: "IT-A",
    createdAt: Date.now() - 8 * 86400000 
  },
  { 
    id: "s-3", 
    name: "Sneha Iyer", 
    enrollmentNumber: "EN-2026-112", 
    academicStructure: "Degree",
    department: "Computer Engineering", 
    semester: "Semester 4", 
    class: "CE-A",
    createdAt: Date.now() - 5 * 86400000 
  }
];

const seedFaculty: Faculty[] = [
  { id: "f-1", name: "Prof. Rajesh Kumar", subject: "Computer Networks", department: "Computer Engineering" },
  { id: "f-2", name: "Dr. Evelyn Stone", subject: "Neural Networks", department: "Information Technology" },
];

const seedVivaSessions: VivaSession[] = [
  { 
    id: "viva-1", 
    subject: "Computer Networks", 
    topic: "TCP/IP Model & Handshake", 
    syllabus: "Understanding Transmission Control Protocol, 3-way handshake process, socket states, congestion control algorithms, windowing concept, and packet structure.", 
    department: "Computer Engineering",
    semester: "Semester 4",
    class: "CE-A",
    questionLimit: 5,
    syllabusRestricted: true,
    createdAt: Date.now() - 4 * 86400000 
  },
  { 
    id: "viva-2", 
    subject: "Neural Networks", 
    topic: "Attention & Transformers", 
    syllabus: "Exploring Self-Attention mechanisms, Multi-head attention, positional encoding, encoder-decoder blocks of modern transformers, and Feed Forward sublayers.", 
    department: "Information Technology",
    semester: "Semester 6",
    class: "IT-A",
    questionLimit: 10,
    syllabusRestricted: false,
    createdAt: Date.now() - 2 * 86400000 
  },
];

const seedExams: WrittenExam[] = [
  {
    id: "exam-1",
    title: "Computer Networks Systems Exam",
    subject: "Computer Networks",
    durationMinutes: 45,
    department: "Computer Engineering",
    semester: "Semester 4",
    class: "CE-A",
    createdAt: Date.now() - 3 * 86400000,
    questions: [
      { id: "q1", type: "mcq", text: "What protocol operates at the Transport Layer to ensure reliable stream delivery?", options: ["UDP", "IP", "TCP", "ICMP"], marks: 5 },
      { id: "q2", type: "subjective", text: "Explain the classic TCP Three-Way Handshake, detailing the sequence number synchronizations and active state transitions.", marks: 15 },
    ]
  }
];

const seedActiveSessions: ActiveSession[] = [
  {
    id: "act-1",
    name: "Computer Networks Oral Viva",
    type: "viva",
    activityId: "viva-1",
    subject: "Computer Networks",
    facultyName: "Prof. Rajesh Kumar",
    targetDepartment: "Computer Engineering",
    targetSemester: "Semester 4",
    targetClass: "CE-A",
    startTime: Date.now() - 30 * 60 * 1000,
    endTime: Date.now() + 2 * 3600 * 1000,
    createdAt: Date.now() - 2 * 3600 * 1000
  },
  {
    id: "act-2",
    name: "Networks Systems Final Written Exam",
    type: "exam",
    activityId: "exam-1",
    subject: "Computer Networks",
    facultyName: "Prof. Rajesh Kumar",
    targetDepartment: "Computer Engineering",
    targetSemester: "Semester 4",
    targetClass: "CE-A",
    startTime: Date.now() - 10 * 60 * 1000,
    endTime: Date.now() + 45 * 60 * 1000,
    createdAt: Date.now() - 2 * 3600 * 1000
  },
  {
    id: "act-3",
    name: "Advanced Java Laboratory Assessment",
    type: "viva",
    activityId: "viva-adv-java",
    subject: "Advanced Java",
    facultyName: "Dr. Evelyn Stone",
    targetDepartment: "Computer Engineering",
    targetSemester: "Semester 4",
    targetClass: "CE-A",
    startTime: Date.now() + 3600 * 1000, // Upcoming
    endTime: Date.now() + 4 * 3600 * 1000,
    createdAt: Date.now()
  }
];

const seedNotifications: Notification[] = [
  {
    id: "not-1",
    title: "Java Viva has started",
    message: "Advanced Java Laboratory Assessment is now open for CE Sem 4 class",
    targetDepartment: "Computer Engineering",
    targetSemester: "Semester 4",
    targetClass: "CE-A",
    createdAt: Date.now() - 200000,
    isRead: false
  },
  {
    id: "not-2",
    title: "Networks Systems Written Exam is Active",
    message: "OOP Mid Semester Exam and Computer Networks Systems Exam is now active. Please join immediately.",
    targetDepartment: "Computer Engineering",
    targetSemester: "Semester 4",
    targetClass: "CE-A",
    createdAt: Date.now() - 100000,
    isRead: false
  }
];

const seedReports: AIReport[] = [
  {
    id: "rep-1",
    studentId: "s-1",
    studentName: "Arjun Mehta",
    subject: "Computer Networks",
    vivaScore: 8.5,
    examScore: 18,
    maxExamScore: 20,
    vivaSession: {
      score: 8.5,
      interactions: [
        { 
          question: "How does TCP guarantee packet ordering?", 
          answer: "By assigning auto-incrementing sequence numbers to each byte of data transmitted.", 
          score: 9, 
          feedback: "Excellent answer, covered the byte-stream offset.",
          accuracy: 9,
          completeness: 8,
          conceptUnderstanding: 9,
          technicalCorrectness: 9,
          communicationClarity: 8
        }
      ]
    },
    writtenExam: {
      score: 18,
      maxScore: 20,
      evaluations: [
        { questionId: "q1", score: 5, feedback: "Correct MCQ selection of TCP." },
        { questionId: "q2", score: 13, feedback: "Very clear explanation of SYN, SYN-ACK, ACK. Missed a small detail on socket state transitions." }
      ]
    },
    strengths: ["Strong comprehension of reliable transport layers", "Accurate description of packet sequencing"],
    weaknesses: ["Brief mention of socket transition states"],
    improvementAreas: ["Revise socket close wait and time wait states"],
    finalSummary: "Arjun demonstrates stellar analytical clarity in networking systems. He has a firm grasp of state synchronization and core TCP algorithms.",
    createdAt: Date.now() - 3 * 86400000
  }
];

// Helper to write to local storage (fallback state)
function getLocal<T>(key: string, def: T[]): T[] {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(def));
    return def;
  }
  return JSON.parse(data);
}

function saveLocal<T>(key: string, items: T[]) {
  localStorage.setItem(key, JSON.stringify(items));
}

// Dynamic Flag to track if Firestore has been seeded
let isSeededGlobally = false;

// Trigger database push in background to make sure Firestore is the real, queryable absolute source of truth
async function seedFirestoreDb() {
  if (isSeededGlobally) return;
  const db = await getFirebaseDb();
  if (!db) return;

  try {
    const studentsSnap = await getDocs(collection(db, "students"));
    if (studentsSnap.empty) {
      console.log("Empty Firestore database found. Initiating high-fidelity college presets seeding...");
      
      // Seed departments
      for (const d of seedDepartments) {
        await setDoc(doc(db, "departments", d.id), d);
      }
      // Seed semesters
      for (const s of seedSemesters) {
        await setDoc(doc(db, "semesters", s.id), s);
      }
      // Seed classes
      for (const c of seedClasses) {
        await setDoc(doc(db, "classes", c.id), c);
      }
      // Seed students
      for (const s of seedStudents) {
        await setDoc(doc(db, "students", s.id), s);
      }
      // Seed faculty
      for (const f of seedFaculty) {
        await setDoc(doc(db, "faculty", f.id), f);
      }
      // Seed viva sessions
      for (const v of seedVivaSessions) {
        await setDoc(doc(db, "vivaSessions", v.id), v);
      }
      // Seed exams
      for (const e of seedExams) {
        await setDoc(doc(db, "exams", e.id), e);
      }
      // Seed active sessions
      for (const a of seedActiveSessions) {
        await setDoc(doc(db, "activeSessions", a.id), a);
      }
      // Seed notifications
      for (const n of seedNotifications) {
        await setDoc(doc(db, "notifications", n.id), n);
      }
      // Seed reports
      for (const r of seedReports) {
        await setDoc(doc(db, "reports", r.id), r);
      }
      console.log("Firestore seeding finished successfully.");
    }
    isSeededGlobally = true;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, "seedFirestoreDb");
  }
}

// Background kick-start
seedFirestoreDb().catch(console.error);

export const store = {
  // DEPARTMENTS
  getDepartments: (): Department[] => {
    return getLocal("departments", seedDepartments);
  },
  saveDepartment: async (dept: Department) => {
    const arr = store.getDepartments();
    arr.push(dept);
    saveLocal("departments", arr);
    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "departments", dept.id), dept).catch(e => handleFirestoreError(e, OperationType.WRITE, `departments/${dept.id}`));
    }
  },

  // SEMESTERS
  getSemesters: (): Semester[] => {
    return getLocal("semesters", seedSemesters);
  },
  saveSemester: async (sem: Semester) => {
    const arr = store.getSemesters();
    arr.push(sem);
    saveLocal("semesters", arr);
    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "semesters", sem.id), sem).catch(e => handleFirestoreError(e, OperationType.WRITE, `semesters/${sem.id}`));
    }
  },

  // CLASSES
  getClasses: (): Class[] => {
    return getLocal("classes", seedClasses);
  },
  saveClass: async (cls: Class) => {
    const arr = store.getClasses();
    arr.push(cls);
    saveLocal("classes", arr);
    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "classes", cls.id), cls).catch(e => handleFirestoreError(e, OperationType.WRITE, `classes/${cls.id}`));
    }
  },

  // NOTIFICATIONS
  getNotifications: (): Notification[] => {
    return getLocal("notifications", seedNotifications);
  },
  saveNotification: async (notif: Notification) => {
    const arr = store.getNotifications();
    arr.unshift(notif); // Put newest alerts first
    saveLocal("notifications", arr);
    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "notifications", notif.id), notif).catch(e => handleFirestoreError(e, OperationType.WRITE, `notifications/${notif.id}`));
    }
  },
  markNotificationAsRead: async (id: string) => {
    const arr = store.getNotifications();
    const updated = arr.map(n => n.id === id ? { ...n, isRead: true } : n);
    saveLocal("notifications", updated);
    const db = await getFirebaseDb();
    if (db) {
      await updateDoc(doc(db, "notifications", id), { isRead: true }).catch(e => handleFirestoreError(e, OperationType.UPDATE, `notifications/${id}`));
    }
  },

  // ACTIVE SESSIONS
  getActiveSessions: (): ActiveSession[] => {
    return getLocal("active_sessions", seedActiveSessions);
  },
  saveActiveSession: async (session: ActiveSession) => {
    const arr = store.getActiveSessions();
    arr.push(session);
    saveLocal("active_sessions", arr);
    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "activeSessions", session.id), session).catch(e => handleFirestoreError(e, OperationType.WRITE, `activeSessions/${session.id}`));
    }
  },

  // STUDENTS
  getStudents: (): Student[] => {
    return getLocal("students", seedStudents);
  },
  saveStudent: async (student: Student) => {
    const s = store.getStudents();
    // Overwrite or push
    const idx = s.findIndex(x => x.id === student.id);
    if (idx !== -1) {
      s[idx] = student;
    } else {
      s.push(student);
    }
    saveLocal("students", s);

    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "students", student.id), student).catch(e => handleFirestoreError(e, OperationType.WRITE, `students/${student.id}`));
    }
  },

  // FACULTY
  getFaculty: (): Faculty[] => getLocal("faculty", seedFaculty),
  saveFaculty: async (fac: Faculty) => {
    const f = store.getFaculty();
    f.push(fac);
    saveLocal("faculty", f);

    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "faculty", fac.id), fac).catch(e => handleFirestoreError(e, OperationType.WRITE, `faculty/${fac.id}`));
    }
  },

  // VIVA SESSIONS
  getVivaSessions: (): VivaSession[] => getLocal("viva_sessions", seedVivaSessions),
  saveVivaSession: async (session: VivaSession) => {
    const s = store.getVivaSessions();
    s.push(session);
    saveLocal("viva_sessions", s);

    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "vivaSessions", session.id), session).catch(e => handleFirestoreError(e, OperationType.WRITE, `vivaSessions/${session.id}`));
    }
  },

  // WRITTEN EXAMS
  getExams: (): WrittenExam[] => getLocal("exams", seedExams),
  saveExam: async (exam: WrittenExam) => {
    const e = store.getExams();
    e.push(exam);
    saveLocal("exams", e);

    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "exams", exam.id), exam).catch(e => handleFirestoreError(e, OperationType.WRITE, `exams/${exam.id}`));
    }
  },

  // DIAGNOSTIC REPORTS
  getReports: (): AIReport[] => getLocal("reports", seedReports),
  saveReport: async (report: AIReport) => {
    const r = store.getReports();
    r.push(report);
    saveLocal("reports", r);

    const db = await getFirebaseDb();
    if (db) {
      await setDoc(doc(db, "reports", report.id), report).catch(e => handleFirestoreError(e, OperationType.WRITE, `reports/${report.id}`));
    }
  }
};
