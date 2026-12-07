'use client';
import type { Payment, Student } from '@/types';
import { fmtDateTime, inr } from '@/lib/utils';

export async function downloadReceipt(student: Student, payment: Payment) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a5' });
  const W = doc.internal.pageSize.getWidth();
  doc.setFillColor(45, 45, 46); doc.rect(0, 0, W, 70, 'F');
  doc.setFillColor(251, 189, 13); doc.rect(0, 70, W, 4, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.text('FINSCKOOL', 30, 36);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.text('The School of Finance', 30, 52);
  doc.setFontSize(11); doc.text('PAYMENT RECEIPT', W - 30, 42, { align: 'right' });
  doc.setTextColor(45, 45, 46);
  const rows: [string, string][] = [
    ['Receipt for', student.name], ['Candidate ID', student.id], ['Email', student.email], ['Description', 'Finance Career Assessment fee'],
    ['Amount paid', inr(payment.amountPaise).replace('₹', 'INR ')], ['Payment reference', payment.gatewayPaymentId ?? '-'], ['Order reference', payment.orderId],
    ['Payment method', payment.method ?? '-'], ['Paid at', fmtDateTime(payment.capturedAt)], ['Status', payment.status === 'REFUNDED' ? 'Refunded' : 'Paid'],
  ];
  let y = 110;
  for (const [k, v] of rows) { doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(120); doc.text(k, 30, y); doc.setTextColor(45, 45, 46); doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text(String(v), 150, y); y += 22; }
  doc.setDrawColor(229, 231, 235); doc.line(30, y, W - 30, y); y += 18;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120);
  if (payment.simulated) { doc.text('DEMO MODE: this receipt documents a simulated payment. No money was charged.', 30, y); y += 12; }
  doc.text('This is a computer-generated receipt. For support write to support@finsckool.com.', 30, y);
  doc.save(`Finsckool-Receipt-${student.id}.pdf`);
}
