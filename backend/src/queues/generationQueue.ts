import { Queue } from 'bullmq';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export interface GenerationJobData {
  assignmentId: string;
}

let generationQueue: Queue<GenerationJobData> | null = null;

export function getGenerationQueue(): Queue<GenerationJobData> {
  if (!generationQueue) {
    generationQueue = new Queue<GenerationJobData>('paper-generation', {
      connection: { url: REDIS_URL, maxRetriesPerRequest: null, enableReadyCheck: false } as never,
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: { count: 100 },
        removeOnFail: { count: 50 },
      },
    });
  }
  return generationQueue;
}

export async function addGenerationJob(assignmentId: string): Promise<string> {
  try {
    const queue = getGenerationQueue();
    const job = await queue.add('generate', { assignmentId }, { jobId: `gen-${assignmentId}` });
    return job.id || `gen-${assignmentId}`;
  } catch (err) {
    const fallbackId = `direct-${assignmentId}-${Date.now()}`;
    console.warn('⚠️ BullMQ queue add failed (Redis offline). Falling back to direct async execution. Job ID:', fallbackId);
    
    // Asynchronously trigger generation without blocking the HTTP request
    import('../workers/generationWorker').then(({ runGenerationDirectly }) => {
      runGenerationDirectly(assignmentId, fallbackId).catch((error) => {
        console.error('Direct generation fallback error:', error);
      });
    });
    
    return fallbackId;
  }
}
