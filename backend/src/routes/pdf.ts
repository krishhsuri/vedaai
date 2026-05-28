import { Router, Request, Response } from 'express';
import { dbService } from '../services/dbService';
import puppeteer from 'puppeteer';

const router = Router();

// GET /api/assignments/:id/pdf
router.get('/:id/pdf', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [assignment, paper] = await Promise.all([
      dbService.getAssignmentById(id),
      dbService.getPaperByAssignmentId(id),
    ]);

    if (!assignment || !paper) {
      return res.status(404).json({ success: false, error: 'Paper not found' });
    }

    const sectionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

    const sectionsHtml = paper.sections
      .map((section: any, si: number) => {
        const questionsHtml = section.questions
          .map((q: any) => {
            const diffColor =
              q.difficulty === 'Easy'
                ? '#16A34A'
                : q.difficulty === 'Moderate'
                ? '#CA8A04'
                : '#DC2626';
            const diffBg =
              q.difficulty === 'Easy'
                ? '#DCFCE7'
                : q.difficulty === 'Moderate'
                ? '#FEF9C3'
                : '#FEE2E2';

            return `
              <div class="question">
                <span class="q-num">${q.number}.</span>
                <div class="q-content">
                  <div class="q-text-row">
                    <span class="q-text">${q.text}</span>
                    <div class="q-meta">
                      <span class="badge" style="background:${diffBg};color:${diffColor}">${q.difficulty}</span>
                      <span class="marks">[${q.marks} Mark${q.marks !== 1 ? 's' : ''}]</span>
                    </div>
                  </div>
                </div>
              </div>`;
          })
          .join('');

        return `
          <div class="section">
            <h3 class="section-title">${sectionLetters[si] ? 'Section ' + sectionLetters[si] : section.title}</h3>
            <p class="section-type"><strong>${section.questionType}</strong></p>
            <p class="section-instruction"><em>${section.instruction}</em></p>
            ${questionsHtml}
          </div>`;
      })
      .join('');

    const answerKeyHtml = paper.sections
      .map((section: any) =>
        section.questions
          .map(
            (q: any) => `
            <div class="answer-item">
              <strong>${q.number}.</strong> ${q.answer || 'See textbook'}
            </div>`
          )
          .join('')
      )
      .join('');

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; color: #18181B; padding: 40px 60px; font-size: 13px; line-height: 1.6; }
    .header { text-align: center; border-bottom: 2px solid #18181B; padding-bottom: 16px; margin-bottom: 20px; }
    .header h1 { font-size: 18px; font-weight: 800; margin-bottom: 4px; }
    .header p { font-size: 14px; font-weight: 600; margin-bottom: 2px; }
    .meta-row { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 10px; font-size: 12px; }
    .general-inst { font-weight: 600; margin-bottom: 16px; font-size: 12px; }
    .student-info { margin-bottom: 24px; }
    .student-info div { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
    .student-info span { font-weight: 500; min-width: 110px; font-size: 12px; }
    .student-info .line { flex: 1; max-width: 180px; border-bottom: 1.5px solid #18181B; height: 18px; }
    .section { margin-bottom: 24px; }
    .section-title { font-size: 15px; font-weight: 700; text-align: center; margin-bottom: 4px; }
    .section-type { font-size: 13px; font-weight: 700; margin-bottom: 2px; }
    .section-instruction { font-size: 12px; color: #52525B; font-style: italic; margin-bottom: 10px; }
    .question { display: flex; gap: 8px; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #F4F4F5; }
    .q-num { font-weight: 600; min-width: 20px; flex-shrink: 0; }
    .q-content { flex: 1; }
    .q-text-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    .q-text { flex: 1; font-size: 13px; }
    .q-meta { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    .badge { padding: 2px 6px; border-radius: 10px; font-size: 10px; font-weight: 600; }
    .marks { font-size: 11px; font-weight: 700; color: #52525B; white-space: nowrap; }
    .end-paper { text-align: center; font-weight: 700; border-top: 1px solid #E4E4E7; padding-top: 12px; margin-top: 16px; }
    .answer-key { margin-top: 32px; border-top: 2px dashed #E4E4E7; padding-top: 20px; }
    .answer-key h2 { font-size: 15px; font-weight: 800; margin-bottom: 12px; }
    .answer-item { font-size: 12px; margin-bottom: 8px; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="header">
    <h1>${paper.school}</h1>
    <p>Subject: ${paper.subject}</p>
    <p>Class: ${paper.className}</p>
  </div>
  <div class="meta-row">
    <span>Time Allowed: ${paper.timeAllowed}</span>
    <span>Maximum Marks: ${paper.totalMarks}</span>
  </div>
  <p class="general-inst">All questions are compulsory unless stated otherwise.</p>
  <div class="student-info">
    <div><span>Name:</span><div class="line"></div></div>
    <div><span>Roll Number:</span><div class="line"></div></div>
    <div><span>Class: ${paper.className} Section:</span><div class="line"></div></div>
  </div>
  ${sectionsHtml}
  <p class="end-paper">End of Question Paper</p>
  <div class="answer-key">
    <h2>Answer Key:</h2>
    ${answerKeyHtml}
  </div>
 </body>
</html>`;

    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '20mm', bottom: '20mm', left: '20mm', right: '20mm' },
      printBackground: true,
    });

    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="question-paper-${id}.pdf"`);
    res.send(Buffer.from(pdfBuffer));
  } catch (error) {
    console.error('PDF generation error:', error);
    return res.status(500).json({ success: false, error: 'PDF generation failed' });
  }
});

export default router;
