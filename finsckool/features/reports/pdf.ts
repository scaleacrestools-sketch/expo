'use client';
import type { AssessmentResult, Student } from '@/types';
import type { Recommendation } from './recommendation';
import { fmtDateTime, fmtDuration } from '@/lib/utils';

const clean = (t: string) => t.replace(/₹/g, 'INR ').replace(/[–—]/g, '-').replace(/[’‘]/g, "'").replace(/[“”]/g, '"');

/** Builds the Career Readiness Report PDF in the browser from the candidate's actual result. */
export async function downloadReportPdf(student: Student, result: AssessmentResult, rec: Recommendation, opts: { assessmentName: string; securityStatus: string; simulated: boolean }) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 40;
  let y = 0;
  const ink: [number, number, number] = [45, 45, 46], grey: [number, number, number] = [110, 114, 122];
  const need = (h: number) => { if (y + h > H - 50) { doc.addPage(); y = 50; } };
  const h2 = (t: string) => { need(40); y += 10; doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(...ink); doc.text(t, M, y); doc.setDrawColor(251, 189, 13); doc.setLineWidth(2); doc.line(M, y + 5, M + 28, y + 5); y += 22; };
  const para = (t: string, size = 9.5, color = ink, indent = 0) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(size); doc.setTextColor(...color); const lines = doc.splitTextToSize(clean(t), W - 2 * M - indent) as string[]; for (const l of lines) { need(14); doc.text(l, M + indent, y); y += 13; } };
  const bullet = (t: string) => { need(14); doc.setFillColor(...ink); doc.circle(M + 3, y - 3, 1.5, 'F'); para(t, 9.5, ink, 12); };
  const bar = (label: string, pct: number, right: string) => {
    need(22); doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...ink); doc.text(clean(label), M, y);
    const x = M + 200, w = W - M - x - 70; doc.setFillColor(229, 231, 235); doc.roundedRect(x, y - 7, w, 7, 3, 3, 'F');
    const c: [number, number, number] = pct >= 75 ? [22, 163, 74] : pct >= 60 ? [251, 189, 13] : [220, 38, 38];
    doc.setFillColor(...c); if (pct > 0) doc.roundedRect(x, y - 7, Math.max(6, (w * pct) / 100), 7, 3, 3, 'F');
    doc.setFont('helvetica', 'bold'); doc.text(right, W - M, y, { align: 'right' }); y += 18;
  };

  // Header band
  doc.setFillColor(...ink); doc.rect(0, 0, W, 86, 'F'); doc.setFillColor(251, 189, 13); doc.rect(0, 86, W, 4, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('FINSCKOOL', M, 40);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text('The School of Finance', M, 55);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text('Career Readiness Report', W - M, 40, { align: 'right' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text(clean(opts.assessmentName), W - M, 55, { align: 'right' });
  y = 118;

  // Candidate block + score
  doc.setTextColor(...ink); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(clean(student.name), M, y);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...grey);
  doc.text(`Candidate ID: ${student.id}`, M, y + 16); doc.text(`Assessment date: ${fmtDateTime(result.submittedAt)}`, M, y + 30); doc.text(`Security review status: ${opts.securityStatus}`, M, y + 44);
  const cx = W - M - 46, cy = y + 14; doc.setDrawColor(229, 231, 235); doc.setLineWidth(7); doc.circle(cx, cy, 36, 'S');
  doc.setDrawColor(251, 189, 13); const steps = Math.round((result.scorePct / 100) * 72);
  for (let i = 0; i < steps; i++) { const a0 = -Math.PI / 2 + (i / 72) * 2 * Math.PI, a1 = -Math.PI / 2 + ((i + 1.15) / 72) * 2 * Math.PI; doc.line(cx + 36 * Math.cos(a0), cy + 36 * Math.sin(a0), cx + 36 * Math.cos(a1), cy + 36 * Math.sin(a1)); }
  doc.setTextColor(...ink); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text(`${result.scorePct}%`, cx, cy + 4, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...grey); doc.text('OVERALL', cx, cy + 16, { align: 'center' });
  y += 72;

  // Stat row
  const stats: [string, string][] = [['Questions', String(result.totalQuestions)], ['Correct', String(result.correct)], ['Incorrect', String(result.incorrect)], ['Unanswered', String(result.unanswered)], ['Marks', `${result.marksAwarded}/${result.totalMarks}`], ['Time taken', fmtDuration(result.timeTakenSec)]];
  const cw = (W - 2 * M) / stats.length;
  stats.forEach(([l, v], i) => { const x = M + i * cw; doc.setDrawColor(229, 231, 235); doc.setLineWidth(0.8); doc.roundedRect(x, y, cw - 6, 40, 4, 4, 'S'); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(...ink); doc.text(v, x + 8, y + 18); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...grey); doc.text(l, x + 8, y + 31); });
  y += 58;

  h2('Career readiness level'); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(...ink); doc.text(clean(rec.readinessLabel), M, y); y += 15; para(rec.readinessDescription, 9.5, grey);
  h2('Subject-wise performance'); result.bySubject.forEach((s) => bar(s.key, s.pct, `${s.pct}%  (${s.correct}/${s.total})`));
  h2('Difficulty-wise performance'); result.byDifficulty.forEach((s) => bar(s.key.charAt(0) + s.key.slice(1).toLowerCase(), s.pct, `${s.pct}%  (${s.correct}/${s.total})`));
  h2('Technical strengths'); if (rec.strengths.length) rec.strengths.forEach((s) => bullet(`${s.subject}: ${s.pct}% (${s.note})`)); else para('No subject reached the 75% strength threshold in this attempt.', 9.5, grey);
  h2('Areas for improvement'); if (rec.improvements.length) rec.improvements.forEach((s) => bullet(`${s.subject}: ${s.pct}% [${s.priority} priority]. ${s.note}`)); else para('All subjects were at or above 75%.', 9.5, grey);
  h2('Recommended career path'); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...ink); need(16); doc.text(clean(rec.recommendedPath), M, y); y += 15; rec.pathRationale.forEach(bullet);
  h2('Recommended next steps'); rec.nextSteps.forEach(bullet);
  h2('Personalised roadmap'); rec.roadmap.forEach((r) => { need(30); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor(...ink); doc.text(clean(`${r.phase}: ${r.title}`), M, y); y += 13; r.items.forEach(bullet); y += 3; });
  y += 6; para(rec.disclaimer, 8, grey);
  if (opts.simulated) para('DEMO MODE: generated in a preview environment. Scoring ran on the server from the answers submitted in this session.', 8, grey);

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) { doc.setPage(i); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...grey); doc.text(`Finsckool Career Readiness Report · ${student.id}`, M, H - 24); doc.text(`Page ${i} of ${pages}`, W - M, H - 24, { align: 'right' }); }
  doc.save(`Finsckool-Career-Readiness-Report-${student.id}.pdf`);
}
