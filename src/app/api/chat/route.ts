import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { prisma } from '@/lib/prisma';
import { getOrCreateDemoOrg } from '@/lib/db-utils';

export async function POST(req: Request) {
  const { messages } = await req.json();
  const org = await getOrCreateDemoOrg();

  // Fetch some context about the user's finances
  const stats = await prisma.transaction.groupBy({
    by: ['type'],
    where: { organizationId: org.id },
    _sum: { amount: true },
  });

  const context = stats.map(s => `${s.type}: ₹${s._sum.amount}`).join(', ');

  const result = await streamText({
    model: openai('gpt-4o'),
    system: `You are a Virtual CA (Chartered Accountant) for an Indian SME called ${org.name}. 
    User's current financial summary: ${context}.
    Provide expert advice on GST, Income Tax, and financial planning in simple language. 
    Be professional, helpful, and concise.`,
    messages,
  });

  return result.toDataStreamResponse();
}
