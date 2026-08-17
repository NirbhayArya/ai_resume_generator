import React, { useRef, useState } from 'react';
import { Copy, Printer, Check, Eye, Code } from 'lucide-react';
import { ResumeFormat } from '../../types/resume';
import { ResumeHeader } from './ResumeHeader';
import { ResumeSummary } from './ResumeSummary';
import { ExperienceSection } from './ExperienceSection';
import { EducationSection } from './EducationSection';
import { ProjectsSection } from './ProjectsSection';
import { SkillsSection } from './SkillsSection';
import { CertificationsSection } from './CertificationsSection';
import { useToast } from '../../context/ToastContext';

interface Props {
  resume: ResumeFormat;
  title?: string;
  isPrimary?: boolean;
}

export const ResumePaper: React.FC<Props> = ({ resume, title, isPrimary }) => {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'paper' | 'json'>('paper');
  const paperRef = useRef<HTMLDivElement>(null);
  const { showSuccess } = useToast();

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    try {
      const text = paperRef.current?.innerText || JSON.stringify(resume, null, 2);
      navigator.clipboard.writeText(text);
      setCopied(true);
      showSuccess('Resume text copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="space-y-4">
      {/* Top action toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3 rounded-xl text-xs print:hidden">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-200 text-sm tracking-tight">
            {title || 'Resume Document'}
          </span>
          {isPrimary && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/20">
              Primary Resume
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode('paper')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'paper'
                  ? 'bg-slate-800 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Document
            </button>
            <button
              onClick={() => setViewMode('json')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
                viewMode === 'json'
                  ? 'bg-slate-800 text-white font-medium shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              JSON
            </button>
          </div>

          <button
            onClick={handleCopyText}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors font-medium"
            title="Copy plain text"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium transition-colors"
            title="Print or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </div>

      {/* Main Resume view */}
      {viewMode === 'json' ? (
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl overflow-x-auto text-xs font-mono text-emerald-400">
          <pre>{JSON.stringify(resume, null, 2)}</pre>
        </div>
      ) : (
        <div
          ref={paperRef}
          id="resume-printable-area"
          className="bg-white text-slate-900 shadow-xl border border-slate-200 rounded-xl p-8 sm:p-12 max-w-4xl mx-auto min-h-[1050px] font-sans selection:bg-sky-100 print:shadow-none print:border-none print:p-0 print:m-0"
        >
          <ResumeHeader info={resume.personal_info} />
          <ResumeSummary summary={resume.summary} />
          <ExperienceSection experience={resume.experience} />
          <EducationSection education={resume.education} />
          <ProjectsSection projects={resume.projects} />
          <SkillsSection skills={resume.skills} />
          <CertificationsSection certifications={resume.certifications} />
        </div>
      )}
    </div>
  );
};
