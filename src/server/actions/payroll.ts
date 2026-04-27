'use server';

import { prisma } from '@/lib/prisma';
import { getOrCreateDemoOrg } from '@/lib/db-utils';
import { revalidatePath } from 'next/cache';

export async function getEmployees() {
  const org = await getOrCreateDemoOrg();
  return await prisma.employee.findMany({
    where: { organizationId: org.id },
    orderBy: { createdAt: 'desc' },
  });
}

export async function addEmployee(data: {
  name: string;
  email: string;
  designation: string;
  baseSalary: number;
  pan?: string;
  bankAccount?: string;
  ifsc?: string;
}) {
  const org = await getOrCreateDemoOrg();
  const employee = await prisma.employee.create({
    data: {
      ...data,
      organizationId: org.id,
    },
  });
  revalidatePath('/payroll');
  return employee;
}

export async function getPayslips() {
  const org = await getOrCreateDemoOrg();
  return await prisma.payslip.findMany({
    where: { organizationId: org.id },
    include: { employee: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function generatePayslip(employeeId: string, month: string) {
  const org = await getOrCreateDemoOrg();
  const employee = await prisma.employee.findUnique({
    where: { id: employeeId },
  });

  if (!employee) throw new Error('Employee not found');

  // Simple Statutory Calculations for India
  const baseSalary = employee.baseSalary;
  const allowances = baseSalary * 0.2; // 20% of base as fixed allowance
  const grossSalary = baseSalary + allowances;

  // PF: 12% of Base Salary
  const pfDeduction = Math.round(baseSalary * 0.12);
  
  // ESI: 0.75% of Gross Salary (if gross < 21000, but we'll apply it simply here)
  const esiDeduction = Math.round(grossSalary * 0.0075);

  // TDS: Very simple slab placeholder (10% if gross > 50000)
  const tdsDeduction = grossSalary > 50000 ? Math.round(grossSalary * 0.1) : 0;

  const netSalary = grossSalary - pfDeduction - esiDeduction - tdsDeduction;

  const payslip = await prisma.payslip.create({
    data: {
      employeeId,
      organizationId: org.id,
      month,
      baseSalary,
      allowances,
      pfDeduction,
      esiDeduction,
      tdsDeduction,
      netSalary,
      status: 'DRAFT',
    },
  });

  revalidatePath('/payroll');
  return payslip;
}

export async function markPayslipAsPaid(payslipId: string) {
  const payslip = await prisma.payslip.update({
    where: { id: payslipId },
    data: { status: 'PAID' },
    include: { employee: true },
  });

  // Automatically create a Transaction record for the payroll expense
  await prisma.transaction.create({
    data: {
      date: new Date(),
      description: `Salary Payment - ${payslip.employee.name} (${payslip.month})`,
      amount: payslip.netSalary,
      type: 'EXPENSE',
      status: 'COMPLETED',
      organizationId: payslip.organizationId,
      metadata: {
        payslipId: payslip.id,
        employeeId: payslip.employeeId,
      },
    },
  });

  revalidatePath('/payroll');
  revalidatePath('/dashboard');
  revalidatePath('/transactions');
  
  return payslip;
}
