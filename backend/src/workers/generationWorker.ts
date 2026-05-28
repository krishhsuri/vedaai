import { Worker } from 'bullmq';
import { connectMongoDB } from '../lib/mongodb';
import { dbService } from '../services/dbService';
import { generateQuestionPaper } from '../services/aiService';
import { setJobState } from '../services/cacheService';
import { broadcast } from '../lib/websocket';
import { GenerationJobData } from '../queues/generationQueue';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export async function runGenerationDirectly(assignmentId: string, jobId: string = `direct-${Date.now()}`): Promise<void> {
  console.log(`⚙️ Processing generation directly for assignment: ${assignmentId}`);

  try {
    // Update status: processing
    await dbService.updateAssignment(assignmentId, { status: 'processing' });
    await setJobState(jobId, {
      status: 'processing',
      message: 'AI is generating your question paper...',
      progress: 10,
    });
    broadcast(assignmentId, {
      type: 'job:processing',
      assignmentId,
      message: 'AI is generating your question paper...',
      progress: 10,
    });

    // Fetch assignment
    const assignment = await dbService.getAssignmentById(assignmentId);
    if (!assignment) throw new Error(`Assignment ${assignmentId} not found`);

    // Update progress
    await setJobState(jobId, { status: 'processing', message: 'Calling AI model...', progress: 30 });
    broadcast(assignmentId, { type: 'job:progress', assignmentId, message: 'Calling AI model...', progress: 30 });

    // Generate paper via AI
    const paperData = await generateQuestionPaper(assignment);

    // Update progress
    await setJobState(jobId, { status: 'processing', message: 'Saving results...', progress: 80 });
    broadcast(assignmentId, { type: 'job:progress', assignmentId, message: 'Saving results...', progress: 80 });

    // Save generated paper
    await dbService.savePaper({
      assignmentId,
      school: assignment.school,
      className: assignment.className,
      subject: paperData.subject,
      timeAllowed: paperData.timeAllowed,
      totalMarks: paperData.totalMarks,
      sections: paperData.sections,
      generatedAt: new Date(),
    });

    // Mark assignment as done
    await dbService.updateAssignment(assignmentId, { status: 'done', jobId });

    // Update cache & notify frontend
    await setJobState(jobId, { status: 'done', message: 'Question paper ready!', progress: 100 });
    broadcast(assignmentId, { type: 'job:complete', assignmentId, message: 'Your question paper is ready!', progress: 100 });

    console.log(`✅ Paper generated successfully for assignment: ${assignmentId}`);
  } catch (error) {
    const errMsg = (error as Error).message;
    console.error(`❌ Job failed for ${assignmentId}:`, errMsg);
    await dbService.updateAssignment(assignmentId, { status: 'error', errorMessage: errMsg });
    await setJobState(jobId, { status: 'error', message: errMsg });
    broadcast(assignmentId, { type: 'job:error', assignmentId, message: errMsg });
  }
}

async function startWorker(): Promise<void> {
  await connectMongoDB();
  console.log('🔧 Generation worker initialization started');

  try {
    const worker = new Worker<GenerationJobData>(
      'paper-generation',
      async (job) => {
        const { assignmentId } = job.data;
        await runGenerationDirectly(assignmentId, job.id || assignmentId);
      },
      {
        connection: { url: REDIS_URL, maxRetriesPerRequest: null, enableReadyCheck: false } as never,
        concurrency: 3,
      }
    );

    worker.on('failed', async (job, error) => {
      if (!job) return;
      const { assignmentId } = job.data;
      console.error(`❌ BullMQ worker job failed for ${assignmentId}:`, error.message);
      await dbService.updateAssignment(assignmentId, { status: 'error', errorMessage: error.message });
      await setJobState(job.id || assignmentId, { status: 'error', message: error.message });
      broadcast(assignmentId, { type: 'job:error', assignmentId, message: error.message });
    });

    worker.on('error', (err) => {
      console.warn('⚠️ BullMQ worker connection warning (non-fatal):', err.message);
    });

    console.log('✅ Generation worker listening via BullMQ');
  } catch (err) {
    console.warn('⚠️ Could not start BullMQ worker (Redis might be offline). Direct execution fallback is active.', (err as Error).message);
  }
}

startWorker().catch((err) => {
  console.warn('⚠️ Worker initialization failed:', err);
});
