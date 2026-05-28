import { create } from 'zustand';
import { Assignment, CreateAssignmentFormData, QuestionType } from '@/types';

// Default question types for the form
const defaultQuestionTypes: QuestionType[] = [
  { type: 'Multiple Choice Questions', count: 5, marks: 1 },
];

interface AssignmentState {
  // List
  assignments: Assignment[];
  isLoadingList: boolean;
  listError: string | null;

  // Form state
  formData: CreateAssignmentFormData;
  formStep: number;

  // Creation job tracking
  pendingJobId: string | null;
  pendingAssignmentId: string | null;
  generationStatus: 'idle' | 'pending' | 'processing' | 'done' | 'error';
  generationMessage: string;
  generationProgress: number;

  // Actions
  setAssignments: (assignments: Assignment[]) => void;
  setLoadingList: (loading: boolean) => void;
  setListError: (error: string | null) => void;

  updateFormField: <K extends keyof CreateAssignmentFormData>(
    field: K,
    value: CreateAssignmentFormData[K]
  ) => void;
  setFormStep: (step: number) => void;
  resetForm: () => void;

  addQuestionType: () => void;
  removeQuestionType: (index: number) => void;
  updateQuestionType: (index: number, data: Partial<QuestionType>) => void;

  setPendingJob: (jobId: string, assignmentId: string) => void;
  setGenerationStatus: (
    status: AssignmentState['generationStatus'],
    message?: string,
    progress?: number
  ) => void;
  clearPendingJob: () => void;
}

const defaultFormData: CreateAssignmentFormData = {
  title: '',
  subject: '',
  className: '',
  school: 'Delhi Public School, Sector-4, Bokaro',
  dueDate: '',
  questionTypes: defaultQuestionTypes,
  additionalInstructions: '',
  file: null,
};

export const useAssignmentStore = create<AssignmentState>((set) => ({
  assignments: [],
  isLoadingList: false,
  listError: null,

  formData: { ...defaultFormData },
  formStep: 1,

  pendingJobId: null,
  pendingAssignmentId: null,
  generationStatus: 'idle',
  generationMessage: '',
  generationProgress: 0,

  setAssignments: (assignments) => set({ assignments }),
  setLoadingList: (isLoadingList) => set({ isLoadingList }),
  setListError: (listError) => set({ listError }),

  updateFormField: (field, value) =>
    set((state) => ({
      formData: { ...state.formData, [field]: value },
    })),

  setFormStep: (formStep) => set({ formStep }),

  resetForm: () =>
    set({
      formData: { ...defaultFormData, questionTypes: [...defaultQuestionTypes] },
      formStep: 1,
    }),

  addQuestionType: () =>
    set((state) => ({
      formData: {
        ...state.formData,
        questionTypes: [
          ...state.formData.questionTypes,
          { type: 'Short Questions', count: 3, marks: 2 },
        ],
      },
    })),

  removeQuestionType: (index) =>
    set((state) => ({
      formData: {
        ...state.formData,
        questionTypes: state.formData.questionTypes.filter((_, i) => i !== index),
      },
    })),

  updateQuestionType: (index, data) =>
    set((state) => ({
      formData: {
        ...state.formData,
        questionTypes: state.formData.questionTypes.map((qt, i) =>
          i === index ? { ...qt, ...data } : qt
        ),
      },
    })),

  setPendingJob: (pendingJobId, pendingAssignmentId) =>
    set({ pendingJobId, pendingAssignmentId, generationStatus: 'pending' }),

  setGenerationStatus: (generationStatus, generationMessage = '', generationProgress = 0) =>
    set({ generationStatus, generationMessage, generationProgress }),

  clearPendingJob: () =>
    set({
      pendingJobId: null,
      pendingAssignmentId: null,
      generationStatus: 'idle',
      generationMessage: '',
      generationProgress: 0,
    }),
}));
