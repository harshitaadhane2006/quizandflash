'use client';

import { History, UserCircle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';

interface SidebarProps {
  className?: string;
}

const mockHistory = [
  'History of Rome',
  'Quantum Physics 101',
  'Organic Chemistry',
  'French Revolution',
  'Machine Learning',
];

export default function Sidebar({ className }: SidebarProps) {
  return (
    <div className={cn('flex h-screen w-64 flex-col border-r bg-card/30 backdrop-blur-sm transition-all', className)}>
      <div className="flex items-center gap-2 p-6 border-b">
        <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
          <span className="text-primary-foreground font-bold italic">Q</span>
        </div>
        <span className="font-bold text-xl tracking-tight">Quizzy AI</span>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4">
        <div className="flex items-center justify-between mb-4 px-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
            <History className="h-4 w-4" />
            History
          </h2>
          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full" asChild>
            <Link href="/">
              <Plus className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        
        <div className="space-y-1">
          {mockHistory.map((item, index) => (
            <Button
              key={index}
              variant="ghost"
              className="w-full justify-start text-sm font-medium truncate py-6 hover:bg-accent/50 group"
            >
              <span className="truncate">{item}</span>
            </Button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t">
        <Button variant="ghost" className="w-full justify-start gap-3 py-6 px-4 rounded-xl hover:bg-accent">
          <UserCircle className="h-6 w-6 text-muted-foreground" />
          <span className="font-semibold">Account</span>
        </Button>
      </div>
    </div>
  );
}
