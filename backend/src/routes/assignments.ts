import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';
import { dbService } from '../services/dbService';
import { addGenerationJob } from '../queues/generationQueue';
import { cacheGet, cacheSet, cacheDel } from '../services/cacheService';

const router = Router();

// File upload setup
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Validation schema
const QuestionTypeSchema = z.object({
  type: z.string().min(1),
  count: z.number().int().min(1).max(50),
  marks: z.number().int().min(1).max(20),
});

const CreateAssignmentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subject: z.string().min(1, 'Subject is required'),
  className: z.string().min(1, 'Class is required'),
  school: z.string().optional(),
  dueDate: z.string().min(1, 'Due date is required'),
  questionTypes: z.array(QuestionTypeSchema).min(1, 'At least one question type required'),
  additionalInstructions: z.string().optional(),
});

// GET /api/assignments
router.get('/', async (_req: Request, res: Response) => {
  try {
    const cacheKey = 'assignments:list';
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, fromCache: true });
    }

    const assignments = await dbService.getAssignments();
    await cacheSet(cacheKey, assignments);
    return res.json({ success: true, data: assignments });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch assignments' });
  }
});

// GET /api/assignments/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const cacheKey = `assignment:${id}`;
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, fromCache: true });
    }

    const assignment = await dbService.getAssignmentById(id);
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }

    const paper = await dbService.getPaperByAssignmentId(id);
    const data = { assignment, paper: paper || null };
    await cacheSet(cacheKey, data);
    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to fetch assignment' });
  }
});

// POST /api/assignments
router.post('/', upload.single('file'), async (req: Request, res: Response) => {
  try {
    let body: z.infer<typeof CreateAssignmentSchema>;
    try {
      const rawBody = {
        ...req.body,
        questionTypes:
          typeof req.body.questionTypes === 'string'
            ? JSON.parse(req.body.questionTypes)
            : req.body.questionTypes,
      };
      body = CreateAssignmentSchema.parse(rawBody);
    } catch (err) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, error: err });
    }

    const assignment = await dbService.createAssignment({
      title: body.title,
      subject: body.subject,
      className: body.className,
      school: body.school || 'Delhi Public School, Sector-4, Bokaro',
      dueDate: new Date(body.dueDate),
      questionTypes: body.questionTypes,
      additionalInstructions: body.additionalInstructions || '',
      filePath: req.file?.path,
      fileName: req.file?.originalname,
      status: 'pending',
    });

    // Queue generation job
    const assignmentIdStr = assignment._id.toString();
    const jobId = await addGenerationJob(assignmentIdStr);
    await dbService.updateAssignment(assignmentIdStr, { jobId });

    // Invalidate list cache
    await cacheDel('assignments:list');

    return res.status(201).json({
      success: true,
      data: {
        assignmentId: assignmentIdStr,
        jobId,
        status: 'pending',
        message: 'Assignment created. AI generation queued.',
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to create assignment' });
  }
});

// POST /api/assignments/:id/regenerate
router.post('/:id/regenerate', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const assignment = await dbService.getAssignmentById(id);
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }

    // Remove old generated paper
    await dbService.deletePaperByAssignmentId(id);

    // Reset status and re-queue
    await dbService.updateAssignment(id, { status: 'pending', errorMessage: undefined });
    const jobId = await addGenerationJob(id);
    await dbService.updateAssignment(id, { jobId });

    // Invalidate caches
    await cacheDel(`assignment:${id}`);
    await cacheDel('assignments:list');

    return res.json({
      success: true,
      data: { assignmentId: id, jobId, message: 'Regeneration queued.' },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to queue regeneration' });
  }
});

// DELETE /api/assignments/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await dbService.deleteAssignment(id);
    await dbService.deletePaperByAssignmentId(id);
    await cacheDel(`assignment:${id}`);
    await cacheDel('assignments:list');
    return res.json({ success: true, message: 'Assignment deleted' });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to delete assignment' });
  }
});

export default router;
