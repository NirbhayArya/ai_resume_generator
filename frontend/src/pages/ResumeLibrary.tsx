import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  FileText,
  Star,
  Search,
  Upload,
  Wand2,
  Loader2,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import resumeApi from '../api/resumeApi';
import { ResumeListItem } from '../types/resume';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export const ResumeLibrary: React.FC = () => {
  const [resumes, setResumes] = useState<ResumeListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [settingPrimaryId, setSettingPrimaryId] = useState<number | null>(null);

  const { primaryResumeId, setPrimaryResumeId } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const fetchResumes = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await resumeApi.getResumes();
      const list = data.resumes || [];
      setResumes(list);

      const explicitPrimary = list.find((item) => item.is_primary);
      if (explicitPrimary) {
        setPrimaryResumeId(explicitPrimary.id);
      }
    } catch (err: any) {
      showError(err?.message || 'Failed to fetch resume library.');
    } finally {
      setIsLoading(false);
    }
  }, [setPrimaryResumeId, showError]);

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
      showSuccess('Resume set as primary');
      fetchResumes();
    } catch (err: any) {
      showError(err?.message || 'Failed to set primary resume');
    } finally {
      setSettingPrimaryId(null);
    }
  };

  const filteredResumes = resumes.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.id.toString().includes(searchQuery)
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider font-mono">
            <FolderKanban className="w-3.5 h-3.5" />
            Resume Library
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-1">
            My Resumes ({resumes.length})
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/resumes/upload"
            className="flex items-center gap-2 px-3.5 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-lg shadow-md shadow-sky-600/20 transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Resume</span>
          </Link>
          <Link
            to="/resumes/tailor"
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-lg transition-all"
          >
            <Wand2 className="w-4 h-4 text-indigo-400" />
            <span>Tailor Resume</span>
          </Link>
        </div>
      </div>

      {/* Search & Refresh Control */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or ID..."
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-colors"
          />
        </div>

        <button
          onClick={fetchResumes}
          className="self-end sm:self-auto px-3 py-2 text-xs text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* List / Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-xl animate-pulse h-36" />
          ))}
        </div>
      ) : filteredResumes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResumes.map((item) => {
            const isPrimary = item.id === primaryResumeId || item.is_primary;

            return (
              <div
                key={item.id}
                onClick={() => navigate(`/resumes/${item.id}`)}
                className={`bg-slate-900 border ${
                  isPrimary ? 'border-sky-500/40 ring-1 ring-sky-500/20' : 'border-slate-800'
                } hover:border-slate-700 p-5 rounded-2xl shadow-md hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between group`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-mono">Resume ID #{item.id}</p>
                      </div>
                    </div>
                  </div>

                  {isPrimary && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      <Star className="w-3 h-3 fill-sky-400" />
                      Primary Resume
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-sky-400 font-medium group-hover:underline flex items-center gap-1">
                    Open <ExternalLink className="w-3 h-3" />
                  </span>

                  {!isPrimary ? (
                    <button
                      onClick={(e) => handleMakePrimary(e, item.id)}
                      disabled={settingPrimaryId === item.id}
                      className="px-2.5 py-1 text-[11px] text-slate-400 hover:text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors flex items-center gap-1 font-medium"
                    >
                      {settingPrimaryId === item.id ? (
                        <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                      ) : (
                        <Star className="w-3 h-3" />
                      )}
                      Set Primary
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-500 font-mono">Active Primary</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State as specified in Section 6 */
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center space-y-4 max-w-lg mx-auto my-8">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white">No resumes yet</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload your existing resume and let AI transform it into a structured, ATS-friendly resume.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/resumes/upload"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-sky-600/20 transition-all"
            >
              <Upload className="w-4 h-4" />
              Upload Resume
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeLibrary;
