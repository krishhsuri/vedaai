import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';

const router = Router();
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// ── Lesson Plan ────────────────────────────────────────────────────────────

const LessonPlanSchema = z.object({
  subject: z.string().min(1),
  topic: z.string().min(1),
  className: z.string().min(1),
  duration: z.string().default('45 minutes'),
  objectives: z.string().optional(),
});

const lessonPlanOutputSchema = {
  type: SchemaType.OBJECT,
  properties: {
    title: { type: SchemaType.STRING },
    subject: { type: SchemaType.STRING },
    className: { type: SchemaType.STRING },
    duration: { type: SchemaType.STRING },
    objectives: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    materials: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
    phases: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          duration: { type: SchemaType.STRING },
          teacherActivity: { type: SchemaType.STRING },
          studentActivity: { type: SchemaType.STRING },
        },
        required: ['name', 'duration', 'teacherActivity', 'studentActivity'],
      },
    },
    assessment: { type: SchemaType.STRING },
    homework: { type: SchemaType.STRING },
  },
  required: ['title', 'objectives', 'materials', 'phases', 'assessment', 'homework'],
};

router.post('/lesson-plan', async (req: Request, res: Response) => {
  try {
    const body = LessonPlanSchema.parse(req.body);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: lessonPlanOutputSchema as never,
        temperature: 0.7,
      },
    });

    const prompt = `Create a detailed lesson plan for:
Subject: ${body.subject}
Topic: ${body.topic}
Class: ${body.className}
Duration: ${body.duration}
${body.objectives ? `Teacher's objectives: ${body.objectives}` : ''}

Generate a structured lesson plan suitable for CBSE/ICSE Indian school curriculum.
Include: 3-5 learning objectives, required materials, phases (intro, main, closure), assessment strategy, and homework.`;

    const result = await model.generateContent(prompt);
    const data = JSON.parse(result.response.text());
    return res.json({ success: true, data: { ...data, subject: body.subject, className: body.className, duration: body.duration } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Failed to generate lesson plan' });
  }
});

// ── Rubric Generator ───────────────────────────────────────────────────────

const RubricSchema = z.object({
  assignment: z.string().min(1),
  subject: z.string().min(1),
  totalMarks: z.number().int().min(1).max(100),
  criteria: z.string().optional(),
});

const rubricOutputSchema = {
  type: SchemaType.OBJECT,
  properties: {
    title: { type: SchemaType.STRING },
    criteria: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          description: { type: SchemaType.STRING },
          maxMarks: { type: SchemaType.NUMBER },
          levels: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                label: { type: SchemaType.STRING },
                marks: { type: SchemaType.NUMBER },
                descriptor: { type: SchemaType.STRING },
              },
              required: ['label', 'marks', 'descriptor'],
            },
          },
        },
        required: ['name', 'description', 'maxMarks', 'levels'],
      },
    },
  },
  required: ['title', 'criteria'],
};

router.post('/rubric', async (req: Request, res: Response) => {
  try {
    const body = RubricSchema.parse(req.body);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: rubricOutputSchema as never,
        temperature: 0.6,
      },
    });

    const prompt = `Create a detailed marking rubric for:
Assignment: ${body.assignment}
Subject: ${body.subject}
Total Marks: ${body.totalMarks}
${body.criteria ? `Special criteria: ${body.criteria}` : ''}

Generate 3-5 assessment criteria. Each criterion should have 4 performance levels (Excellent, Good, Satisfactory, Needs Improvement).
The sum of maxMarks across all criteria must equal ${body.totalMarks}.`;

    const result = await model.generateContent(prompt);
    const data = JSON.parse(result.response.text());
    return res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Failed to generate rubric' });
  }
});

// ── MCQ Generator ──────────────────────────────────────────────────────────

const MCQSchema = z.object({
  topic: z.string().min(1),
  subject: z.string().min(1),
  className: z.string().min(1),
  count: z.number().int().min(1).max(30).default(10),
});

const mcqOutputSchema = {
  type: SchemaType.OBJECT,
  properties: {
    topic: { type: SchemaType.STRING },
    questions: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          number: { type: SchemaType.NUMBER },
          question: { type: SchemaType.STRING },
          options: { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
          correctIndex: { type: SchemaType.NUMBER },
          explanation: { type: SchemaType.STRING },
          difficulty: { type: SchemaType.STRING, enum: ['Easy', 'Moderate', 'Hard'] },
        },
        required: ['number', 'question', 'options', 'correctIndex', 'explanation', 'difficulty'],
      },
    },
  },
  required: ['topic', 'questions'],
};

router.post('/mcq', async (req: Request, res: Response) => {
  try {
    const body = MCQSchema.parse(req.body);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: mcqOutputSchema as never,
        temperature: 0.8,
      },
    });

    const prompt = `Generate ${body.count} multiple choice questions for:
Topic: ${body.topic}
Subject: ${body.subject}
Class: ${body.className}

Rules:
- 4 options per question (options array has exactly 4 strings)
- correctIndex is 0-indexed (0-3)
- Mix difficulty: 30% Easy, 50% Moderate, 20% Hard
- Include a brief explanation for each correct answer
- Questions must be unambiguous and test real understanding`;

    const result = await model.generateContent(prompt);
    const data = JSON.parse(result.response.text());
    return res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Failed to generate MCQs' });
  }
});

export default router;
