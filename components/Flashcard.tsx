'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FlashcardProps {
  front: string;
  back: string;
}

export default function Flashcard({ front, back }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div 
      className="group perspective-1000 w-full max-w-md aspect-[3/4] cursor-pointer mx-auto"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={cn(
        "relative w-full h-full transition-all duration-500 preserve-3d",
        isFlipped ? "rotate-y-180" : ""
      )}>
        {/* Front */}
        <Card className={cn(
          "absolute inset-0 backface-hidden border-4 rounded-3xl flex flex-col items-center justify-center p-8 text-center bg-card shadow-xl",
          isFlipped ? "opacity-0" : "opacity-100"
        )}>
          <CardContent className="flex flex-col items-center gap-6">
            <p className="text-2xl font-bold leading-tight">{front}</p>
            <span className="bg-primary/10 text-primary px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mt-4">
              Tap to flip
            </span>
          </CardContent>
        </Card>

        {/* Back */}
        <Card className={cn(
          "absolute inset-0 backface-hidden border-4 rounded-3xl flex items-center justify-center p-8 text-center bg-primary text-primary-foreground shadow-xl rotate-y-180",
          isFlipped ? "opacity-100" : "opacity-0 invisible"
        )}>
          <CardContent>
            <p className="text-2xl font-medium leading-relaxed">{back}</p>
          </CardContent>
        </Card>
      </div>
      
      <style jsx global>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
