import { useEffect } from 'react';
import { Check, Copy, GitCompareArrows, History, Info, Layers, X } from 'lucide-react';
import type { SearchResult } from '../types.ts';
import {
  formatCapitalExact,
  formatCapitalShort,
  formatCompanyAge,
  formatDate,
  getCinSegments,
} from '../lib/format.ts';
import { StatusBadge } from './StatusBadge.tsx';

interface CompanyDetailDrawerProps {
  result: SearchResult | null;
  copiedCin: string | null;
  isSelectedForCompare: boolean;
  compareFull: boolean;
  onClose: () => void;
  onCopyCin: (cin: string) => void;
  onToggleCompare: (cin: string) => void;
  onSearchExactName: (name: string) => void;
}

export function CompanyDetailDrawer({
  result,
  copiedCin,
  isSelectedForCompare,
  compareFull,
  onClose,
  onCopyCin,
  onToggleCompare,
  onSearchExactName,
}: CompanyDetailDrawerProps) {
  useEffect(() => {
    if (!result) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [result, onClose]);

  if (!result) return null;

  const { company, sameNameCount, explanation, matchLabel } = result;
  const segments = getCinSegments(company.cin);
  const isCopied = copiedCin === company.cin;

  return (
    <div
      className="backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-company-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer">
        <div className="drawer-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
              <StatusBadge status={company.status} />
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
                {company.listingStatus} · {company.entityType}
              </span>
            </div>
            <h2 id="drawer-company-title" className="drawer-title">
              {company.name}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close company details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {sameNameCount > 1 && (
            <div className="detail-section">
              <div className="twin-callout">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Layers size={16} />
                  <span>
                    <strong>{sameNameCount} companies</strong> in this registry share this name.
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-link"
                  style={{ color: '#92400e', textDecoration: 'underline' }}
                  onClick={() => {
                    onSearchExactName(company.name);
                    onClose();
                  }}
                >
                  View all {sameNameCount}
                </button>
              </div>
            </div>
          )}

          {company.oldName && (
            <div className="detail-section">
              <p className="section-label">Former Registered Name</p>
              <div className="former-name-box">
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                  <History size={15} />
                  <span>{company.oldName}</span>
                </div>
                <div style={{ marginTop: 4, fontSize: 12, opacity: 0.85 }}>
                  Previously registered under this name before changing to the current corporate name.
                </div>
              </div>
            </div>
          )}

          <div className="detail-section">
            <p className="section-label">Corporate Identification Number (CIN)</p>
            <div className="cin-panel">
              <div className="cin-panel-top">
                <span className="cin-panel-code">{company.cin}</span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ height: 32, padding: '0 10px', fontSize: 12 }}
                  onClick={() => onCopyCin(company.cin)}
                >
                  {isCopied ? <Check size={14} /> : <Copy size={14} />}
                  {isCopied ? 'Copied' : 'Copy CIN'}
                </button>
              </div>
              {segments && (
                <div className="cin-segments">
                  {segments.map((seg) => (
                    <div key={seg.label} className="cin-seg">
                      <div className="cin-seg-val">{seg.value}</div>
                      <div className="cin-seg-lbl">{seg.label}</div>
                      <div className="cin-seg-meaning">{seg.meaning}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="detail-section">
            <p className="section-label">Master Data Summary</p>
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-item-label">Registered State</div>
                <div className="detail-item-value">{company.state}</div>
                <div className="detail-item-sub">RoC code: {company.rocStateCode}</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Incorporation Date</div>
                <div className="detail-item-value tabular">{formatDate(company.incorporated)}</div>
                <div className="detail-item-sub">{formatCompanyAge(company.incorporated)} old</div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Paid-up Capital</div>
                <div className="detail-item-value tabular">
                  {formatCapitalShort(company.paidUpCapitalInr)}
                </div>
                <div className="detail-item-sub tabular">
                  {formatCapitalExact(company.paidUpCapitalInr)}
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-item-label">Company Category</div>
                <div className="detail-item-value">{company.entityType}</div>
                <div className="detail-item-sub">
                  {company.listingStatus} ({company.entityCode})
                </div>
              </div>
            </div>
          </div>

          {matchLabel && (
            <div className="detail-section">
              <p className="section-label">Why This Record Matched</p>
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--brand-50)',
                  border: '1px solid var(--brand-100)',
                  color: '#1e3a8a',
                  fontSize: 13,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                }}
              >
                <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>{matchLabel}:</strong> {explanation}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className={`btn ${isSelectedForCompare ? 'btn-primary' : 'btn-secondary'}`}
            disabled={!isSelectedForCompare && compareFull}
            onClick={() => onToggleCompare(company.cin)}
            title={!isSelectedForCompare && compareFull ? 'Compare up to 3 companies at a time' : undefined}
          >
            <GitCompareArrows size={15} />
            {isSelectedForCompare
              ? 'Selected for compare'
              : compareFull
                ? 'Compare tray full (3)'
                : 'Add to compare'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
