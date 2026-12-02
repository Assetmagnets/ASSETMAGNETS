import type { ReactNode } from 'react';

interface SiteCalloutProps {
  title: string;
  description: string;
  children: ReactNode;
}

export default function SiteCallout({ title, description, children }: SiteCalloutProps) {
  return (
    <section data-reveal className="site-callout">
      <div className="site-wrap site-callout__layout">
        <div className="site-intro">
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="site-callout__actions">{children}</div>
      </div>
    </section>
  );
}
