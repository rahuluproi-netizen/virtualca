'use server';

import { prisma } from '@/lib/prisma';
import { getOrCreateDemoOrg } from '@/lib/db-utils';
import { revalidatePath } from 'next/cache';

export async function getInvoices() {
  const org = await getOrCreateDemoOrg();
  return await prisma.invoice.findMany({
    where: { organizationId: org.id },
    orderBy: { date: 'desc' },
  });
}

export async function createInvoice(data: {
  invoiceNumber: string;
  clientName: string;
  clientEmail?: string;
  clientAddress?: string;
  clientGstin?: string;
  date: Date;
  dueDate?: Date;
  items: any[];
  subtotal: number;
  taxTotal: number;
  total: number;
}) {
  const org = await getOrCreateDemoOrg();
  const invoice = await prisma.invoice.create({
    data: {
      ...data,
      organizationId: org.id,
      status: 'DRAFT',
    },
  });
  revalidatePath('/invoices');
  return invoice;
}

export async function markInvoiceAsPaid(invoiceId: string) {
  const invoice = await prisma.invoice.update({
    where: { id: invoiceId },
    data: { status: 'PAID' },
  });

  // Automatically create an INCOME transaction
  await prisma.transaction.create({
    data: {
      date: new Date(),
      description: `Invoice Payment - ${invoice.invoiceNumber} (${invoice.clientName})`,
      amount: invoice.total,
      type: 'INCOME',
      status: 'COMPLETED',
      organizationId: invoice.organizationId,
      metadata: {
        invoiceId: invoice.id,
      },
    },
  });

  revalidatePath('/invoices');
  revalidatePath('/dashboard');
  revalidatePath('/transactions');
  
  return invoice;
}

export async function deleteInvoice(invoiceId: string) {
  await prisma.invoice.delete({
    where: { id: invoiceId },
  });
  revalidatePath('/invoices');
}
