import React from 'react';

interface Props {
  summary?: string;
}

export const ResumeSummary: React.FC<Props> = ({ summary }) => {
  if (!summary || !summary.trim()) return null;

  return (
    <div className="mb-6">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 mb-2 font-mono">
        Professional Summary
      </h2>
      <p className="text-xs sm:text-sm leading-relaxed text-slate-700 text-justify">
        {summary}
      </p>
    </div>
  );
};
