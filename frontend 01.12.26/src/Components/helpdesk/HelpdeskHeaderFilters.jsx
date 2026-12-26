import { useNavigate } from 'react-router-dom';
import { STATUS_OPTIONS } from './helpdeskUtils';

export default function HelpdeskHeaderFilters({
  totalRecords,
  summaryCounts,
  canSeeAllTabs,
  activeTab,
  setActiveTab,
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  priorityFilter,
  setPriorityFilter,
  statusFilter,
  setStatusFilter,
  kpiStatusFilter,
  setKpiStatusFilter,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  setCurrentPage,
  handleExportExcel,
  isExporting,
}) {
  const navigate = useNavigate();

  const hasActiveFilters =
    Boolean(search.trim()) ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    statusFilter !== 'All' ||
    kpiStatusFilter !== 'All' ||
    Boolean(fromDate) ||
    Boolean(toDate);

  const handleClearFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
    setKpiStatusFilter('All');
    setFromDate('');
    setToDate('');
    setCurrentPage(1);
  };

  return (
    <div className="helpdesk-header-card mb-4 rounded-lg bg-white p-4 shadow-sm">
      <div className="helpdesk-summary">
        <div className="helpdesk-summary-header">
          <div className="helpdesk-title-row">
            <h1 className="text-xl font-bold text-gray-800">Helpdesk</h1>
            <span className="helpdesk-ticket-count rounded bg-blue-500 px-2 py-0.5 font-medium text-gray-100">
              {totalRecords} tickets
            </span>
          </div>

          {/* Right Action Buttons: Export Excel Report + Raise Ticket */}
          <div className="helpdesk-header-actions flex items-center gap-2">
            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportExcel}
              className="rounded-md border border-emerald-600 bg-emerald-50 px-3.5 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExporting ? 'Exporting...' : '📊 Report'}
            </button>

            <button
              type="button"
              onClick={() => navigate('/ithelpdesk/new')}
              className="rounded-md bg-blue-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              + Raise Ticket
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-md border border-red-700 bg-red-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-800 active:bg-red-900"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        <div className="helpdesk-summary-content">
          <div className="helpdesk-status-row">
            <div className="helpdesk-status-pills flex items-center gap-1.5">
              <span className="helpdesk-status-label font-semibold text-green-800">Ticket Status:</span>
              {[
                { label: 'Open', value: 'Open', count: summaryCounts.ticketStatus?.open ?? 0, active: 'bg-blue-600 text-white', idle: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
                { label: 'In Progress', value: 'In Progress', count: summaryCounts.ticketStatus?.inProgress ?? 0, active: 'bg-green-800 text-white', idle: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
                { label: 'Resolved', value: 'Resolved', count: summaryCounts.ticketStatus?.resolved ?? 0, active: 'bg-slate-500 text-white', idle: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
                { label: 'Closed', value: 'Closed', count: summaryCounts.ticketStatus?.closed ?? 0, active: 'bg-gray-700 text-white', idle: 'bg-gray-100 text-gray-700 hover:bg-gray-200' },
                { label: 'Concern', value: 'Concern', count: summaryCounts.ticketStatus?.concern ?? 0, active: 'bg-red-700 text-white', idle: 'bg-red-100 text-red-700 hover:bg-red-200' },
              ].map((pill) => (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter((prev) => (prev === pill.value ? 'All' : pill.value));
                    setCurrentPage(1);
                  }}
                  className={`helpdesk-status-pill rounded-full px-2.5 py-0.5 font-medium transition ${statusFilter === pill.value ? pill.active : pill.idle
                    }`}
                >
                  {pill.label}: {pill.count}
                </button>
              ))}
            </div>

            <div className="helpdesk-status-pills flex items-center gap-1.5">
              <span className="helpdesk-status-label font-semibold text-blue-800">KPI Status:</span>
              {[
                { label: 'Open', value: 'Open', count: summaryCounts.kpiStatus?.open ?? 0, active: 'bg-slate-600 text-white', idle: 'bg-slate-100 text-slate-700 hover:bg-slate-200' },
                { label: 'On Time', value: 'On-time', count: summaryCounts.kpiStatus?.onTime ?? 0, active: 'bg-emerald-600 text-white', idle: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' },
                { label: 'Delayed', value: 'Delayed', count: summaryCounts.kpiStatus?.delayed ?? 0, active: 'bg-red-600 text-white', idle: 'bg-red-50 text-red-700 hover:bg-red-100' },
              ].map((pill) => (
                <button
                  key={pill.value}
                  type="button"
                  onClick={() => {
                    setKpiStatusFilter((prev) => (prev === pill.value ? 'All' : pill.value));
                    setCurrentPage(1);
                  }}
                  className={`helpdesk-status-pill rounded-full px-2.5 py-0.5 font-medium transition ${kpiStatusFilter === pill.value ? pill.active : pill.idle
                    }`}
                >
                  {pill.label}: {pill.count}
                </button>
              ))}
            </div>

            <input
              type="search"
              aria-label="Search tickets"
              placeholder="Search tickets..."
              className="helpdesk-control helpdesk-search rounded-md border px-3 py-1.5 text-sm"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>
      {/* Toolbar: Queue Tabs + Filters + Actions */}
      <div className="helpdesk-toolbar mt-3">
        <div className="helpdesk-filters flex flex-wrap items-center gap-2">
          {/* 3 Queue Tabs: Employees see only 'My Tickets'; IT/Admin sees all 3 */}
          {canSeeAllTabs && (
            <div className="helpdesk-ticket-tabs flex rounded-md border bg-gray-100 p-0.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('my');
                  setCurrentPage(1);
                }}
                className={`rounded px-3 py-1.5 transition ${activeTab === 'my'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                My Ticket
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('all');
                  setCurrentPage(1);
                }}
                className={`rounded px-3 py-1.5 transition ${activeTab === 'all'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                Assigned
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('others');
                  setCurrentPage(1);
                }}
                className={`rounded px-3 py-1.5 transition ${activeTab === 'others'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                Others
              </button>
            </div>
          )}



          <select
            aria-label="Filter by category"
            className="helpdesk-control rounded-md border px-3 py-1.5 text-sm"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Categories</option>
            <option value="Hardware">Hardware</option>
            <option value="Software">Software</option>
            <option value="General">General</option>
          </select>

          <select
            aria-label="Filter by priority"
            className="helpdesk-control rounded-md border px-3 py-1.5 text-sm"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Filter by status"
            className="helpdesk-control rounded-md border px-3 py-1.5 text-sm"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by KPI status"
            className="helpdesk-control rounded-md border px-3 py-1.5 text-sm"
            value={kpiStatusFilter}
            onChange={(e) => {
              setKpiStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All KPI Statuses</option>
            <option value="Open">Open</option>
            <option value="On-time">On Time</option>
            <option value="Delayed">Delayed</option>
          </select>

          {/* Date Range Filters */}
          <input
            type="date"
            aria-label="From date"
            title="From Date"
            className="helpdesk-control rounded-md border px-2.5 py-1.5 text-sm"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setCurrentPage(1);
            }}
          />
          <input
            type="date"
            aria-label="To date"
            title="To Date"
            className="helpdesk-control rounded-md border px-2.5 py-1.5 text-sm"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <div>
          
        </div>


      </div>
    </div>
  );
}
