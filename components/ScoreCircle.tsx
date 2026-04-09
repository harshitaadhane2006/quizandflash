'use client';

interface ScoreCircleProps {
  score: number;
  total: number;
}

export default function ScoreCircle({ score, total }: ScoreCircleProps) {
  const percentage = (score / total) * 100;
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center group">
      <svg className="w-48 h-48 transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="96"
          cy="96"
          r={radius}
          stroke="currentColor"
          strokeWidth="12"
          fill="transparent"
          className="text-muted/30"
        />
        {/* Progress circle */}
        <circle
          cx="96"
          cy="96"
          r={radius}
          stroke="currentColor"
          strokeWidth="12"
          fill="transparent"
          strokeDasharray={circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          className="text-primary transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-[-4px]">Score</span>
        <div className="flex items-baseline">
          <span className="text-5xl font-black text-foreground">{score}</span>
          <span className="text-2xl font-bold text-muted-foreground mx-1">/</span>
          <span className="text-2xl font-bold text-muted-foreground">{total}</span>
        </div>
      </div>
    </div>
  );
}
