import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Loader2, Sparkles } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { candidatesApi } from '../api';
import type { JDMatchResult } from '../types';

export function JDMatchPage() {
  const navigate = useNavigate();
  const [jd, setJd] = useState('');
  const [results, setResults] = useState<JDMatchResult[]>([]);

  const mutation = useMutation({
    mutationFn: () => candidatesApi.jdMatch(jd),
    onSuccess: (data) => setResults(data),
  });

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-500';
  };

  const getProgressColor = (score: number) => {
    if (score >= 70) return 'bg-green-500';
    if (score >= 40) return 'bg-yellow-500';
    return 'bg-red-400';
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          JD Match Score
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Paste a job description to score all candidates for fit</p>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <Textarea
            placeholder="Paste the job description here..."
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={8}
            className="resize-none"
          />
          <Button onClick={() => mutation.mutate()} disabled={!jd.trim() || mutation.isPending} className="w-full sm:w-auto">
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Scoring candidates...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Score All Candidates
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Results — {results.length} candidates ranked
          </h2>
          {results.map((r, i) => (
            <Card
              key={r.candidateId}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/candidates/${r.candidateId}`)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-muted-foreground">#{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium text-sm">{r.name}</p>
                      <span className={`text-lg font-bold ${getScoreColor(r.score)}`}>{r.score}%</span>
                    </div>
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-secondary mb-2">
                      <div
                        className={`h-full transition-all ${getProgressColor(r.score)}`}
                        style={{ width: `${r.score}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{r.reason}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
