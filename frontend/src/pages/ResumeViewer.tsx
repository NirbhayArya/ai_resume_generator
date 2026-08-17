import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Wand2,
  Loader2,
  AlertCircle,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import resumeApi from '../api/resumeApi';
import { ResumeResponse } from '../types/resume';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { ResumePaper } from '../components/resume/ResumePaper';

export const ResumeViewer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [resumeData, setResumeData] = useState<ResumeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSettingPrimary, setIsSettingPrimary] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { primaryResumeId, setPrimaryResumeId } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const resumeIdNum = id ? parseInt(id, 10) : NaN;

  const fetchResume = useCallback(async () => {
    if (isNaN(resumeIdNum)) {
      setError("We couldn't find that resume.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await resumeApi.getResumeById(resumeIdNum);
      setResumeData(data);
    } catch (err: any) {
      setError(err?.message || "We couldn't find that resume.");
    } finally {
      setIsLoading(false);
    }
  }, [resumeIdNum]);

  useEffect(() => {
    fetchResume();
  }, [fetchResume]);

  const handleMakePrimary = async () => {
    if (!resumeIdNum) return;

    setIsSettingPrimary(true);
    try {
      await resumeApi.makePrimary(resumeIdNum);
      setPrimaryResumeId(resumeIdNum);
      showSuccess('Resume set as primary');
      setResumeData((prev) => (prev ? { ...prev, is_primary: true } : prev));
    } catch (err: any) {
      showError(err?.message || 'Failed to set primary resume');
    } finally {
      setIsSettingPrimary(false);
    }
  };

  const isPrimary = resumeIdNum === primaryResumeId || resumeData?.is_primary;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 print:hidden">
        <Link
          to="/resumes"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Resume Library</span>
        </Link>

        {resumeData && (
          <div className="flex flex-wrap items-center gap-2.5">
            {!isPrimary ? (
              <button
                onClick={handleMakePrimary}
                disabled={isSettingPrimary}
                className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
              >
                {isSettingPrimary ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
                ) : (
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span>Set as Primary</span>
              </button>
            ) : (
              <div className="px-3.5 py-2 text-xs font-bold text-sky-400 bg-sky-500/10 border border-sky-500/20 rounded-xl flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-400" />
                <span>Primary Resume</span>
              </div>
            )}

            <Link
              to="/resumes/tailor"
              className="px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl shadow-md shadow-sky-600/20 transition-all flex items-center gap-1.5"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Tailor for Job</span>
            </Link>
          </div>
        )}
      </div>

      {/* Main Content State */}
      {isLoading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-sky-400 mx-auto" />
          <p className="text-xs font-medium text-slate-400">Loading resume document...</p>
        </div>
      ) : error || !resumeData ? (
        <div className="bg-slate-900 border border-rose-500/20 rounded-2xl p-12 text-center space-y-4 max-w-md mx-auto my-8">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Resume Not Found</h3>
            <p className="text-xs text-slate-400">
              {error || "We couldn't find that resume."}
            </p>
          </div>
          <button
            onClick={() => navigate('/resumes')}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
          >
            Return to Library
          </button>
        </div>
      ) : (
        <ResumePaper
          resume={resumeData.resume}
          title={resumeData.title}
          isPrimary={isPrimary}
        />
      )}
    </div>
  );
};

export default ResumeViewer;
