// Types shared between frontend components
export interface QuestionType {
  type: string;
  count: number;
  marks: number;
}

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  className: string;
  school: string;
  dueDate: string;
  questionTypes: QuestionType[];
  additionalInstructions: string;
  fileName?: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  jobId?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  number: number;
  text: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  marks: number;
  answer?: string;
}

export interface Section {
  title: string;
  instruction: string;
  questionType: string;
  questions: Question[];
}

export interface GeneratedPaper {
  _id: string;
  assignmentId: string;
  school: string;
  subject: string;
  className: string;
  timeAllowed: string;
  totalMarks: number;
  sections: Section[];
  generatedAt: string;
}

export interface AssignmentWithPaper {
  assignment: Assignment;
  paper: GeneratedPaper | null;
}

export interface WSMessage {
  type: 'job:processing' | 'job:progress' | 'job:complete' | 'job:error' | 'subscribed';
  assignmentId: string;
  message?: string;
  progress?: number;
}

export interface CreateAssignmentFormData {
  title: string;
  subject: string;
  className: string;
  school: string;
  dueDate: string;
  questionTypes: QuestionType[];
  additionalInstructions: string;
  file?: File | null;
}
