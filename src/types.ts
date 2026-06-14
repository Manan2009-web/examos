export interface Student {
  id: string;
  name: string;
  enrollmentNumber: string;
  class: string; // e.g. "CE-A"
  semester: string; // e.g. "Semester 4"
  department: string; // e.g. "Computer Engineering"
  academicStructure: string; // e.g. "Degree", "Engineering", "Diploma", "Polytechnic", "Other Institutions"
  createdAt: number;
}

export interface Faculty {
  id: string;
  name: string;
  subject: string;
  department: string;
}

export interface VivaSession {
  id: string;
  subject: string;
  topic: string;
  syllabus: string;
  department: string;
  semester: string;
  class: string;
  questionLimit: number; // between 5 and 20
  syllabusRestricted: boolean;
  createdAt: number;
}

export interface VivaInteraction {
  question: string;
  answer: string;
  score: number;
  feedback: string;
  improvementSuggestion?: string; // Enhanced AI scoring metrics
  accuracy?: number;
  completeness?: number;
  conceptUnderstanding?: number;
  technicalCorrectness?: number;
  communicationClarity?: number;
}

export interface WrittenExam {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  questions: ExamQuestion[];
  department: string;
  semester: string;
  class: string;
  createdAt?: number;
}

export interface ExamQuestion {
  id: string;
  type: 'mcq' | 'subjective';
  text: string;
  options?: string[]; // for mcq
  marks: number;
}

export interface ExamResponse {
  id: string;
  studentId: string;
  studentName: string;
  examId: string;
  examTitle: string;
  questionsAndAnswers: any[];
  score: number;
  maxScore: number;
  feedback: string;
  generatedAt: number;
}

export interface AIReport {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  vivaScore?: number;
  examScore?: number;
  maxExamScore?: number;
  vivaSession?: {
    score: number;
    interactions: VivaInteraction[];
  } | null;
  writtenExam?: {
    score: number;
    maxScore: number;
    evaluations: any[];
  } | null;
  strengths: string[];
  weaknesses: string[];
  improvementAreas: string[];
  finalSummary: string;
  createdAt: number;
}

// Academic Structures references stored in Firestore
export interface Department {
  id: string;
  name: string;
}

export interface Semester {
  id: string;
  name: string; // e.g. "Semester 1", "Semester 4"
}

export interface Class {
  id: string;
  name: string; // e.g. "CE-A"
  departmentId: string;
  semesterId: string;
}

// Scheduler notifications
export interface Notification {
  id: string;
  title: string;
  message: string;
  targetDepartment: string;
  targetSemester: string;
  targetClass: string;
  createdAt: number;
  isRead: boolean;
}

// Active Sessions Tracker
export interface ActiveSession {
  id: string;
  name: string; // e.g. "OOP Mid-term Exam" or "DB Viva"
  type: 'viva' | 'exam';
  activityId: string; // References VivaSession.id or WrittenExam.id
  subject: string;
  facultyName: string;
  targetDepartment: string; // Targeting filters
  targetSemester: string;
  targetClass: string;
  startTime: number;
  endTime: number;
  createdAt: number;
}
