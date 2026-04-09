'use server';

import { generateQuizOrFlashcard } from '@/lib/ai';
import { redirect } from 'next/navigation';
import mammoth from 'mammoth';

// ─── PDF extraction via pdf2json ─────────────────────────────────────────────
async function extractPdfText(buffer: Buffer): Promise<string> {
  const { default: PDFParser } = await import('pdf2json');

  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser(null, true);

    pdfParser.on('pdfParser_dataError', (err: { parserError: Error }) => {
      reject(err.parserError);
    });

    pdfParser.on('pdfParser_dataReady', () => {
      const text = (
        pdfParser as unknown as { getRawTextContent: () => string }
      ).getRawTextContent();
      resolve(text);
    });

    pdfParser.parseBuffer(buffer);
  });
}

// ─── Unified file → plain text ────────────────────────────────────────────────
async function extractTextFromFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const fileName = file.name.toLowerCase();

  if (fileName.endsWith('.pdf')) {
    return extractPdfText(buffer);
  }

  if (fileName.endsWith('.docx') || fileName.endsWith('.doc')) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (fileName.endsWith('.txt')) {
    return buffer.toString('utf-8');
  }

  throw new Error(
    `Unsupported file type: "${file.name}". Please upload a .pdf, .docx, or .txt file.`
  );
}

// ─── Server Action ─────────────────────────────────────────────────────────────
export async function generateContent(
  formData: FormData
): Promise<{ error: string } | void> {
  const rawMode = (formData.get('mode') as string) ?? 'quiz';
  // normalise: the UI sends 'quiz' or 'flashcard'
  const mode: 'quiz' | 'flashcard' = rawMode === 'flashcard' ? 'flashcard' : 'quiz';
  const count = 10;
  let notes = (formData.get('notes') as string) ?? '';

  // File upload overrides (or supplements) the textarea
  const file = formData.get('file') as File | null;
  if (file && file.size > 0) {
    try {
      notes = await extractTextFromFile(file);
    } catch (err) {
      return {
        error: `File extraction failed: ${(err as Error).message}`,
      };
    }
  }

  if (!notes.trim()) {
    return { error: 'Please paste some notes or upload a file before generating.' };
  }

  // ── AI call ──
  let data;
  try {
    data = await generateQuizOrFlashcard(notes, mode, count);
  } catch (err) {
    return { error: (err as Error).message };
  }

  // ── Encode & redirect ──
  // URL-safe base64 keeps query strings short
  const json = JSON.stringify(data);
  const encoded = encodeURIComponent(json);

  if (mode === 'quiz') {
    redirect(`/quiz?data=${encoded}`);
  } else {
    redirect(`/flashcard?data=${encoded}`);
  }
}
