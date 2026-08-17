import React from 'react';

interface Props {
  skills?: (string | Record<string, unknown>)[];
}

export const SkillsSection: React.FC<Props> = ({ skills }) => {
  if (!skills || skills.length === 0) return null;

  // Check if skills are simple strings or object categories
  const isAllStrings = skills.every((s) => typeof s === 'string');

  return (
    <div className="mb-6">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 mb-2.5 font-mono">
        Skills
      </h2>

      {isAllStrings ? (
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(skills as string[]).map((skill, index) => (
            <span
              key={index}
              className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded font-medium border border-slate-200"
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <div className="space-y-2 text-xs sm:text-sm">
          {skills.map((item, index) => {
            if (typeof item === 'string') {
              return (
                <span key={index} className="inline-block mr-2 mb-1 px-2 py-0.5 bg-slate-100 rounded text-slate-700">
                  {item}
                </span>
              );
            }
            if (typeof item === 'object' && item !== null) {
              const category = (item.category as string) || (item.name as string) || 'General';
              const itemsList =
                (item.skills as string[]) ||
                (item.items as string[]) ||
                [];

              return (
                <div key={index} className="flex flex-col sm:flex-row sm:items-baseline gap-1">
                  <span className="font-semibold text-slate-900 shrink-0 min-w-[120px]">{category}:</span>
                  <span className="text-slate-700">{Array.isArray(itemsList) ? itemsList.join(' • ') : String(itemsList)}</span>
                </div>
              );
            }
            return null;
          })}
        </div>
      )}
    </div>
  );
};
