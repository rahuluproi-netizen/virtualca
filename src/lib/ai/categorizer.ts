import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface CategorizedTransaction {
  category: string;
  confidence: number;
  isTaxDeductible: boolean;
  gstRate?: number;
}

export async function categorizeTransactions(descriptions: string[]): Promise<CategorizedTransaction[]> {
  if (!process.env.OPENAI_API_KEY) {
    console.warn('OpenAI API Key missing, skipping AI categorization');
    return descriptions.map(() => ({
      category: 'Uncategorized',
      confidence: 0,
      isTaxDeductible: false,
    }));
  }

  const prompt = `
    You are a Chartered Accountant in India. Categorize the following business transactions for an SME.
    For each transaction, provide:
    1. Category (e.g., Marketing, SaaS, Rent, Salary, Travel, Professional Fees, Utilities, etc.)
    2. Confidence score (0-1)
    3. Is it likely tax deductible in India? (true/false)
    4. Expected GST rate if applicable (0, 5, 12, 18, 28)

    Transactions:
    ${descriptions.join('\n')}

    Return ONLY a JSON array of objects.
  `;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{"categories": []}');
    return result.categories;
  } catch (error) {
    console.error('AI Categorization failed:', error);
    return descriptions.map(() => ({
      category: 'Error',
      confidence: 0,
      isTaxDeductible: false,
    }));
  }
}
