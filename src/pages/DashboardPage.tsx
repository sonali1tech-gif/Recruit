import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Users, UserCheck, Calendar, XCircle, Clock, TrendingUp, Upload } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { StatusBadge } from '../components/StatusBadge';
import { UploadModal } from '../components/UploadModal';
import { candidatesApi } from '../api';
import { STATUS_CONFIG, type CandidateStatus } from '../types';
import { formatDistanceToNow } from 'date-fns';

const STAT_CARDS = [
  { key: 'total', label: 'Total Candidates', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
  { key: 'new', label: 'Under Review', icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' },
  { key: 'interview_scheduled', label: 'Interviews', icon: Calendar, color: 'text-orange-600', bg: 'bg-orange-50' },
  { key: 'selected', label: 'Selected', icon: UserCheck, color: 'text-green-600', bg: 'bg-green-50' },
  { key: 'rejected', label: 'Rejected', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
  { key: 'on_hold', label: 'Talent Pool', icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-50' },
];

const CHART_COLORS: Record<string, string> = {
  new: '#eab308',
  interview_scheduled: '#f97316',
  selected: '#22c55e',
  rejected: '#ef4444',
  on_hold: '#3b82f6',
};

export function DashboardPage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: candidatesApi.getDashboard,
    refetchInterval: 30000,
  });

  const chartData = data
    ? Object.entries(data.byStatus).map(([key, value]) => ({
        name: STATUS_CONFIG[key as CandidateStatus]?.label.split(' ')[0] || key,
        value,
        key,
      }))
    : [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">Overview of your talent pipeline</p>
        </div>
        <Button onClick={() => setUploadOpen(true)}>
          <Upload className="w-4 h-4 mr-2" />
          Upload CV
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {STAT_CARDS.map(({ key, label, icon: Icon, color, bg }) => {
          const count = key === 'total' ? data?.total : data?.byStatus[key as CandidateStatus];
          return (
            <Card key={key} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => key !== 'total' && navigate(`/candidates?status=${key}`)}>
              <CardContent className="p-4">
                <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-3`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <p className="text-2xl font-bold">{count ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pipeline Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip formatter={(value) => [value, 'Candidates']} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.key} fill={CHART_COLORS[entry.key] || '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Candidates */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Additions</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/candidates')}>View all</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {data?.recentCandidates.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No candidates yet. Upload a CV to get started.</p>
            )}
            {data?.recentCandidates.map((c) => (
              <div
                key={c._id}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => navigate(`/candidates/${c._id}`)}
              >
                <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-sm font-semibold text-primary">{c.name.charAt(0).toUpperCase()}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.mostRecentRole || c.email}</p>
                </div>
                <div className="shrink-0">
                  <StatusBadge status={c.status} />
                </div>
                <p className="text-xs text-muted-foreground shrink-0 hidden sm:block">
                  {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
