import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Wand2,
  FileText,
  Star,
  AlertCircle,
  Loader2,
  Sparkles,
  ArrowRight,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import resumeApi from '../api/resumeApi';
import { ResumeResponse } from '../types/resume';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export const TailorResume: React.FC = () => {
  const [jobDescription, setJobDescription] = useState('');
  const [title, setTitle] = useState('');
  const [primaryResume, setPrimaryResume] = useState<ResumeResponse | null>(null);
  const [isLoadingPrimary, setIsLoadingPrimary] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('Analyzing job description...');
  const [error, setError] = useState<string | null>(null);

  const { primaryResumeId, setPrimaryResumeId } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadPrimaryResume = async () => {
      setIsLoadingPrimary(true);
      try {
        if (primaryResumeId) {
          const data = await resumeApi.getResumeById(primaryResumeId);
          setPrimaryResume(data);
        } else {
          // Fetch resumes to see if any exist
          const listData = await resumeApi.getResumes();
          const list = listData.resumes || [];
          if (list.length > 0) {
            const firstId = list[0].id;
            setPrimaryResumeId(firstId);
            const data = await resumeApi.getResumeById(firstId);
            setPrimaryResume(data);
          } else {
            setPrimaryResume(null);
          }
        }
      } catch {
        setPrimaryResume(null);
      } finally {
        setIsLoadingPrimary(false);
      }
    };

    loadPrimaryResume();
  }, [primaryResumeId, setPrimaryResumeId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!jobDescription.trim()) {
      setError('Please paste the target job description.');
      return;
    }

    if (!title.trim()) {
      setError('Please enter a title for the tailored resume.');
      return;
    }

    if (!primaryResume) {
      setError('You need at least one primary resume in your library to tailor.');
      return;
    }

    setIsProcessing(true);
    setProcessingStep('Analyzing job description...');

    // Progress animation timers
    const timer1 = setTimeout(() => {
      setProcessingStep('Tailoring your resume to target role requirements...');
    }, 1500);

    const timer2 = setTimeout(() => {
      setProcessingStep('Optimizing keywords and ATS phrasing...');
    }, 3200);

    try {
      const result = await resumeApi.rewriteResume(title.trim(), jobDescription.trim());
      clearTimeout(timer1);
      clearTimeout(timer2);

      showSuccess('Resume tailored successfully!');
      if (result.resume_id) {
        navigate(`/resumes/${result.resume_id}`);
      } else {
        navigate('/resumes');
      }
    } catch (err: any) {
      clearTimeout(timer1);
      clearTimeout(timer2);
      const msg = err?.message || 'Failed to tailor resume. Please try again.';
      setError(msg);
      showError(msg);
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider font-mono">
          <Wand2 className="w-3.5 h-3.5" />
          AI Resume Optimizer
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
          Tailor Resume to Job Description
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Customizes your primary resume according to a target job description, optimizing keywords and key experience points.
        </p>
      </div>

      {/* Primary Resume Source Indicator Card */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-300 uppercase tracking-wider text-[11px] font-mono flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
            Current Source Resume
          </span>
          <Link to="/resumes" className="text-sky-400 hover:underline">
            Change Primary
          </Link>
        </div>

        {isLoadingPrimary ? (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
            <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
            <span>Checking primary resume...</span>
          </div>
        ) : primaryResume ? (
          <div className="flex items-center justify-between bg-slate-950 border border-slate-800 p-3.5 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{primaryResume.title}</h4>
                <p className="text-[11px] text-slate-500 font-mono">ID #{primaryResume.id} • Set as Primary</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-sky-500/10 text-sky-400 border border-sky-500/20">
              Active Source
            </span>
          </div>
        ) : (
          <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl text-rose-400 text-xs flex items-start gap-3">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">No primary resume available</p>
              <p className="text-slate-400 mt-0.5">
                You must upload or create at least one resume before tailoring.{' '}
                <Link to="/resumes/upload" className="text-sky-400 underline font-semibold">
                  Upload a PDF resume first
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Form */}
      <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-2xl shadow-xl space-y-6">
        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3 text-rose-400 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Resume Title Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              New Resume Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Software Engineer - Google"
              disabled={isProcessing}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition-colors disabled:opacity-50"
              required
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Example: "Software Engineer - Google" or "Senior Backend Developer"
            </p>
          </div>

          {/* Job Description Textarea */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Job Description
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                {jobDescription.length} characters
              </span>
            </div>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the target job description or requirements here..."
              rows={8}
              disabled={isProcessing}
              className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors leading-relaxed disabled:opacity-50 font-mono"
              required
            />
          </div>

          {/* Processing Indicator */}
          {isProcessing && (
            <div className="bg-slate-950 border border-indigo-500/20 p-5 rounded-xl space-y-3 animate-pulse">
              <div className="flex items-center gap-3 text-indigo-400 text-xs font-semibold">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{processingStep}</span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div className="bg-indigo-500 h-full w-3/4 animate-pulse rounded-full" />
              </div>
              <div className="flex items-center gap-4 text-[10px] text-slate-500 font-mono pt-1">
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-indigo-400" /> Analyzing JD requirements</span>
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-indigo-400" /> Aligning skills</span>
              </div>
            </div>
          )}

          {/* Submit Action */}
          <button
            type="submit"
            disabled={!primaryResume || isProcessing || !jobDescription.trim() || !title.trim()}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Tailoring Resume...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Tailor Resume</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default TailorResume;
