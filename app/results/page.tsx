'use client';

import { Button } from '@/components/ui/button';
import ScoreCircle from '@/components/ScoreCircle';
import { Home, CheckCircle2, RotateCcw } from 'lucide-react';
import Link from 'next/link';

const mockResults = [
  { question: 'What is the capital of France?', answer: 'Paris', correct: true },
  { question: 'What is 5 + 5?', answer: '10', correct: true },
  { question: 'Who wrote Hamlet?', answer: 'William Shakespeare', correct: true },
];

export default function ResultsPage() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-background p-6 md:p-12">
      <div className="max-w-2xl mx-auto space-y-12">
        <div className="flex justify-start">
          <Button variant="outline" className="rounded-2xl border-2 gap-2 font-bold px-6" asChild>
            <Link href="/">
              <Home className="h-4 w-4" /> Home
            </Link>
          </Button>
        </div>

        <div className="flex justify-center py-8">
            <ScoreCircle score={8} total={10} />
        </div>

        <div className="space-y-6">
          <h3 className="text-xl font-bold px-2">Review Results</h3>
          <div className="space-y-4">
            {mockResults.map((res, i) => (
              <div key={i} className="bg-card/50 p-6 rounded-3xl border-2 flex gap-4 items-start shadow-sm">
                <div className="mt-1">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-lg">{res.question}</p>
                  <div className="bg-green-500/10 text-green-600 dark:text-green-400 border border-green-200 dark:border-green-900 px-3 py-1.5 rounded-xl inline-block text-sm font-medium">
                    Review: Correct answer is <span className="font-bold underline italic">{res.answer}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center pt-8 pb-12">
          <Button className="rounded-2xl h-16 px-12 text-xl font-bold gap-3 shadow-xl hover:scale-105 transition-transform" asChild>
            <Link href="/quiz">
              <RotateCcw className="h-6 w-6" /> Retry Quiz
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
