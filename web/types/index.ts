export type Role = "admin" | "teacher" | "student";

export interface UserDoc {
  email: string;
  displayName?: string;
  role: Role;
  pendingTeacher?: boolean;
  approvedBy?: string;
  approvedAt?: any;
  createdAt?: any;
}

export interface Course {
  title: string;
  joinCode: string;
  teacherId: string;
  createdAt: any;
}

export interface Member {
  role: "teacher" | "student";
  joinedAt: any;
}

export type ExamType = "quiz" | "practice";

export interface Exam {
  title: string;
  type: ExamType;
  duration: number; // minutes
  status: "draft" | "published";
  createdBy: string;
  createdAt: any;
}

export interface Question {
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface Attempt {
  studentId: string;
  answers: number[];
  score: number;
  startedAt: any;
  submittedAt: any;
}
