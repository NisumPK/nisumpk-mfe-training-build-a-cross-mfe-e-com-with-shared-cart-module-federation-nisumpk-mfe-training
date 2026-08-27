import React from 'react';
import { Cpu, Share2, Layers } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="shell-footer">
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Layers size={14} color="var(--primary)" />
            <span>Host Shell (Port 5000)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Cpu size={14} color="var(--accent-cyan)" />
            <span>Catalog MFE (Port 5001)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Share2 size={14} color="var(--secondary)" />
            <span>Cart MFE (Port 5002)</span>
          </div>
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Built with Module Federation, React 18, TypeScript, Redux Toolkit, and HTML5 Web APIs.
        </div>
      </div>
    </footer>
  );
};
export default Footer;
