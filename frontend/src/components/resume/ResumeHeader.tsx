import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';
import { PersonalInfo } from '../../types/resume';

interface Props {
  info: PersonalInfo | Record<string, unknown>;
}

export const ResumeHeader: React.FC<Props> = ({ info }) => {
  if (!info || Object.keys(info).length === 0) return null;

  const fullName =
    (info.full_name as string) ||
    (info.name as string) ||
    'Resume Candidate';

  const title =
    (info.title as string) ||
    (info.headline as string) ||
    '';

  const email = (info.email as string) || '';
  const phone = (info.phone as string) || '';
  const location = (info.location as string) || '';
  const linkedin = (info.linkedin as string) || '';
  const github = (info.github as string) || '';
  const website =
    (info.website as string) ||
    (info.portfolio as string) ||
    '';

  // Extract any remaining string fields for additional contact info
  const extraFields: { label: string; value: string }[] = [];
  Object.entries(info).forEach(([key, val]) => {
    if (
      typeof val === 'string' &&
      val &&
      !['full_name', 'name', 'title', 'headline', 'email', 'phone', 'location', 'linkedin', 'github', 'website', 'portfolio'].includes(key)
    ) {
      extraFields.push({ label: key.replace(/_/g, ' '), value: val });
    }
  });

  return (
    <div className="border-b border-slate-200 pb-6 mb-6 text-center sm:text-left">
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-serif">
        {fullName}
      </h1>
      {title && (
        <p className="text-sm font-medium text-slate-600 mt-1 tracking-wide uppercase">
          {title}
        </p>
      )}

      <div className="mt-3.5 flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 text-xs text-slate-600">
        {email && (
          <div className="flex items-center gap-1.5 hover:text-slate-900">
            <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <a href={`mailto:${email}`} className="hover:underline">
              {email}
            </a>
          </div>
        )}
        {phone && (
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{phone}</span>
          </div>
        )}
        {location && (
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{location}</span>
          </div>
        )}
        {linkedin && (
          <div className="flex items-center gap-1.5 hover:text-slate-900">
            <Linkedin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <a
              href={linkedin.startsWith('http') ? linkedin : `https://${linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              LinkedIn
            </a>
          </div>
        )}
        {github && (
          <div className="flex items-center gap-1.5 hover:text-slate-900">
            <Github className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <a
              href={github.startsWith('http') ? github : `https://${github}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              GitHub
            </a>
          </div>
        )}
        {website && (
          <div className="flex items-center gap-1.5 hover:text-slate-900">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <a
              href={website.startsWith('http') ? website : `https://${website}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              Portfolio
            </a>
          </div>
        )}
        {extraFields.map((field, idx) => (
          <div key={idx} className="flex items-center gap-1.5 capitalize">
            <span className="font-medium text-slate-500">{field.label}:</span>
            <span>{field.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
