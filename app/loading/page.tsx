'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

export default function LoadingPage() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-background flex flex-col items-center justify-center p-6 space-y-8">
      <div className="relative">
        <Loader2 className="h-16 w-16 text-primary animate-spin" />
        <div className="absolute inset-0 blur-xl bg-primary/20 rounded-full animate-pulse" />
      </div>
      
      <div className="w-full max-w-sm space-y-4">
        <Skeleton className="h-8 w-3/4 mx-auto rounded-full" />
        <Skeleton className="h-4 w-1/2 mx-auto rounded-full" />
        
        <div className="pt-8 space-y-4">
            <Skeleton className="h-32 w-full rounded-3xl" />
            <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-12 rounded-2xl" />
                <Skeleton className="h-12 rounded-2xl" />
            </div>
        </div>
      </div>
      
      <p className="text-lg font-bold text-muted-foreground animate-pulse tracking-wide italic">
        Generating your magic quiz...
      </p>
    </div>
  );
}
