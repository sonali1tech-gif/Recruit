import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, Loader2, AlertCircle } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axios from 'axios';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { cn } from '../lib/utils';
import { candidatesApi } from '../api';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
  onDuplicateFound?: (existingId: string, existingName: string) => void;
}

export function UploadModal({ open, onClose, onDuplicateFound }: UploadModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploadedBy, setUploadedBy] = useState('HR Team');
  const [appliedRole, setAppliedRole] = useState('');
  const [department, setDepartment] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('No file selected');
      const formData = new FormData();
      formData.append('cv', file);
      formData.append('uploadedBy', uploadedBy);
      formData.append('appliedRole', appliedRole);
      formData.append('department', department);
      return candidatesApi.uploadCV(formData);
    },
    onSuccess: () => {
      toast.success('CV uploaded and parsed successfully!');
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      handleClose();
    },
    onError: (err: unknown) => {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const data = err.response.data;
        toast.error(`Duplicate detected: ${data.message}`);
        if (onDuplicateFound) onDuplicateFound(data.existingId, data.existingName);
        handleClose();
      } else {
        const msg = axios.isAxiosError(err) ? err.response?.data?.error : 'Upload failed';
        toast.error(msg || 'Upload failed');
      }
    },
  });

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) setFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleClose = () => {
    setFile(null);
    setUploadedBy('HR Team');
    setAppliedRole('');
    setDepartment('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-primary" />
            Upload CV
          </DialogTitle>
          <DialogDescription>Upload a PDF or DOCX file. AI will automatically extract candidate information.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div
            {...getRootProps()}
            className={cn(
              'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
              isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50',
              file && 'border-green-400 bg-green-50'
            )}
          >
            <input {...getInputProps()} />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="w-8 h-8 text-green-600" />
                <div className="text-left">
                  <p className="font-medium text-sm text-green-700">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="ml-auto p-1 hover:bg-red-100 rounded-full"
                >
                  <X className="w-4 h-4 text-red-500" />
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm font-medium">{isDragActive ? 'Drop file here' : 'Drag & drop or click to upload'}</p>
                <p className="text-xs text-muted-foreground mt-1">PDF or DOCX, max 10MB</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Applied Role</label>
              <Input placeholder="e.g. Backend Developer" value={appliedRole} onChange={(e) => setAppliedRole(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Department</label>
              <Input placeholder="e.g. Engineering" value={department} onChange={(e) => setDepartment(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Uploaded By</label>
            <Input placeholder="Your name" value={uploadedBy} onChange={(e) => setUploadedBy(e.target.value)} />
          </div>

          <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <AlertCircle className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-700">AI will extract name, email, phone, skills, experience, role, and education automatically.</p>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={handleClose} disabled={mutation.isPending}>Cancel</Button>
            <Button onClick={() => mutation.mutate()} disabled={!file || mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload & Extract
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
