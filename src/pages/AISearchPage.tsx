import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Brain, Loader2, Search } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { StatusBadge } from '../components/StatusBadge';
import { candidatesApi } from '../api';
import type { Candidate } from '../types';

const EXAMPLE_QUERIES = [
  'React developers with 3+ years experience',
  'Backend engineers who know Node.js and MongoDB',
  'Candidates with machine learning skills',
  'Senior designers with product experience',
];

export function AISearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Candidate[] | null>(null);

  const mutation = useMutation({
    mutationFn: () => candidatesApi.aiSearch(query),
    onSuccess: (data) => setResults(data),
  });

  const handleSearch = () => {
    if (query.trim()) mutation.mutate();
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="w-6 h-6 text-primary" />
          AI Natural Language Search
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Describe what you're looking for in plain English</p>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="e.g. React developers with 3+ years experience"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="pl-9"
              />
            </div>
            <Button onClick={handleSearch} disabled={!query.trim() || mutation.isPending}>
              {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
            </Button>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-2">Try these examples:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_QUERIES.map((q) => (
                <button
                  key={q}
                  onClick={() => setQuery(q)}
                  className="px-2.5 py-1 bg-muted hover:bg-accent rounded-full text-xs transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {results !== null && (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            {results.length === 0
              ? 'No matching candidates found for your query.'
              : `Found ${results.length} matching candidate${results.length !== 1 ? 's' : ''}`}
          </p>
          {results.map((c) => (
            <Card
              key={c._id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/candidates/${c._id}`)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-primary">{c.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-sm">{c.name}</p>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{c.mostRecentRole} · {c.yearsOfExperience}y exp</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {c.skills.slice(0, 6).map((s) => (
                        <span key={s} className="px-1.5 py-0.5 bg-secondary text-secondary-foreground rounded text-xs">{s}</span>
                      ))}
                    </div>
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
