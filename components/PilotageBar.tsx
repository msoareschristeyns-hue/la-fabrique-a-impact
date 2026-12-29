import type { ReactNode } from 'react';

export default function PilotageBar({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description: string; actions?: ReactNode }) {
  return <div className="pilotageShell">
    <div className="pilotageHeader">
      <div>
        {eyebrow && <span className="kicker">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="pilotageHeaderActions">{actions}</div>}
    </div>
  </div>;
}
