import React from 'react';

interface Props {
  education?: (string | Record<string, unknown>)[];
}

export const EducationSection: React.FC<Props> = ({ education }) => {
  if (!education || education.length === 0) return null;

  return (
    <div className="mb-6">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 mb-3 font-mono">
        Education
      </h2>
      <div className="space-y-3">
        {education.map((item, index) => {
          if (typeof item === 'string') {
            return (
              <div key={index} className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-3 border-l-2 border-slate-200">
                {item}
              </div>
            );
          }

          if (typeof item === 'object' && item !== null) {
            const degree = (item.degree as string) || (item.title as string) || '';
            const institution = (item.institution as string) || (item.university as string) || (item.school as string) || '';
            const dates = (item.dates as string) || (item.year as string) || (item.period as string) || '';
            const details = (item.details as string) || (item.gpa as string) || '';

            return (
              <div key={index} className="text-xs sm:text-sm">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <div>
                    {degree && <span className="font-semibold text-slate-900">{degree}</span>}
                    {degree && institution && <span className="text-slate-400 mx-1.5">•</span>}
                    {institution && <span className="font-medium text-slate-700">{institution}</span>}
                  </div>
                  {dates && <div className="text-xs text-slate-500 font-mono">{dates}</div>}
                </div>
                {details && <p className="mt-0.5 text-xs text-slate-600">{details}</p>}
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
};
