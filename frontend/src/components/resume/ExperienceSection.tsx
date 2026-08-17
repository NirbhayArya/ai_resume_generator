import React from 'react';

interface Props {
  experience?: (string | Record<string, unknown>)[];
}

export const ExperienceSection: React.FC<Props> = ({ experience }) => {
  if (!experience || experience.length === 0) return null;

  return (
    <div className="mb-6">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 mb-3 font-mono">
        Experience
      </h2>
      <div className="space-y-4">
        {experience.map((item, index) => {
          if (typeof item === 'string') {
            return (
              <div key={index} className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-3 border-l-2 border-slate-200">
                {item}
              </div>
            );
          }

          if (typeof item === 'object' && item !== null) {
            const role = (item.title as string) || (item.role as string) || (item.position as string) || '';
            const company = (item.company as string) || (item.organization as string) || '';
            const dates = (item.dates as string) || (item.duration as string) || (item.period as string) || '';
            const location = (item.location as string) || '';
            const description = (item.description as string) || (item.summary as string) || '';
            const bullets = (item.bullets as string[]) || (item.highlights as string[]) || (item.responsibilities as string[]) || [];

            return (
              <div key={index} className="text-xs sm:text-sm">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                  <div>
                    {role && <span className="font-semibold text-slate-900">{role}</span>}
                    {role && company && <span className="text-slate-400 mx-1.5">•</span>}
                    {company && <span className="font-medium text-slate-700">{company}</span>}
                  </div>
                  {(dates || location) && (
                    <div className="text-xs text-slate-500 font-mono">
                      {dates} {dates && location && '|'} {location}
                    </div>
                  )}
                </div>

                {description && (
                  <p className="mt-1 text-slate-600 leading-relaxed">{description}</p>
                )}

                {bullets && bullets.length > 0 && (
                  <ul className="mt-1.5 space-y-1 list-disc list-inside text-slate-700 text-xs sm:text-sm pl-1">
                    {bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="leading-relaxed">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
};
