'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface QuizQuestionProps {
  question: string;
  options: string[];
  onSelect: (option: string) => void;
  selectedOption?: string;
}

export default function QuizQuestion({ question, options, onSelect, selectedOption }: QuizQuestionProps) {
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      <Card className="border-2 shadow-sm bg-card/80 backdrop-blur">
        <CardContent className="pt-10 pb-16 px-8 text-center">
          <h2 className="text-2xl font-bold leading-relaxed">
            <span className="text-primary mr-2 italic">Q.</span>
            {question}
          </h2>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((option, index) => (
          <Button
            key={index}
            variant={selectedOption === option ? 'default' : 'outline'}
            className="h-16 text-lg justify-start px-6 rounded-2xl border-2 transition-all hover:scale-[1.02]"
            onClick={() => onSelect(option)}
          >
            <span className="font-bold mr-4 opacity-50">{letters[index]}.</span>
            {option}
          </Button>
        ))}
      </div>
    </div>
  );
}
