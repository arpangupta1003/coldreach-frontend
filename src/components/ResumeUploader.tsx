import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadResume, deleteResume } from '../services/cloudinaryService';

interface ResumeUploaderProps {
  onUploadSuccess?: (url: string, publicId: string, fileName: string, size: number) => void;
  onUploadError?: (error: string) => void;
  initialUrl?: string;
  initialFileName?: string;
  initialPublicId?: string;
}

export default function ResumeUploader({
  onUploadSuccess,
  onUploadError,
  initialUrl,
  initialFileName,
  initialPublicId,
}: ResumeUploaderProps) {
  const [loading, setLoading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(initialUrl || '');
  const [resumeFileName, setResumeFileName] = useState(initialFileName || '');
  const [resumePublicId, setResumePublicId] = useState(initialPublicId || '');
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    // Validate file type
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      const error = 'Only PDF and DOC files are allowed';
      toast.error(error);
      onUploadError?.(error);
      return;
    }

    // Validate file size (10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      const error = 'File size must be less than 10MB';
      toast.error(error);
      onUploadError?.(error);
      return;
    }

    setLoading(true);
    try {
      // Delete old resume if exists
      if (resumePublicId) {
        await deleteResume(resumePublicId);
      }

      const result = await uploadResume(file);
      setResumeUrl(result.url);
      setResumeFileName(result.fileName);
      setResumePublicId(result.publicId);

      toast.success('Resume uploaded successfully!');
      onUploadSuccess?.(result.url, result.publicId, result.fileName, result.size);
    } catch (error: any) {
      const errorMsg = error.message || 'Failed to upload resume';
      toast.error(errorMsg);
      onUploadError?.(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async () => {
    if (!resumePublicId) return;

    setLoading(true);
    try {
      await deleteResume(resumePublicId);
      setResumeUrl('');
      setResumeFileName('');
      setResumePublicId('');
      toast.success('Resume removed');
    } catch (error: any) {
      toast.error('Failed to remove resume');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {!resumeUrl ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-xl p-8 transition ${
            dragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20'
              : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 dark:bg-opacity-50'
          }`}
        >
          <input
            type="file"
            onChange={handleChange}
            accept=".pdf,.doc,.docx"
            className="hidden"
            id="resume-upload"
            disabled={loading}
          />

          <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center justify-center gap-3">
            <div className={`p-4 rounded-lg transition ${
              dragActive
                ? 'bg-blue-100 dark:bg-blue-900'
                : 'bg-slate-200 dark:bg-slate-700'
            }`}>
              <Upload className={`w-6 h-6 ${dragActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'}`} />
            </div>

            <div className="text-center">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                Drop your resume here or{' '}
                <span className="text-blue-600 dark:text-blue-400">click to browse</span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                PDF or DOC • Max 10MB
              </p>
            </div>

            {loading && (
              <div className="flex items-center gap-2 mt-2">
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
                <span className="text-sm text-slate-600 dark:text-slate-400">Uploading...</span>
              </div>
            )}
          </label>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900 dark:from-opacity-20 dark:to-emerald-900 dark:to-opacity-20 border border-green-200 dark:border-green-700 rounded-xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4 flex-1">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg flex-shrink-0">
                <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {resumeFileName}
                  </p>
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Uploaded to Cloudinary ✓
                </p>
                {resumeUrl && (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline mt-2 inline-block"
                  >
                    View file →
                  </a>
                )}
              </div>
            </div>

            <button
              onClick={handleRemove}
              disabled={loading}
              className="p-2 hover:bg-red-100 dark:hover:bg-red-900 hover:dark:bg-opacity-30 rounded-lg transition text-red-600 dark:text-red-400 disabled:opacity-50"
              title="Remove resume"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
