import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Mail, Phone, Briefcase, GraduationCap, Clock, MessageSquare, Send, FileText, Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { StatusBadge } from '../components/StatusBadge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { candidatesApi } from '../api';
import { STATUS_CONFIG, type CandidateStatus } from '../types';
import { formatDistanceToNow, format } from 'date-fns';

export function CandidateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');
  const [noteBy, setNoteBy] = useState('HR Team');
  const [appliedRole, setAppliedRole] = useState('');
  const [department, setDepartment] = useState('');

  const { data: candidate, isLoading } = useQuery({
    queryKey: ['candidate', id],
    queryFn: () => candidatesApi.getById(id!),
    enabled: !!id,
  });

  // Sync local state when candidate loads
  useEffect(() => {
    if (candidate) {
      setAppliedRole(candidate.appliedRole || '');
      setDepartment(candidate.department || '');
    }
  }, [candidate]);

  const statusMutation = useMutation({
    mutationFn: (status: CandidateStatus) => candidatesApi.updateStatus(id!, status),
    onSuccess: () => {
      toast.success('Status updated');
      queryClient.invalidateQueries({ queryKey: ['candidate', id] });
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const noteMutation = useMutation({
    mutationFn: () => candidatesApi.addNote(id!, note, noteBy),
    onSuccess: () => {
      toast.success('Note added');
      setNote('');
      queryClient.invalidateQueries({ queryKey: ['candidate', id] });
    },
  });

  const profileMutation = useMutation({
    mutationFn: () => candidatesApi.updateProfile(id!, { appliedRole, department }),
    onSuccess: () => {
      toast.success('Profile updated');
      queryClient.invalidateQueries({ queryKey: ['candidate', id] });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-32 bg-muted animate-pulse rounded" />
        <div className="h-48 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  if (!candidate) return <div className="text-center py-16 text-muted-foreground">Candidate not found.</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
      </div>

      {/* Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
              <span className="text-2xl font-bold text-primary">{candidate.name.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                <h1 className="text-xl font-bold">{candidate.name}</h1>
                <StatusBadge status={candidate.status} />
              </div>
              <p className="text-muted-foreground">{candidate.mostRecentRole}</p>
              <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
                {candidate.email && (
                  <a href={`mailto:${candidate.email}`} className="flex items-center gap-1 hover:text-foreground">
                    <Mail className="w-3.5 h-3.5" />{candidate.email}
                  </a>
                )}
                {candidate.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />{candidate.phone}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />{candidate.yearsOfExperience} years exp.
                </span>
              </div>
            </div>
            <div className="shrink-0">
              <Select value={candidate.status} onValueChange={(v) => statusMutation.mutate(v as CandidateStatus)}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="profile">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notes">Notes ({candidate.notes.length})</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Skills */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />Skills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No skills extracted</p>
                  ) : (
                    candidate.skills.map((s) => (
                      <span key={s} className="px-2.5 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">{s}</span>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Education */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" />Education
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{candidate.educationSummary || 'Not available'}</p>
              </CardContent>
            </Card>

            {/* Role & Department */}
            <Card className="md:col-span-2">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" />Applied Role & Department
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Applied Role</label>
                    <input
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={appliedRole}
                      onChange={(e) => setAppliedRole(e.target.value)}
                      placeholder="e.g. Backend Developer"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Department</label>
                    <input
                      className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g. Engineering"
                    />
                  </div>
                </div>
                <Button size="sm" className="mt-3" onClick={() => profileMutation.mutate()} disabled={profileMutation.isPending}>
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* CV Info */}
          {candidate.cvOriginalName && candidate.cvFileName && (
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <FileText className="w-5 h-5 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{candidate.cvOriginalName}</p>
                  <p className="text-xs text-muted-foreground">Uploaded by {candidate.uploadedBy} · {formatDistanceToNow(new Date(candidate.createdAt), { addSuffix: true })}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => window.open(candidatesApi.getCVUrl(candidate.cvFileName), '_blank')}
                  >
                    <Eye className="w-3.5 h-3.5 mr-1" />Preview
                  </Button>
                  <a href={candidatesApi.getCVUrl(candidate.cvFileName)} download={candidate.cvOriginalName}>
                    <Button size="sm" variant="outline">
                      <Download className="w-3.5 h-3.5 mr-1" />Download
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="notes" className="space-y-4 mt-4">
          {/* Add note */}
          <Card>
            <CardContent className="p-4 space-y-3">
              <Textarea
                placeholder="Add interview notes, remarks, or observations..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
              />
              <div className="flex items-center gap-2">
                <input
                  className="flex h-9 flex-1 rounded-md border border-input bg-background px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  placeholder="Your name"
                  value={noteBy}
                  onChange={(e) => setNoteBy(e.target.value)}
                />
                <Button size="sm" onClick={() => noteMutation.mutate()} disabled={!note.trim() || noteMutation.isPending}>
                  <Send className="w-4 h-4 mr-1" />
                  Add Note
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notes list */}
          <div className="space-y-3">
            {candidate.notes.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No notes yet.</p>
            ) : (
              [...candidate.notes].reverse().map((n, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                          <MessageSquare className="w-3 h-3 text-primary" />
                        </div>
                        <span className="text-sm font-medium">{n.addedBy}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}</span>
                    </div>
                    <p className="text-sm text-foreground/80 whitespace-pre-wrap">{n.text}</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardContent className="p-4">
              <div className="space-y-3">
                {[...candidate.activityLog].reverse().map((log, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 bg-primary rounded-full mt-1.5" />
                      {i < candidate.activityLog.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                    </div>
                    <div className="pb-3 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{log.action}</p>
                        <span className="text-xs text-muted-foreground">{format(new Date(log.performedAt), 'MMM d, h:mm a')}</span>
                      </div>
                      {log.details && <p className="text-xs text-muted-foreground mt-0.5">{log.details}</p>}
                      <p className="text-xs text-muted-foreground">by {log.performedBy}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
