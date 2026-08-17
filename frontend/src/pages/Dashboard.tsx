import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Upload,
  Wand2,
  FileText,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Plus,
  Sparkles,
  FolderKanban,
  Star,
  RefreshCw,
  Clock,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';
import resumeApi from '../api/resumeApi';
import { ResumeListItem, ResumeResponse } from '../types/resume';
import { useToast } from '../context/ToastContext';

export const Dashboard: React.FC = () => {
  const { user, primaryResumeId, setPrimaryResumeId } = useAuth();
  const [resumes, setResumes] = useState<ResumeListItem[]>([]);
  const [primaryResume, setPrimaryResume] = useState<ResumeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPrimaryLoading, setIsPrimaryLoading] = useState(false);
  const [settingPrimaryId, setSettingPrimaryId] = useState<number | null>(null);

  const { showError, showSuccess } = useToast();
  const navigate = useNavigate();

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const fetchResumes = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await resumeApi.getResumes();
      const list = data.resumes || [];
      setResumes(list);

      // Determine primary resume ID
      // If backend returns item with is_primary = true, use it; otherwise fallback to stored primaryResumeId or first item
      let activePrimaryId = primaryResumeId;
      const explicitPrimary = list.find((item) => item.is_primary);
      if (explicitPrimary) {
        activePrimaryId = explicitPrimary.id;
        setPrimaryResumeId(explicitPrimary.id);
      } else if (!activePrimaryId && list.length > 0) {
        activePrimaryId = list[0].id;
        setPrimaryResumeId(list[0].id);
      }

      // If we have a primary resume ID, load details
      if (activePrimaryId) {
        fetchPrimaryDetails(activePrimaryId);
      } else {
        setPrimaryResume(null);
      }
    } catch (err: any) {
      showError(err?.message || 'Failed to fetch resumes.');
    } finally {
      setIsLoading(false);
    }
  }, [primaryResumeId, setPrimaryResumeId, showError]);

  const fetchPrimaryDetails = async (id: number) => {
    setIsPrimaryLoading(true);
    try {
      const data = await resumeApi.getResumeById(id);
      setPrimaryResume(data);
    } catch {
      // Ignore if failed
      setPrimaryResume(null);
    } finally {
      setIsPrimaryLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, [fetchResumes]);

  const handleMakePrimary = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    e.preventDefault();
    setSettingPrimaryId(id);
    try {
      await resumeApi.makePrimary(id);
      setPrimaryResumeId(id);
      showSuccess('Primary resume updated successfully.');
      fetchResumes();
    } catch (err: any) {
      showError(err?.message || 'Failed to set primary resume.');
    } finally {
      setSettingPrimaryId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Top Banner / Greeting */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 rounded-2xl shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1 z-10">
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider font-mono">
            <Sparkles className="w-3.5 h-3.5" />
            Resume Workspace
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {getGreeting()}, {user?.username || 'User'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
            Upload your existing PDF resume or tailor your primary resume to match specific job postings with AI precision.
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 z-10">
          <Link
            to="/resumes/upload"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-sky-600/20 transition-all group"
          >
            <Upload className="w-4 h-4 text-sky-200 group-hover:scale-110 transition-transform" />
            <span>Upload Resume</span>
          </Link>

          <Link
            to="/resumes/tailor"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold rounded-xl transition-all group"
          >
            <Wand2 className="w-4 h-4 text-indigo-400 group-hover:rotate-12 transition-transform" />
            <span>Tailor Resume</span>
          </Link>
        </div>
      </div>

      {/* Primary Resume Spotlight */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-tight text-slate-200 flex items-center gap-2 uppercase font-mono">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400/20" />
            Primary Resume
          </h2>
          <span className="text-[11px] text-slate-500">
            Used as default source for tailoring
          </span>
        </div>

        {isPrimaryLoading ? (
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl flex items-center justify-center text-slate-400 text-xs">
            <Loader2 className="w-5 h-5 animate-spin mr-2 text-sky-400" />
            Loading primary resume details...
          </div>
        ) : primaryResume ? (
          <div className="bg-slate-900/90 border border-slate-800 hover:border-slate-700 p-6 rounded-2xl shadow-xl transition-all relative group">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0 mt-0.5">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight">
                      {primaryResume.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      Primary
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 max-w-2xl">
                    {primaryResume.resume?.summary || 'Structured ATS-Friendly Resume'}
                  </p>
                  <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono pt-1">
                    <span>ID: #{primaryResume.id}</span>
                    <span>•</span>
                    <span>
                      {primaryResume.resume?.experience?.length || 0} Experience entries
                    </span>
                    <span>•</span>
                    <span>
                      {primaryResume.resume?.skills?.length || 0} Skills
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <Link
                  to={`/resumes/${primaryResume.id}`}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
                >
                  View Resume
                </Link>
                <Link
                  to="/resumes/tailor"
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Tailor for Job
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-dashed border-slate-800 p-8 rounded-2xl text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-500 mx-auto">
              <FileText className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-slate-300">No primary resume selected</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Upload your first resume or set an existing resume as primary to start tailoring it for job descriptions.
              </p>
            </div>
            <Link
              to="/resumes/upload"
              className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Upload Resume PDF
            </Link>
          </div>
        )}
      </div>

      {/* Recent Resumes Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-tight text-slate-200 flex items-center gap-2 uppercase font-mono">
            <FolderKanban className="w-4 h-4 text-sky-400" />
            Recent Resumes ({resumes.length})
          </h2>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchResumes}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
              title="Refresh resumes list"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
            </button>
            <Link
              to="/resumes"
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
            >
              View Library
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-slate-900 border border-slate-800 p-5 rounded-xl animate-pulse h-32" />
            ))}
          </div>
        ) : resumes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {resumes.slice(0, 6).map((item) => {
              const isPrimary = item.id === primaryResumeId || item.is_primary;

              return (
                <div
                  key={item.id}
                  onClick={() => navigate(`/resumes/${item.id}`)}
                  className="bg-slate-900 border border-slate-800 hover:border-slate-700 p-5 rounded-xl hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-200 group-hover:text-sky-400 transition-colors line-clamp-1">
                        {item.title}
                      </h3>
                      {isPrimary && (
                        <span className="shrink-0 px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-sky-500/10 text-sky-400 border border-sky-500/20">
                          Primary
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                      <Clock className="w-3 h-3" />
                      <span>ID: #{item.id}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium group-hover:text-slate-200">View Document</span>

                    {!isPrimary && (
                      <button
                        onClick={(e) => handleMakePrimary(e, item.id)}
                        disabled={settingPrimaryId === item.id}
                        className="text-[11px] text-slate-500 hover:text-sky-400 transition-colors flex items-center gap-1 font-medium"
                      >
                        {settingPrimaryId === item.id ? (
                          <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                        ) : (
                          <Star className="w-3 h-3" />
                        )}
                        Set Primary
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">No resumes yet</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Upload your existing PDF resume and let AI transform it into a structured, ATS-friendly resume.
              </p>
            </div>
            <Link
              to="/resumes/upload"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-sky-600/20 transition-all"
            >
              <Upload className="w-4 h-4" />
              Upload Resume
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
