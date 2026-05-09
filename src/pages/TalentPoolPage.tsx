import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Clock, Briefcase } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { StatusBadge } from '../components/StatusBadge';
import { candidatesApi } from '../api';
import { formatDistanceToNow } from 'date-fns';

export function TalentPoolPage() {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['candidates', '', 'on_hold', 1],
    queryFn: () => candidatesApi.getAll({ status: 'on_hold', limit: 50 }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <UserCheck className="w-6 h-6 text-blue-500" />
          Talent Pool
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Strong candidates parked for future openings — {data?.total ?? 0} candidates on hold
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : data?.candidates.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <UserCheck className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No candidates in the talent pool yet.</p>
            <p className="text-sm text-muted-foreground mt-1">Set a candidate's status to "On Hold" to add them here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.candidates.map((c) => (
            <Card
              key={c._id}
              className="cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5"
              onClick={() => navigate(`/candidates/${c._id}`)}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-blue-600">{c.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{c.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{c.email}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {c.mostRecentRole && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Briefcase className="w-3.5 h-3.5" />
                      <span className="truncate">{c.mostRecentRole}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{c.yearsOfExperience} years experience</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mt-3">
                  {c.skills.slice(0, 4).map((s) => (
                    <span key={s} className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-xs">{s}</span>
                  ))}
                  {c.skills.length > 4 && (
                    <span className="px-1.5 py-0.5 bg-muted text-muted-foreground rounded text-xs">+{c.skills.length - 4}</span>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t flex items-center justify-between">
                  <StatusBadge status={c.status} />
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
