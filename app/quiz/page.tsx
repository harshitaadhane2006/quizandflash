'use client';

import { Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import QuizQuestion from '@/components/QuizQuestion';
import { ArrowLeft, ArrowRight, Zap, Home, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { QuizQuestion as QuizQuestionType } from '@/lib/ai';

// ─── Result screen ────────────────────────────────────────────────────────────
function ResultScreen({
  score,
  total,
  onRetry,
}: {
  score: number;
  total: number;
  onRetry: () => void;
}) {
  const pct = Math.round((score / total) * 100);
  const message =
    pct === 100
      ? '🏆 Perfect score!'
      : pct >= 80
        ? '🎉 Excellent work!'
        : pct >= 60
          ? '👍 Good effort!'
          : '📚 Keep studying!';

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-background flex flex-col items-center justify-center p-6 md:p-12 gap-10">
      <div className="text-center space-y-4">
        <h1 className="text-5xl font-black tracking-tight text-foreground">
          Quiz <span className="text-primary italic">Complete!</span>
        </h1>
        <p className="text-xl text-muted-foreground font-medium">{message}</p>
      </div>

      <div className="relative flex items-center justify-center w-44 h-44">
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/30" />
          <circle
            cx="50" cy="50" r="42" fill="none"
            stroke="currentColor" strokeWidth="8"
            strokeDasharray={`${2 * Math.PI * 42}`}
            strokeDashoffset={`${2 * Math.PI * 42 * (1 - pct / 100)}`}
            strokeLinecap="round"
            className="text-primary transition-all duration-1000"
          />
        </svg>
        <div className="text-center">
          <span className="text-5xl font-black text-primary">{pct}%</span>
          <p className="text-sm text-muted-foreground font-bold mt-1">{score}/{total} correct</p>
        </div>
      </div>

      <div className="flex gap-4">
        <Button
          variant="outline"
          className="rounded-2xl border-2 h-14 px-8 font-bold gap-2"
          onClick={onRetry}
        >
          <RotateCcw className="h-4 w-4" /> Retry
        </Button>
        <Button className="rounded-2xl h-14 px-8 font-bold gap-2 shadow-lg" asChild>
          <Link href="/">
            <Home className="h-4 w-4" /> New Quiz
          </Link>
        </Button>
      </div>
    </div>
  );
}

// ─── Core quiz content (needs useSearchParams) ────────────────────────────────
function QuizContent() {
  const searchParams = useSearchParams();
  const raw = searchParams.get('data');

  // Parse questions from URL
  let questions: QuizQuestionType[] = [];
  let parseError = '';
  if (raw) {
    try {
      questions = JSON.parse(decodeURIComponent(raw)) as QuizQuestionType[];
    } catch {
      parseError = 'Could not load quiz data. Please go back and try again.';
    }
  } else {
    parseError = 'No quiz data found. Please generate a quiz first.';
  }

  const [currentStep, setCurrentStep] = useState(0); // 0-indexed
  const [answers, setAnswers] = useState<Record<number, number>>({}); // questionIdx → optionIdx
  const [showResult, setShowResult] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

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

  const totalSteps = questions.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const currentQ = questions[currentStep];
  const selectedOptionIndex = answers[currentStep] ?? -1;

  // Map option index → option string for QuizQuestion component
  const optionStrings = currentQ.options.map((o) =>
    o.replace(/^[A-D]\.\s*/, '')
  );
  const selectedOptionStr =
    selectedOptionIndex >= 0 ? optionStrings[selectedOptionIndex] : undefined;

  const handleSelect = (optStr: string) => {
    const idx = optionStrings.indexOf(optStr);
    if (answers[currentStep] !== undefined) return; // no changing answer
    setAnswers((prev) => ({ ...prev, [currentStep]: idx }));
    setShowExplanation(true);
  };

  const goNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((p) => p + 1);
      setShowExplanation(false);
    } else {
      setShowResult(true);
    }
  };

  const goPrev = () => {
    if (currentStep > 0) {
      setCurrentStep((p) => p - 1);
      setShowExplanation(answers[currentStep - 1] !== undefined);
    }
  };

  const score = Object.entries(answers).filter(
    ([qi, oi]) => questions[Number(qi)].correctIndex === oi
  ).length;

  if (showResult) {
    return (
      <ResultScreen
        score={score}
        total={totalSteps}
        onRetry={() => {
          setAnswers({});
          setCurrentStep(0);
          setShowResult(false);
          setShowExplanation(false);
        }}
      />
    );
  }

  const isAnswered = answers[currentStep] !== undefined;
  const isCorrect = isAnswered && answers[currentStep] === currentQ.correctIndex;

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-background p-6 md:p-12 flex flex-col">
      <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col space-y-12">
        {/* Header */}
        <header className="flex items-center gap-6">
          <div className="flex-1 flex items-center gap-4 bg-card/50 p-2 rounded-2xl border-2">
            <Progress value={progress} className="h-3 flex-1 rounded-full bg-muted" />
            <span className="text-sm font-bold text-muted-foreground mr-2">
              {currentStep + 1}/{totalSteps}
            </span>
          </div>
          <Button variant="outline" className="rounded-2xl border-2 flex gap-2 font-bold" asChild>
            <Link href="/flashcard">
              <Zap className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              Switch Flash
            </Link>
          </Button>
        </header>

        {/* Question */}
        <main className="flex-1 flex flex-col items-center gap-6">
          <QuizQuestion
            question={currentQ.question}
            options={optionStrings}
            onSelect={handleSelect}
            selectedOption={selectedOptionStr}
          />

          {/* Explanation panel */}
          {showExplanation && isAnswered && (
            <div
              className={`w-full max-w-2xl rounded-2xl border-2 p-5 text-sm font-medium transition-all ${
                isCorrect
                  ? 'border-green-400/40 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400'
                  : 'border-red-400/40 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400'
              }`}
            >
              <span className="font-black mr-2">{isCorrect ? '✅ Correct!' : '❌ Incorrect.'}</span>
              {!isCorrect && (
                <span className="mr-2">
                  Correct answer:{' '}
                  <strong>{currentQ.options[currentQ.correctIndex]}</strong>.{' '}
                </span>
              )}
              {currentQ.explanation}
            </div>
          )}
        </main>

        {/* Footer navigation */}
        <footer className="flex justify-between items-center pt-8 border-t-2 border-dashed">
          <Button
            variant="ghost"
            className="rounded-2xl h-14 px-8 text-lg font-bold gap-2"
            onClick={goPrev}
            disabled={currentStep === 0}
          >
            <ArrowLeft className="h-5 w-5" /> Previous
          </Button>

          <Button
            className="rounded-2xl h-14 px-10 text-lg font-bold gap-2 shadow-lg"
            onClick={goNext}
            disabled={!isAnswered}
          >
            {currentStep === totalSteps - 1 ? (
              'Finish'
            ) : (
              <>
                Next <ArrowRight className="h-5 w-5" />
              </>
            )}
          </Button>
        </footer>
      </div>
    </div>
  );
}

// ─── Page export (Suspense required for useSearchParams) ──────────────────────
export default function QuizPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFBF7] dark:bg-background flex items-center justify-center">
          <p className="text-muted-foreground font-bold animate-pulse">Loading quiz…</p>
        </div>
      }
    >
      <QuizContent />
    </Suspense>
  );
}
