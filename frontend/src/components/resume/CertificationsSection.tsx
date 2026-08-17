import React from 'react';

interface Props {
  certifications?: (string | Record<string, unknown>)[];
}

export const CertificationsSection: React.FC<Props> = ({ certifications }) => {
  if (!certifications || certifications.length === 0) return null;

  return (
    <div className="mb-6">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-200 pb-1 mb-2.5 font-mono">
        Certifications & Awards
      </h2>
      <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-slate-700">
        {certifications.map((item, index) => {
          if (typeof item === 'string') {
            return <li key={index} className="leading-relaxed">{item}</li>;
          }
          if (typeof item === 'object' && item !== null) {
            const name = (item.name as string) || (item.title as string) || '';
            const issuer = (item.issuer as string) || (item.authority as string) || '';
            const date = (item.date as string) || (item.year as string) || '';

            return (
              <li key={index} className="leading-relaxed">
                <span className="font-semibold text-slate-900">{name}</span>
                {issuer && <span className="text-slate-600"> — {issuer}</span>}
                {date && <span className="text-slate-400 font-mono text-xs ml-1">({date})</span>}
              </li>
            );
          }
          return null;
        })}
      </ul>
    </div>
  );
};
