export const IT_HEAD_ID = '6480'; // Veeramani Rajendran

export const priorityLabels = {
  1: 'High',
  2: 'Medium',
  3: 'Low',
};

export const priorityNameToId = {
  High: '1',
  Medium: '2',
  Low: '3',
};

export const categoryNameToId = {
  Hardware: '1',
  Software: '2',
  General: '3',
};

export const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed', 'Concern'];
export const KPI_OPTIONS = ['Open', 'On-time', 'Delayed'];

export function getPriorityLabel(priorityId) {
  if (priorityId && typeof priorityId === 'object') {
    return priorityId.priorityName || priorityId.name || 'Not set';
  }
  return priorityLabels[priorityId] || priorityId || 'Medium';
}

export function getPriorityBadge(priority) {
  const colors = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-amber-100 text-amber-700',
    Low: 'bg-green-100 text-green-700',
  };
  const label = getPriorityLabel(priority);

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[label] || 'bg-gray-100 text-gray-700'}`}>
      {label}
    </span>
  );
}

export function getStatusBadge(status) {
  const colors = {
    Open: 'bg-blue-100 text-blue-700',
    'In Progress': 'bg-amber-100 text-amber-700',
    Resolved: 'bg-green-100 text-green-700',
    Closed: 'bg-gray-100 text-gray-700',
    Concern: 'bg-red-100 text-red-700',
  };

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status || 'Unknown'}
    </span>
  );
}

export function getKPIBadge(kpiStatus) {
  const colors = {
    Open: 'bg-gray-100 text-gray-700',
    'On-time': 'bg-green-100 text-green-700',
    Delayed: 'bg-red-100 text-red-700',
  };

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[kpiStatus] || 'bg-gray-100 text-gray-700'}`}>
      {kpiStatus || 'Open'}
    </span>
  );
}

export function formatDate(date) {
  if (!date) return '—';
  const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsedDate.getTime()) ? '—' : parsedDate.toLocaleDateString();
}

export function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isPastSLADate(itClosingDate) {
  if (!itClosingDate) return false;
  return getTodayStr() > String(itClosingDate).slice(0, 10);
}

export function calculateKPIStatus(newStatus, itClosingDate) {
  const isCompleted = newStatus === 'Resolved' || newStatus === 'Closed';
  if (isCompleted) return 'On-time';
  if (isPastSLADate(itClosingDate)) return 'Delayed';
  return 'Open';
}

export const EXPORT_COLUMNS = [
  { key: 'sno', label: 'S.No', defaultSelected: true, getValue: (_, idx) => idx + 1 },
  { key: 'ticketNumber', label: 'Ticket Number', defaultSelected: true, getValue: (t) => t.ticketNumber || `TKT-${t.id}` },
  { key: 'category', label: 'Category', defaultSelected: true, getValue: (t) => t.category?.categoryName || '-' },
  { key: 'subCategory', label: 'Sub Category', defaultSelected: true, getValue: (t) => t.subCategory?.subCategoryName || '-' },
  { key: 'issueType', label: 'Issue Type', defaultSelected: true, getValue: (t) => t.issueType?.issueTypeName || t.generalRequirement || '-' },
  { key: 'remark', label: 'Description / Remark', defaultSelected: true, getValue: (t) => t.remark || t.otherIssueDescription || t.generalRequirement || '-' },
  { key: 'priority', label: 'Priority', defaultSelected: true, getValue: (t) => priorityLabels[t.ITPriorityId] || t.ITPriorityId || '-' },
  { key: 'location', label: 'Location', defaultSelected: true, getValue: (t) => t.location?.locationName || t.locationId || '-' },
  { key: 'raisedBy', label: 'Raised By', defaultSelected: true, getValue: (t) => t.raisedByEmployee?.employeeName || '-' },
  { key: 'assignedTo', label: 'Assigned Engineer', defaultSelected: true, getValue: (t) => t.itResource?.employeeName || '-' },
  { key: 'closingDate', label: 'Closing Date', defaultSelected: true, getValue: (t) => (t.ITClosingDate ? formatDate(t.ITClosingDate) : '-') },
  { key: 'status', label: 'Status', defaultSelected: true, getValue: (t) => t.status || '-' },
  { key: 'kpiStatus', label: 'KPI Status', defaultSelected: true, getValue: (t) => t.KPIStatus || '-' },
  { key: 'createdDate', label: 'Created Date', defaultSelected: true, getValue: (t) => (t.createdAt ? formatDate(t.createdAt) : '-') },
];
