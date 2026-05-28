import { Router, Request, Response } from 'express';
import { getJobState } from '../services/cacheService';
import { getGenerationQueue } from '../queues/generationQueue';

const router = Router();

// GET /api/jobs/:jobId/status
router.get('/:jobId/status', async (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;

    // First check Redis cache for fast response
    const cachedState = await getJobState(jobId);
    if (cachedState) {
      return res.json({ success: true, data: cachedState });
    }

    // Fallback: check BullMQ job
    const queue = getGenerationQueue();
    const job = await queue.getJob(jobId);
    if (!job) {
      return res.status(404).json({ success: false, error: 'Job not found' });
    }

    const state = await job.getState();
    return res.json({
      success: true,
      data: {
        status: state,
        progress: job.progress,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: 'Failed to get job status' });
  }
});

export default router;
