'use client';

import Sidebar from '@/components/Sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { ArrowRight, FileText, Loader2, LayoutGrid, Upload, X } from 'lucide-react';
import { useState, useRef, useTransition } from 'react';
import { generateContent } from '@/app/actions';

export default function HomePage() {
  const [quizSize, setQuizSize] = useState(10);
  const [mode, setMode] = useState<'quiz' | 'flashcard'>('quiz');
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFileName(f.name);
      setError(null);
    }
  };

  const clearFile = () => {
    setFileName(null);
    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const formData = new FormData(formRef.current!);
    // Ensure mode is always present
    formData.set('mode', mode);

    startTransition(async () => {
      const result = await generateContent(formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  };

  return (
    <div className="flex min-h-screen bg-[#FDFBF7] dark:bg-background">
      <Sidebar className="hidden lg:flex" />

      <main className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-3xl space-y-12 text-center">
          <div className="space-y-4">
            <h1 className="text-6xl font-black tracking-tight text-foreground">
              Quizzy <span className="text-primary italic">AI</span>
            </h1>
            <p className="text-xl text-muted-foreground font-medium">Learn any topic with fun</p>
          </div>

          <form ref={formRef} onSubmit={handleSubmit}>
            {/* Hidden inputs */}
            <input type="hidden" name="mode" value={mode} />

            <Card className="border-2 shadow-2xl rounded-[2.5rem] overflow-hidden bg-card/50 backdrop-blur-md">
              <CardContent className="p-8 md:p-12 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 ring-offset-background">
                  {/* ── Left: notes textarea + file upload ── */}
                  <div className="flex flex-col gap-3">
                    <div className="relative group flex-1">
                      <Textarea
                        name="notes"
                        placeholder="Drop your notes here..."
                        className="min-h-[220px] rounded-3xl border-2 border-dashed bg-muted/30 p-6 text-lg focus-visible:ring-primary/20 transition-all resize-none"
                        value={notes}
                        onChange={(e) => {
                          setNotes(e.target.value);
                          setError(null);
                        }}
                        disabled={isPending}
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 group-focus-within:opacity-5 transition-opacity">
                        <FileText className="h-12 w-12" />
                      </div>
                    </div>

                    {/* File upload row */}
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileRef}
                        type="file"
                        name="file"
                        id="file-upload"
                        accept=".pdf,.docx,.doc,.txt"
                        className="sr-only"
                        onChange={handleFileChange}
                        disabled={isPending}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        className="rounded-2xl border-2 flex gap-2 font-bold flex-1 h-11"
                        onClick={() => fileRef.current?.click()}
                        disabled={isPending}
                      >
                        <Upload className="h-4 w-4" />
                        {fileName ? 'Change file' : 'Upload PDF / DOCX / TXT'}
                      </Button>
                      {fileName && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-11 w-11 rounded-2xl shrink-0"
                          onClick={clearFile}
                          disabled={isPending}
                          title="Remove file"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    {fileName && (
                      <p className="text-xs text-muted-foreground font-medium text-left px-2 truncate">
                        📎 {fileName}
                      </p>
                    )}
                  </div>

                  {/* ── Right: controls ── */}
                  <div className="flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground ml-1">
                        Quiz Size
                      </label>
                      <div className="flex gap-2">
                        {[8, 10, 12].map((size) => (
                          <Button
                            key={size}
                            type="button"
                            variant={quizSize === size ? 'default' : 'outline'}
                            onClick={() => setQuizSize(size)}
                            className="flex-1 rounded-2xl h-12 font-bold border-2"
                            disabled={isPending}
                          >
                            {size}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <Button
                        type="button"
                        variant={mode === 'quiz' ? 'default' : 'outline'}
                        onClick={() => setMode('quiz')}
                        className="h-14 rounded-2xl font-bold border-2 text-lg flex gap-2"
                        disabled={isPending}
                      >
                        <LayoutGrid className="h-5 w-5" /> Quiz
                      </Button>
                      <Button
                        type="button"
                        variant={mode === 'flashcard' ? 'default' : 'outline'}
                        onClick={() => setMode('flashcard')}
                        className="h-14 rounded-2xl font-bold border-2 text-lg flex gap-2"
                        disabled={isPending}
                      >
                        <FileText className="h-5 w-5" /> Flash card
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Error message */}
                {error && (
                  <div className="rounded-2xl border-2 border-destructive/30 bg-destructive/10 px-5 py-3 text-sm text-destructive font-medium text-left">
                    ⚠️ {error}
                  </div>
                )}

                {/* Submit button */}
                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    size="icon"
                    className="h-16 w-16 rounded-3xl shadow-lg ring-4 ring-primary/10 hover:scale-105 transition-transform disabled:opacity-70 disabled:scale-100"
                    disabled={isPending || (!notes.trim() && !fileName)}
                  >
                    {isPending ? (
                      <Loader2 className="h-8 w-8 animate-spin" />
                    ) : (
                      <ArrowRight className="h-8 w-8" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </div>
      </main>
    </div>
  );
}
