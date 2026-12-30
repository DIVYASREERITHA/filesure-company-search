import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Company } from '../types.ts';
import {
  formatCapitalExact,
  formatCapitalShort,
  formatCompanyAge,
  formatDate,
} from '../lib/format.ts';
import { StatusBadge } from './StatusBadge.tsx';

interface CompareModalProps {
  companies: Company[];
  onClose: () => void;
  onRemove: (cin: string) => void;
}

export function CompareModal({ companies, onClose, onRemove }: CompareModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (companies.length === 0) return null;

  const hasDiff = (getter: (c: Company) => string) => {
    const values = new Set(companies.map(getter));
    return values.size > 1;
  };

  const rows: Array<{
    label: string;
    diff: boolean;
    render: (c: Company) => React.ReactNode;
  }> = [
    {
      label: 'CIN',
      diff: hasDiff((c) => c.cin),
      render: (c) => <span className="mono">{c.cin}</span>,
    },
    {
      label: 'Status',
      diff: hasDiff((c) => c.status),
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      label: 'State',
      diff: hasDiff((c) => c.state),
      render: (c) => (
        <span>
          <strong>{c.state}</strong>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>RoC: {c.rocStateCode}</div>
        </span>
      ),
    },
    {
      label: 'Incorporated',
      diff: hasDiff((c) => c.incorporated),
      render: (c) => (
        <span className="tabular">
          {formatDate(c.incorporated)}
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {formatCompanyAge(c.incorporated)} old
          </div>
        </span>
      ),
    },
    {
      label: 'Paid-up Capital',
      diff: hasDiff((c) => String(c.paidUpCapitalInr)),
      render: (c) => (
        <span className="tabular">
          <strong>{formatCapitalShort(c.paidUpCapitalInr)}</strong>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {formatCapitalExact(c.paidUpCapitalInr)}
          </div>
        </span>
      ),
    },
    {
      label: 'Former Name',
      diff: hasDiff((c) => c.oldName ?? ''),
      render: (c) =>
        c.oldName ? (
          <span style={{ color: '#5b21b6', fontWeight: 500 }}>{c.oldName}</span>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>None recorded</span>
        ),
    },
    {
      label: 'Entity Type',
      diff: hasDiff((c) => c.entityType),
      render: (c) => (
        <span>
          {c.entityType}
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.listingStatus}</div>
        </span>
      ),
    },
    {
      label: 'NIC Code',
      diff: hasDiff((c) => c.nicCode),
      render: (c) => <span className="mono">{c.nicCode}</span>,
    },
  ];

  return (
    <div
      className="backdrop backdrop--center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <div>
            <h2 id="compare-modal-title" className="modal-title">
              Side-by-side comparison ({companies.length})
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
              Rows highlighted in amber differ between these companies.
            </p>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close comparison"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: 0 }}>
          <div className="compare-scroll">
            <table className="compare-table">
              <thead>
                <tr>
                  <th style={{ width: 160 }}>Field</th>
                  {companies.map((c) => (
                    <th key={c.cin}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                        <span>{c.name}</span>
                        <button
                          type="button"
                          className="copy-icon-btn"
                          onClick={() => onRemove(c.cin)}
                          aria-label={`Remove ${c.name} from comparison`}
                          title="Remove"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className={row.diff ? 'is-diff' : undefined}>
                    <td className="field-col">
                      {row.label}
                      {row.diff && <span className="diff-dot" title="Differs between companies" />}
                    </td>
                    {companies.map((c) => (
                      <td key={c.cin}>{row.render(c)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
