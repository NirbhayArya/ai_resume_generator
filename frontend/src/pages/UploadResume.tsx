import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Sparkles,
  X,
  ArrowRight,
} from 'lucide-react';
import resumeApi from '../api/resumeApi';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export const UploadResume: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('Uploading PDF document...');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setPrimaryResumeId } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const validateAndSetFile = (file: File) => {
    setError(null);

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isUnder5Mb = file.size <= 5 * 1024 * 1024;

    if (!isPdf || !isUnder5Mb) {
      const msg = 'Please upload a PDF file smaller than 5 MB.';
      setError(msg);
      showError(msg);
      setSelectedFile(null);
      return false;
    }

    setSelectedFile(file);
    if (!title.trim()) {
      // Clean up filename to form a neat default title
      const cleanName = file.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ');
      setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
    return true;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedFile) {
      setError('Please select a PDF file to upload.');
      return;
    }

    const finalTitle = title.trim() || selectedFile.name.replace(/\.pdf$/i, '');

    setIsProcessing(true);
    setProcessingStep('Uploading PDF document...');

    // Progress simulation steps
    const stepTimer1 = setTimeout(() => {
      setProcessingStep('Extracting PDF text...');
    }, 1200);

    const stepTimer2 = setTimeout(() => {
      setProcessingStep('AI structuring sections & ATS optimization...');
    }, 2800);

    try {
      const result = await resumeApi.buildResume(selectedFile, finalTitle);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      // Automatically set newly created resume as primary if none existed or by default
      if (result.resume_id) {
        setPrimaryResumeId(result.resume_id);
      }

      showSuccess('Resume created successfully!');
      navigate(`/resumes/${result.resume_id}`);
    } catch (err: any) {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      const msg = err?.message || 'Something went wrong while generating your resume. Please try again.';
      setError(msg);
      showError(msg);
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider font-mono">
          <Upload className="w-3.5 h-3.5" />
          PDF Converter
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
          Upload Existing Resume
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Upload your existing PDF resume and let AI convert it into a structured, ATS-friendly resume format.
        </p>
      </div>

      {/* Main Card */}
      <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-2xl shadow-xl space-y-6">
        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Resume Title Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Resume Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master Software Engineer Resume"
              disabled={isProcessing}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors disabled:opacity-50"
              required
            />
          </div>

          {/* Drag & Drop Upload Dropzone */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              PDF Resume File
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isProcessing}
            />

            {!selectedFile ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !isProcessing && fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-sky-500 bg-sky-500/10'
                    : 'border-slate-800 hover:border-slate-700 bg-slate-950/60 hover:bg-slate-950'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mx-auto mb-4">
                  <Upload className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-white">
                  Drag and drop your PDF resume here
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  or click to browse files from your computer
                </p>
                <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
                  <FileText className="w-3 h-3 text-sky-400" />
                  PDF Format Only • Max 5 MB
                </div>
              </div>
            ) : (
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • PDF
                    </p>
                  </div>
                </div>

                {!isProcessing && (
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Processing Loading Overlay */}
          {isProcessing && (
            <div className="bg-slate-950 border border-sky-500/20 p-5 rounded-xl space-y-3 animate-pulse">
              <div className="flex items-center gap-3 text-sky-400 text-xs font-semibold">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{processingStep}</span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div className="bg-sky-500 h-full w-2/3 animate-pulse rounded-full" />
              </div>
              <p className="text-[11px] text-slate-500">
                AI is parsing text, standardizing experience bullet points, and creating structured ATS sections.
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!selectedFile || isProcessing}
            className="w-full py-3 px-4 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-sky-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing PDF Resume...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Build Structured Resume</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadResume;
