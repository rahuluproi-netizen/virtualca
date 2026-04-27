import { parse } from 'csv-parse/sync';

export interface ParsedTransaction {
  date: Date;
  description: string;
  amount: number;
  type: 'INCOME' | 'EXPENSE';
}

export async function parseCSVStatement(fileBuffer: Buffer): Promise<ParsedTransaction[]> {
  const records = parse(fileBuffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  return records.map((record: any) => {
    // Basic mapping - this would need to be more robust for different bank formats
    const amount = parseFloat(record.Amount || record.TransactionAmount || '0');
    return {
      date: new Date(record.Date || record.TransactionDate),
      description: record.Description || record.TransactionDescription,
      amount: Math.abs(amount),
      type: amount >= 0 ? 'INCOME' : 'EXPENSE',
    };
  });
}

export async function parsePDFStatement(fileBuffer: Buffer): Promise<ParsedTransaction[]> {
  // Placeholder for PDF parsing logic using pdf-parse or an OCR service
  console.log('PDF Parsing logic to be implemented with AI-assisted extraction');
  return [];
}
