'use server';

import { prisma } from '@/lib/prisma';
import { parseCSVStatement } from '@/lib/parser/bank-statement';
import { categorizeTransactions } from '@/lib/ai/categorizer';
import { revalidatePath } from 'next/cache';

export async function uploadTransactions(organizationId: string, formData: FormData) {
  const file = formData.get('file') as File;
  if (!file) throw new Error('No file uploaded');

  const buffer = Buffer.from(await file.arrayBuffer());
  const parsedTransactions = await parseCSVStatement(buffer);

  // Categorize in batches of 20 to avoid prompt limits
  const descriptions = parsedTransactions.map(t => t.description);
  const categorizations = await categorizeTransactions(descriptions);

  // Prepare database records
  const transactionsData = parsedTransactions.map((t, index) => ({
    date: t.date,
    description: t.description,
    amount: t.amount,
    type: t.type,
    organizationId,
    status: 'CATEGORIZED' as const,
    metadata: {
      aiConfidence: categorizations[index]?.confidence,
      isTaxDeductible: categorizations[index]?.isTaxDeductible,
      gstRate: categorizations[index]?.gstRate,
      aiCategory: categorizations[index]?.category,
    },
  }));

  // Batch insert
  await prisma.transaction.createMany({
    data: transactionsData,
  });

  revalidatePath('/dashboard');
  revalidatePath('/transactions');
  
  return { success: true, count: transactionsData.length };
}
