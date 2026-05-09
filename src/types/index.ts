export type CandidateStatus = 'new' | 'interview_scheduled' | 'selected' | 'rejected' | 'on_hold';

export interface Note {
  _id?: string;
  text: string;
  addedBy: string;
  createdAt: string;
}

export interface StatusHistory {
  status: CandidateStatus;
  changedAt: string;
  changedBy: string;
}

export interface ActivityLog {
  action: string;
  performedBy: string;
  performedAt: string;
  details?: string;
}

export interface Candidate {
  _id: string;
  name: string;
  email: string;
  phone: string;
  skills: string[];
  yearsOfExperience: number;
  mostRecentRole: string;
  educationSummary: string;
  status: CandidateStatus;
  appliedRole: string;
  department: string;
  notes: Note[];
  statusHistory: StatusHistory[];
  activityLog: ActivityLog[];
  cvFileName: string;
  cvOriginalName: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CandidatesResponse {
  candidates: Candidate[];
  total: number;
  page: number;
  totalPages: number;
}

export interface DashboardStats {
  total: number;
  byStatus: Record<CandidateStatus, number>;
  recentCandidates: Candidate[];
}

export interface JDMatchResult {
  candidateId: string;
  name: string;
  score: number;
  reason: string;
}

export const STATUS_CONFIG: Record<CandidateStatus, { label: string; color: string; bg: string; dot: string }> = {
  new: { label: 'New / Under Review', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200', dot: 'bg-yellow-400' },
  interview_scheduled: { label: 'Interview Scheduled', color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200', dot: 'bg-orange-400' },
  selected: { label: 'Selected', color: 'text-green-700', bg: 'bg-green-50 border-green-200', dot: 'bg-green-500' },
  rejected: { label: 'Rejected', color: 'text-red-700', bg: 'bg-red-50 border-red-200', dot: 'bg-red-500' },
  on_hold: { label: 'On Hold', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', dot: 'bg-blue-500' },
};
