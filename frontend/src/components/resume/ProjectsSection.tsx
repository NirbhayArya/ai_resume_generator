import React from 'react';

interface Props {
  projects?: (string | Record<string, unknown>)[];
}

export const ProjectsSection: React.FC<Props> = ({ projects }) => {
  if (!projects || projects.length === 0) return null;

  return (
    <div className="mb-6">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 mb-3 font-mono">
        Projects
      </h2>
      <div className="space-y-3">
        {projects.map((item, index) => {
          if (typeof item === 'string') {
            return (
              <div key={index} className="text-xs sm:text-sm text-slate-700 leading-relaxed pl-3 border-l-2 border-slate-200">
                {item}
              </div>
            );
          }

          if (typeof item === 'object' && item !== null) {
            const name = (item.name as string) || (item.title as string) || '';
            const link = (item.link as string) || (item.url as string) || '';
            const description = (item.description as string) || '';
            const bullets = (item.bullets as string[]) || (item.highlights as string[]) || [];
            const technologies = (item.technologies as string[]) || (item.tech as string[]) || [];

            return (
              <div key={index} className="text-xs sm:text-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="font-semibold text-slate-900">
                    {name}
                    {link && (
                      <a
                        href={link.startsWith('http') ? link : `https://${link}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 text-xs text-sky-600 hover:underline font-normal"
                      >
                        [Link]
                      </a>
                    )}
                  </div>
                </div>

                {description && <p className="mt-0.5 text-slate-600 leading-relaxed">{description}</p>}

                {bullets && bullets.length > 0 && (
                  <ul className="mt-1 space-y-1 list-disc list-inside text-slate-700 pl-1">
                    {bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}

                {technologies && technologies.length > 0 && (
                  <div className="mt-1 text-xs text-slate-500 font-mono">
                    <span className="font-semibold text-slate-600">Tech:</span> {technologies.join(', ')}
                  </div>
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
