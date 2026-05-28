import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { dbService } from '../services/dbService';
import { cacheDel, cacheGet, cacheSet } from '../services/cacheService';

const router = Router();

const StudentSchema = z.object({
  name: z.string().min(1),
  rollNumber: z.string().min(1),
});

const GroupSchema = z.object({
  name: z.string().min(1, 'Group name is required'),
  subject: z.string().min(1, 'Subject is required'),
  className: z.string().min(1, 'Class is required'),
  school: z.string().optional(),
  students: z.array(StudentSchema).optional().default([]),
});

// GET /api/groups
router.get('/', async (_req: Request, res: Response) => {
  try {
    const cached = await cacheGet<unknown>('groups:list');
    if (cached) return res.json({ success: true, data: cached });
    const groups = await dbService.getGroups();
    await cacheSet('groups:list', groups);
    return res.json({ success: true, data: groups });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to fetch groups' });
  }
});

// GET /api/groups/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const group = await dbService.getGroupById(req.params.id);
    if (!group) return res.status(404).json({ success: false, error: 'Group not found' });
    return res.json({ success: true, data: group });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to fetch group' });
  }
});

// POST /api/groups
router.post('/', async (req: Request, res: Response) => {
  try {
    const body = GroupSchema.parse(req.body);
    const group = await dbService.createGroup(body);
    await cacheDel('groups:list');
    return res.status(201).json({ success: true, data: group });
  } catch (err) {
    return res.status(400).json({ success: false, error: err });
  }
});

// PUT /api/groups/:id  (update group details)
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const body = GroupSchema.partial().parse(req.body);
    const group = await dbService.updateGroup(req.params.id, body);
    if (!group) return res.status(404).json({ success: false, error: 'Group not found' });
    await cacheDel('groups:list');
    return res.json({ success: true, data: group });
  } catch (err) {
    return res.status(400).json({ success: false, error: err });
  }
});

// POST /api/groups/:id/students  (add student)
router.post('/:id/students', async (req: Request, res: Response) => {
  try {
    const student = StudentSchema.parse(req.body);
    const group = await dbService.addStudentToGroup(req.params.id, student);
    if (!group) return res.status(404).json({ success: false, error: 'Group not found' });
    await cacheDel('groups:list');
    return res.json({ success: true, data: group });
  } catch (err) {
    return res.status(400).json({ success: false, error: err });
  }
});

// DELETE /api/groups/:id/students/:rollNumber
router.delete('/:id/students/:rollNumber', async (req: Request, res: Response) => {
  try {
    const group = await dbService.removeStudentFromGroup(req.params.id, req.params.rollNumber);
    if (!group) return res.status(404).json({ success: false, error: 'Group not found' });
    await cacheDel('groups:list');
    return res.json({ success: true, data: group });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to remove student' });
  }
});

// DELETE /api/groups/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await dbService.deleteGroup(req.params.id);
    await cacheDel('groups:list');
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ success: false, error: 'Failed to delete group' });
  }
});

export default router;
