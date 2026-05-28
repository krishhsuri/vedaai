import { Router, Request, Response } from 'express';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';

const router = Router();
const SETTINGS_FILE = path.join(process.cwd(), 'data', 'settings.json');

// Default settings
const DEFAULT_SETTINGS = {
  name: 'John Doe',
  email: 'john.doe@dps.edu.in',
  school: 'Delhi Public School, Sector-4, Bokaro',
  designation: 'Senior Teacher',
  subjects: ['Physics', 'Mathematics'],
  defaultClass: '10th',
  theme: 'light',
  emailNotifications: true,
  autoSave: true,
};

// Helper to load settings
function loadSettings() {
  const dir = path.dirname(SETTINGS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2));
    return DEFAULT_SETTINGS;
  }
  try {
    return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// Helper to save settings
function saveSettings(data: any) {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

const SettingsSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional(),
  school: z.string().optional(),
  designation: z.string().optional(),
  subjects: z.array(z.string()).optional(),
  defaultClass: z.string().optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
  emailNotifications: z.boolean().optional(),
  autoSave: z.boolean().optional(),
});

// GET /api/settings
router.get('/', (_req: Request, res: Response) => {
  const settings = loadSettings();
  return res.json({ success: true, data: settings });
});

// Helper for updating settings
function updateSettingsHandler(req: Request, res: Response) {
  try {
    const updates = SettingsSchema.parse(req.body);
    const current = loadSettings();
    const updated = { ...current, ...updates };
    saveSettings(updated);
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(400).json({ success: false, error: err });
  }
}

// PUT /api/settings
router.put('/', updateSettingsHandler);

// POST /api/settings (for frontend compatibility)
router.post('/', updateSettingsHandler);

export default router;
