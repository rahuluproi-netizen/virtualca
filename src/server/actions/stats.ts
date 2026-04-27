'use server';

import { prisma } from '@/lib/prisma';
import { getOrCreateDemoOrg } from '@/lib/db-utils';

export async function getDashboardStats() {
  const org = await getOrCreateDemoOrg();
  
  const transactions = await prisma.transaction.findMany({
    where: { organizationId: org.id },
  });

  const revenue = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const expenses = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  // Estimate GST (Liability on Income - ITC on Expenses)
  // For MVP, we use a simple calculation based on AI metadata
  let estimatedGst = 0;
  transactions.forEach(t => {
    const metadata = t.metadata as any;
    const rate = metadata?.gstRate || 0;
    const amount = Number(t.amount);
    const tax = (amount * rate) / (100 + rate); // Assuming amount is inclusive of GST

    if (t.type === 'INCOME') {
      estimatedGst += tax; // Output Tax
    } else {
      estimatedGst -= tax; // Input Tax Credit
    }
  });

  const recentTransactions = await prisma.transaction.findMany({
    where: { organizationId: org.id },
    orderBy: { date: 'desc' },
    take: 5,
  });

  // New Metrics: Outstanding Income (Invoices) and Pending Expenses (Payroll)
  const outstandingInvoices = await prisma.invoice.aggregate({
    where: { 
      organizationId: org.id,
      status: { not: 'PAID' }
    },
    _sum: { total: true }
  });

  const pendingPayroll = await prisma.payslip.aggregate({
    where: {
      organizationId: org.id,
      status: 'DRAFT'
    },
    _sum: { netSalary: true }
  });

  return {
    revenue,
    expenses,
    profit: revenue - expenses,
    gst: estimatedGst,
    outstandingIncome: outstandingInvoices._sum.total || 0,
    pendingPayroll: pendingPayroll._sum.netSalary || 0,
    recentTransactions: recentTransactions.map(t => ({
      ...t,
      amount: Number(t.amount),
    })),
    orgId: org.id,
  };
}
