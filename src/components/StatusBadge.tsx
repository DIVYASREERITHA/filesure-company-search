import type { CompanyStatus } from '../types.ts';
import { getStatusSlug } from '../lib/format.ts';

interface StatusBadgeProps {
  status: CompanyStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const slug = getStatusSlug(status);
  return (
    <span className={`status-badge status-badge--${slug}`}>
      <span className="status-badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}
