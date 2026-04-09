'use client';

import { Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import Flashcard from '@/components/Flashcard';
import { ArrowLeft, ArrowRight, Brain, Home } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useSearchParams } from 'next/navigation';
import type { Flashcard as FlashcardType } from '@/lib/ai';

// ─── Core flashcard content (needs useSearchParams) ────────────────────────────
function FlashcardContent() {
  const searchParams = useSearchParams();
  const raw = searchParams.get('data');

  let cards: FlashcardType[] = [];
  let parseError = '';
  if (raw) {
    try {
      cards = JSON.parse(decodeURIComponent(raw)) as FlashcardType[];
    } catch {
      parseError = 'Could not load flashcard data. Please go back and try again.';
    }
  } else {
    parseError = 'No flashcard data found. Please generate flashcards first.';
  }

  const [currentIdx, setCurrentIdx] = useState(0);

  if (parseError) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] dark:bg-background flex flex-col items-center justify-center gap-6 p-6">
        <p className="text-lg font-bold text-destructive">{parseError}</p>
        <Button asChild className="rounded-2xl h-14 px-8 font-bold">
          <Link href="/">← Go Home</Link>
        </Button>
      </div>
    );
  }

  const total = cards.length;

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-background p-6 md:p-12 flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col space-y-12">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex gap-2 bg-card/50 p-1.5 rounded-2xl border-2 overflow-x-auto no-scrollbar">
            {cards.map((_, i) => (
              <Button
                key={i}
                variant={currentIdx === i ? 'default' : 'ghost'}
                size="icon"
                className={cn(
                  'h-10 w-10 rounded-xl font-bold',
                  currentIdx === i ? 'shadow-md' : ''
                )}
                onClick={() => setCurrentIdx(i)}
              >
                {i + 1}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-4 shrink-0">
            <Button
              variant="outline"
              className="rounded-2xl border-2 flex gap-2 font-bold"
              asChild
            >
              <Link href="/">
                <Home className="h-4 w-4" /> Home
              </Link>
            </Button>
            <Button
              variant="outline"
              className="rounded-2xl border-2 flex gap-2 font-bold"
              asChild
            >
              <Link href="/quiz">
                <Brain className="h-4 w-4 text-primary" /> Switch Quiz
              </Link>
            </Button>
          </div>
        </header>

        {/* Card */}
        <main className="flex-1 flex items-center justify-center py-10 relative">
          {/* Side card previews */}
          <div className="hidden lg:block absolute left-0 w-32 h-44 bg-card/20 border-2 rounded-2xl blur-[1px] rotate-[-5deg] transform -translate-x-12 opacity-50" />
          <div className="hidden lg:block absolute right-0 w-32 h-44 bg-card/20 border-2 rounded-2xl blur-[1px] rotate-[5deg] transform translate-x-12 opacity-50" />

          <Flashcard
            key={currentIdx} // remount on change so it always starts face-up
            front={cards[currentIdx].front}
            back={cards[currentIdx].back}
          />
        </main>

        {/* Progress label */}
        <p className="text-center text-sm font-bold text-muted-foreground -mt-8">
          {currentIdx + 1} / {total}
        </p>

        {/* Footer navigation */}
        <footer className="flex justify-center items-center gap-8 pt-8">
          <Button
            variant="outline"
            className="rounded-2xl h-14 px-8 text-lg font-bold gap-2 border-2"
            onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
            disabled={currentIdx === 0}
          >
            <ArrowLeft className="h-5 w-5" /> Prev
          </Button>

          <Button
            className="rounded-2xl h-14 px-10 text-lg font-bold gap-2 shadow-lg"
            onClick={() => setCurrentIdx((prev) => Math.min(total - 1, prev + 1))}
            disabled={currentIdx === total - 1}
          >
            Next <ArrowRight className="h-5 w-5" />
          </Button>
        </footer>
      </div>
    </div>
  );
}

// ─── Page export (Suspense required for useSearchParams) ──────────────────────
export default function FlashcardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFBF7] dark:bg-background flex items-center justify-center">
          <p className="text-muted-foreground font-bold animate-pulse">Loading flashcards…</p>
        </div>
      }
    >
      <FlashcardContent />
    </Suspense>
  );
}
