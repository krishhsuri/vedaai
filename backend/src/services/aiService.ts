import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { IAssignment } from '../models/Assignment';

const isApiKeyConfigured =
  process.env.GEMINI_API_KEY &&
  process.env.GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY_HERE' &&
  process.env.GEMINI_API_KEY.trim() !== '';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'MOCK_KEY');

export interface GeneratedPaperData {
  subject: string;
  timeAllowed: string;
  totalMarks: number;
  sections: Array<{
    title: string;
    instruction: string;
    questionType: string;
    questions: Array<{
      number: number;
      text: string;
      difficulty: 'Easy' | 'Moderate' | 'Hard';
      marks: number;
      answer?: string;
    }>;
  }>;
}

const paperSchema = {
  type: SchemaType.OBJECT,
  properties: {
    timeAllowed: { type: SchemaType.STRING },
    totalMarks: { type: SchemaType.NUMBER },
    sections: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          instruction: { type: SchemaType.STRING },
          questionType: { type: SchemaType.STRING },
          questions: {
            type: SchemaType.ARRAY,
            items: {
              type: SchemaType.OBJECT,
              properties: {
                number: { type: SchemaType.NUMBER },
                text: { type: SchemaType.STRING },
                difficulty: { type: SchemaType.STRING, enum: ['Easy', 'Moderate', 'Hard'] },
                marks: { type: SchemaType.NUMBER },
                answer: { type: SchemaType.STRING },
              },
              required: ['number', 'text', 'difficulty', 'marks', 'answer'],
            },
          },
        },
        required: ['title', 'instruction', 'questionType', 'questions'],
      },
    },
  },
  required: ['timeAllowed', 'totalMarks', 'sections'],
};

function buildPrompt(assignment: IAssignment): string {
  const sectionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const questionTypesDescription = assignment.questionTypes
    .map((qt, i) => {
      const letter = sectionLetters[i] || String(i + 1);
      return `- Section ${letter}: ${qt.count} ${qt.type} questions, ${qt.marks} marks each`;
    })
    .join('\n');

  const totalMarks = assignment.questionTypes.reduce((sum, qt) => sum + qt.count * qt.marks, 0);
  const totalQuestions = assignment.questionTypes.reduce((sum, qt) => sum + qt.count, 0);

  return `You are an expert academic question paper creator for Indian schools (CBSE/ICSE curriculum).

Create a complete question paper with the following specifications:

Subject: ${assignment.subject}
Class: ${assignment.className}
Total Questions: ${totalQuestions}
Total Marks: ${totalMarks}

Sections:
${questionTypesDescription}

Additional Instructions: ${assignment.additionalInstructions || 'None. Use standard academic language.'}

Rules:
1. Questions must be age-appropriate for Class ${assignment.className}
2. Distribute difficulty: ~30% Easy, ~50% Moderate, ~20% Hard
3. Questions must be clear, unambiguous, and academically rigorous
4. Provide complete model answers for the answer key
5. For MCQs: include 4 options (a)-(d) in the question text and state the correct one in the answer
6. Section titles must be "Section A", "Section B", etc.
7. Question numbers must be continuous across all sections
8. timeAllowed should be a reasonable duration (e.g. "45 minutes", "1 hour 30 minutes")

Generate a high-quality, complete question paper.`;
}

export async function generateQuestionPaper(assignment: IAssignment): Promise<GeneratedPaperData> {
  const totalMarks = assignment.questionTypes.reduce((sum, qt) => sum + qt.count * qt.marks, 0);

  if (!isApiKeyConfigured) {
    console.log('⚠️ GEMINI_API_KEY is not set. Generating high-quality mock question paper...');
    await new Promise((resolve) => setTimeout(resolve, 3000)); // Simulate AI delay
    return generateMockPaper(assignment);
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: paperSchema as never,
        temperature: 0.7,
      },
    });

    const prompt = buildPrompt(assignment);
    console.log(`🤖 Generating paper via Gemini for assignment: ${assignment._id}`);

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    const parsed = JSON.parse(responseText) as {
      timeAllowed: string;
      totalMarks: number;
      sections: GeneratedPaperData['sections'];
    };

    let questionCounter = 1;
    const validatedSections = parsed.sections.map((section, idx) => ({
      ...section,
      title: `Section ${['A', 'B', 'C', 'D', 'E', 'F'][idx] ?? String(idx + 1)}`,
      questions: section.questions.map((q) => ({ ...q, number: questionCounter++ })),
    }));

    return {
      subject: assignment.subject,
      timeAllowed: parsed.timeAllowed || '2 hours',
      totalMarks: parsed.totalMarks || totalMarks,
      sections: validatedSections,
    };
  } catch (error) {
    console.error('❌ Gemini AI call failed. Falling back to high-quality mock generation:', (error as Error).message);
    return generateMockPaper(assignment);
  }
}

// ── Mock Generator ──────────────────────────────────────────────────────────
function generateMockPaper(assignment: IAssignment): GeneratedPaperData {
  const sectionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const totalMarks = assignment.questionTypes.reduce((sum, qt) => sum + qt.count * qt.marks, 0);
  
  const physicsQuestions = [
    { text: 'State Newton\'s Second Law of Motion and derive the formula F = ma.', answer: 'Newton\'s Second Law states that the rate of change of momentum of an object is directly proportional to the applied force and takes place in the direction of the force. F = dp/dt = d(mv)/dt = m(dv/dt) = ma (since mass is constant).' },
    { text: 'A car travelling at 20 m/s accelerates uniformly at 2 m/s² for 5 seconds. Calculate the final velocity.', answer: 'Using equation v = u + at, where u = 20, a = 2, t = 5. Therefore, v = 20 + (2 * 5) = 30 m/s.' },
    { text: 'Define kinetic energy and potential energy. Write their mathematical expressions.', answer: 'Kinetic energy (KE) is the energy possessed by an object due to its motion. KE = 1/2 * m * v². Potential energy (PE) is the energy stored in an object due to its position or state. PE = m * g * h.' },
    { text: 'Which of the following is a scalar quantity?\n(a) Force\n(b) Displacement\n(c) Distance\n(d) Velocity', answer: '(c) Distance. Scalar quantities have magnitude only and no direction.' },
    { text: 'What is the SI unit of power?\n(a) Joule\n(b) Watt\n(c) Newton\n(d) Pascal', answer: '(b) Watt. Power is the rate of doing work, P = Work/Time (J/s = Watt).' }
  ];

  const generalQuestions = [
    { text: 'Explain the process of photosynthesis in green plants with a balanced chemical equation.', answer: 'Photosynthesis is the process by which green plants make food using carbon dioxide, water, and sunlight in the presence of chlorophyll. Equation: 6CO2 + 6H2O + Sunlight -> C6H12O6 + 6O2.' },
    { text: 'Define cell. Explain the key differences between plant and animal cells.', answer: 'The cell is the basic structural and functional unit of life. Plant cells have cell walls and chloroplasts, whereas animal cells lack both. Plant cells have a large central vacuole; animal cells have multiple small vacuoles.' },
    { text: 'Solve for x: 3x + 7 = 22.', answer: 'Subtract 7 from both sides: 3x = 15. Divide by 3: x = 5.' },
    { text: 'Identify the noun in the sentence: "The Taj Mahal is beautiful."\n(a) Beautiful\n(b) Is\n(c) Taj Mahal\n(d) The', answer: '(c) Taj Mahal. It is a proper noun representing a specific monument.' },
    { text: 'Who wrote the national anthem of India?\n(a) Rabindranath Tagore\n(b) Bankim Chandra Chattopadhyay\n(c) Mahatma Gandhi\n(d) Subhas Chandra Bose', answer: '(a) Rabindranath Tagore.' }
  ];

  const questionsPool = assignment.subject.toLowerCase().includes('phys') ? physicsQuestions : generalQuestions;

  let questionCounter = 1;

  const sections = assignment.questionTypes.map((qt, idx) => {
    const questions = [];
    for (let i = 0; i < qt.count; i++) {
      const template = questionsPool[i % questionsPool.length];
      const diff = i % 3 === 0 ? 'Easy' : i % 3 === 1 ? 'Moderate' : 'Hard';
      
      questions.push({
        number: questionCounter++,
        text: `${template.text.replace('Taj Mahal', assignment.title)} (Q-${i + 1})`,
        difficulty: diff as 'Easy' | 'Moderate' | 'Hard',
        marks: qt.marks,
        answer: template.answer,
      });
    }

    return {
      title: `Section ${sectionLetters[idx] || String(idx + 1)}`,
      instruction: `Answer all questions in this section. Each question carries ${qt.marks} mark${qt.marks !== 1 ? 's' : ''}.`,
      questionType: qt.type,
      questions,
    };
  });

  return {
    subject: assignment.subject,
    timeAllowed: totalMarks <= 10 ? '45 minutes' : totalMarks <= 30 ? '1 hour 30 minutes' : '3 hours',
    totalMarks,
    sections,
  };
}
