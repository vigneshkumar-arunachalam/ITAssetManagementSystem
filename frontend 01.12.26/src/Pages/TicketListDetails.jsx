import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';
import * as XLSX from 'xlsx';
import './TicketListDetails.css';

const IT_HEAD_ID = '6480'; // Veeramani Rajendran

const priorityLabels = {
  1: 'High',
  2: 'Medium',
  3: 'Low',
};

const priorityNameToId = {
  High: '1',
  Medium: '2',
  Low: '3',
};

const categoryNameToId = {
  Hardware: '1',
  Software: '2',
  General: '3',
};

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed', 'Concern',];
const KPI_OPTIONS = ['Open', 'On-time', 'Delayed'];

function getPriorityLabel(priorityId) {
  if (priorityId && typeof priorityId === 'object') {
    return priorityId.priorityName || priorityId.name || 'Not set';
  }
  return priorityLabels[priorityId] || priorityId || 'Medium';
}


function getPriorityBadge(priority) {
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

function getStatusBadge(status) {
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

function getKPIBadge(kpiStatus) {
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

function formatDate(date) {
  if (!date) return '—';
  const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsedDate.getTime()) ? '—' : parsedDate.toLocaleDateString();
}

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isPastSLADate(itClosingDate) {
  if (!itClosingDate) return false;
  return getTodayStr() > String(itClosingDate).slice(0, 10);
}

// 3-Status KPI Calculation (Open, On-time, Delayed)
function calculateKPIStatus(newStatus, itClosingDate) {
  const isCompleted = newStatus === 'Resolved' || newStatus === 'Closed';
  if (isCompleted) return 'On-time'; // Completed tickets always mark On-time
  if (isPastSLADate(itClosingDate)) return 'Delayed'; // Unfinished past SLA marks Delayed
  return 'Open';
}

export default function TicketListDetails() {
  const loggedInId = String(localStorage.getItem('employeeID') || '');
  const isITHead = loggedInId === IT_HEAD_ID;

  const [isITDept, setIsITDept] = useState(isITHead);
  const [activeTab, setActiveTab] = useState(isITHead ? 'all' : 'my'); // 'my' | 'all'

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [kpiStatusFilter, setKpiStatusFilter] = useState('All');
  //DATE FILTER
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  //EXCEL EXPORT
  const [isExporting, setIsExporting] = useState(false);



  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [summaryCounts, setSummaryCounts] = useState(

    {
      ticketStatus: { open: 0, inProgress: 0, resolved: 0, closed: 0, concern: 0 },
      kpiStatus: { open: 0, onTime: 0, delayed: 0 },
    }
  );

  const [ticketList, setTicketList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const navigate = useNavigate();
  // EXCEL
  const PRIORITY_LABEL_MAP = { 1: 'High', 2: 'Medium', 3: 'Low' };

  const EXPORT_COLUMNS = [
    { key: 'sno', label: 'S.No', defaultSelected: true, getValue: (_, idx) => idx + 1 },
    { key: 'ticketNumber', label: 'Ticket Number', defaultSelected: true, getValue: (t) => t.ticketNumber || `TKT-${t.id}` },
    { key: 'category', label: 'Category', defaultSelected: true, getValue: (t) => t.category?.categoryName || '-' },
    { key: 'subCategory', label: 'Sub Category', defaultSelected: true, getValue: (t) => t.subCategory?.subCategoryName || '-' },
    { key: 'issueType', label: 'Issue Type', defaultSelected: true, getValue: (t) => t.issueType?.issueTypeName || t.generalRequirement || '-' },
    { key: 'remark', label: 'Description / Remark', defaultSelected: true, getValue: (t) => t.remark || t.otherIssueDescription || t.generalRequirement || '-' },
    { key: 'priority', label: 'Priority', defaultSelected: true, getValue: (t) => PRIORITY_LABEL_MAP[t.ITPriorityId] || t.ITPriorityId || '-' },
    { key: 'location', label: 'Location', defaultSelected: true, getValue: (t) => t.location?.locationName || t.locationId || '-' },
    { key: 'raisedBy', label: 'Raised By', defaultSelected: true, getValue: (t) => t.raisedByEmployee?.employeeName || '-' },
    { key: 'assignedTo', label: 'Assigned Engineer', defaultSelected: true, getValue: (t) => t.itResource?.employeeName || '-' },
    { key: 'closingDate', label: 'Closing Date', defaultSelected: true, getValue: (t) => (t.ITClosingDate ? formatDate(t.ITClosingDate) : '-') },
    { key: 'status', label: 'Status', defaultSelected: true, getValue: (t) => t.status || '-' },
    { key: 'kpiStatus', label: 'KPI Status', defaultSelected: true, getValue: (t) => t.KPIStatus || '-' },
    { key: 'createdDate', label: 'Created Date', defaultSelected: true, getValue: (t) => (t.createdAt ? formatDate(t.createdAt) : '-') },
  ];

  // Modal 1: IT Resource Status Change
  const [statusModalTicket, setStatusModalTicket] = useState(null);
  const [statusForm, setStatusForm] = useState({
    status: 'Open',
    ITResourceDescription: '',
    KPIStatus: 'Open',
  });

  // Modal 2: IT Head Approval
  const [approveModalTicket, setApproveModalTicket] = useState(null);
  const [approveForm, setApproveForm] = useState({
    ITHeadDescription: '',
    KPIStatus: 'On-time',
  });

  // Modal 3: Delete with Remark
  const [deleteModalTicket, setDeleteModalTicket] = useState(null);
  const [deleteRemark, setDeleteRemark] = useState('');

  // Modal 4: User Ticket Closure / Raise Concern
  const [userCloseModalTicket, setUserCloseModalTicket] = useState(null);
  const [userCloseForm, setUserCloseForm] = useState({
    actionType: 'Closed', // 'Closed' | 'Raise Concern'
    comment: '',
  });
  // Modal 5: View-Only Ticket Details
  const [viewModalTicket, setViewModalTicket] = useState(null);


  // Detect if logged-in employee belongs to IT Department (departmentId = 97)
  useEffect(() => {
    if (!loggedInId || isITHead) return;
    axios
      .get(API_URLS.getITResourceAll)
      .then((res) => {
        const itStaff = res.data?.data || [];
        const foundInIT = itStaff.some((emp) => String(emp.id) === loggedInId);
        if (foundInIT) {
          setIsITDept(true);
        }
      })
      .catch((err) => console.error('Error checking IT department:', err));
  }, [loggedInId, isITHead]);

  // Fetch Tickets with Role Filter + Pagination
  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');

      try {
        const canViewAll = (isITHead || isITDept) && activeTab === 'all';

        const response = await axios.get(API_URLS.getpostSLAMasters, {
          params: {
            page: currentPage,
            limit,
            // isExport: 'true',
            search: search.trim() || undefined,

            ticketTypeID: categoryFilter !== 'All' ? categoryNameToId[categoryFilter] : undefined,
            priority: priorityFilter !== 'All' ? priorityNameToId[priorityFilter] : undefined,
            status: statusFilter !== 'All' ? statusFilter : undefined,
            kpiStatus: kpiStatusFilter !== 'All' ? kpiStatusFilter : undefined,

            employeeId: loggedInId || undefined,
            viewAll: canViewAll ? 'true' : 'false',
            fromDate: fromDate || undefined,
            toDate: toDate || undefined,

          },
        });

        const data = response.data?.data ?? response.data;
        if (!Array.isArray(data)) {
          throw new Error('The ticket API returned an invalid response.');
        }

        if (active) {
          setTicketList(data);
          setTotalPages(response.data?.pagination?.totalPages || 1);
          setTotalRecords(response.data?.pagination?.totalRecords ?? data.length);
          setSummaryCounts(
            response.data?.summary || {
              ticketStatus: { open: 0, inProgress: 0, resolved: 0, closed: 0, concern: 0 },
              kpiStatus: { open: 0, onTime: 0, delayed: 0 },
            }
          );


        }
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || requestError.message || 'Unable to load tickets.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [currentPage, limit, search, categoryFilter, priorityFilter, fromDate, toDate, statusFilter, kpiStatusFilter, refreshTrigger, activeTab, isITDept, isITHead, loggedInId]);

  // Modal 1 Handlers
  const openStatusModal = (ticket) => {
    const initialKPI = calculateKPIStatus(ticket.status, ticket.ITClosingDate);
    setStatusModalTicket(ticket);
    setStatusForm({
      status: ticket.status || 'Open',
      ITResourceDescription: ticket.ITResourceDescription || '',
      KPIStatus: ticket.KPIStatus && ticket.KPIStatus !== 'Open' ? ticket.KPIStatus : initialKPI,
    });
  };

  const handleStatusDropdownChange = (newStatus) => {
    const autoKPI = calculateKPIStatus(newStatus, statusModalTicket?.ITClosingDate);
    setStatusForm((prev) => ({
      ...prev,
      status: newStatus,
      KPIStatus: autoKPI,
    }));
  };

  const handleSaveStatusUpdate = async (e) => {
    e.preventDefault();
    if (!statusModalTicket) return;

    try {
      await axios.put(`${API_URLS.getpostSLAMasters}/${statusModalTicket.id}`, {
        status: statusForm.status,
        ITResourceDescription: statusForm.ITResourceDescription,
        KPIStatus: statusForm.KPIStatus,
        actionBy: loggedInId || null,
        actionRole: isITHead ? 'IT Head' : 'IT Resource',
      });
      setStatusModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to update ticket status.');
    }
  };

  // Modal 2 Handlers (IT Head Approval)
  const openApproveModal = (ticket) => {
    setApproveModalTicket(ticket);
    setApproveForm({
      ITHeadDescription: ticket.ITHeadDescription || '',
      KPIStatus: ticket.KPIStatus || 'On-time',
    });
  };

  const handleSaveITHeadApproval = async (e) => {
    e.preventDefault();
    if (!approveModalTicket) return;

    try {
      await axios.put(`${API_URLS.getpostSLAMasters}/${approveModalTicket.id}`, {
        ITHeadDescription: approveForm.ITHeadDescription,
        KPIStatus: approveForm.KPIStatus,
        actionBy: loggedInId || null,
        actionRole: 'IT Head',
      });
      setApproveModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to save IT Head approval.');
    }
  };

  // Modal 3 Handlers (Delete with Remark)
  const openDeleteModal = (ticket) => {
    setDeleteModalTicket(ticket);
    setDeleteRemark('');
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    if (!deleteModalTicket || !deleteRemark.trim()) return;

    try {
      const response = await axios.delete(`${API_URLS.getpostSLAMasters}/${deleteModalTicket.id}`, {
        data: { deleteRemark: deleteRemark.trim() },
      });
      if (response.data?.success === false) {
        throw new Error(response.data.message || 'The ticket could not be deleted.');
      }
      setDeleteModalTicket(null);
      setDeleteRemark('');
      setRefreshTrigger((prev) => prev + 1);
    } catch (requestError) {
      window.alert(requestError.response?.data?.message || requestError.message || 'Failed to delete ticket.');
    }
  };

  // Modal 4 Handlers (User Closure / Raise Concern)
  const openUserCloseModal = (ticket) => {
    setUserCloseModalTicket(ticket);
    setUserCloseForm({
      actionType: 'Closed',
      comment: '',
    });
  };

  const handleSaveUserClosure = async (e) => {
    e.preventDefault();
    if (!userCloseModalTicket || !userCloseForm.comment.trim()) return;

    try {
      const isClosing = userCloseForm.actionType === 'Closed';
      const payload = isClosing
        ? {
          status: 'Closed',
          userDescription: userCloseForm.comment.trim(),
          KPIStatus: 'On-time',
          actionBy: loggedInId || null,
          actionRole: 'User',
        }
        : {
          status: 'Concern',
          raiseConcern: userCloseForm.comment.trim(),
          KPIStatus: calculateKPIStatus('Concern', userCloseModalTicket.ITClosingDate),
          actionBy: loggedInId || null,
          actionRole: 'User',
        };

      await axios.put(`${API_URLS.getpostSLAMasters}/${userCloseModalTicket.id}`, payload);
      setUserCloseModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to submit response.');
    }
  };


  const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endRecord = Math.min(currentPage * limit, totalRecords);

  const handleExportExcel = async () => {
    if (isExporting) return;



    const activeColumns = EXPORT_COLUMNS.filter((col) => col.defaultSelected !== false);

    if (activeColumns.length === 0) {
      alert('Please select at least one column to export.');
      return;
    }

    setIsExporting(true);

    try {
      const canViewAll = (isITHead || isITDept) && activeTab === 'all';

      const response = await axios.get(API_URLS.getpostSLAMasters, {
        params: {
          page: 1,
          limit: 10000,
          search: search.trim() || undefined,
          ticketTypeID: categoryFilter !== 'All' ? categoryNameToId[categoryFilter] : undefined,
          priority: priorityFilter !== 'All' ? priorityNameToId[priorityFilter] : undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
          kpiStatus: kpiStatusFilter !== 'All' ? kpiStatusFilter : undefined,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          employeeId: loggedInId || undefined,
          viewAll: canViewAll ? 'true' : 'false',
        },
      });

      const allTickets = response.data?.data ?? response.data;
      if (!Array.isArray(allTickets) || allTickets.length === 0) {
        alert('No tickets found for the selected filters.');
        return;
      }

      // Sheet 1: Dynamic Ticket Rows based on selected columns
      const ticketRows = allTickets.map((ticket, idx) => {
        const rowObj = {};
        activeColumns.forEach((col) => {
          rowObj[col.label] = col.getValue(ticket, idx, formatDate);
        });
        return rowObj;
      });

      // Sheet 2: Summary Breakdown
      const countBy = (keyFn) => {
        const map = {};
        allTickets.forEach((t) => {
          const key = keyFn(t) || 'Unspecified';
          map[key] = (map[key] || 0) + 1;
        });
        return Object.entries(map).map(([Metric, Count]) => ({ Metric, Count }));
      };

      const summaryRows = [
        { Group: 'OVERALL', Metric: 'Total Exported Tickets', Count: allTickets.length },
        { Group: '', Metric: '', Count: '' },
        ...countBy((t) => t.status).map((r) => ({ Group: 'By Ticket Status', ...r })),
        { Group: '', Metric: '', Count: '' },
        ...countBy((t) => t.KPIStatus).map((r) => ({ Group: 'By KPI Status', ...r })),
        { Group: '', Metric: '', Count: '' },
        ...countBy((t) => t.category?.categoryName).map((r) => ({ Group: 'By Category', ...r })),
      ];

      const workbook = XLSX.utils.book_new();
      const ticketSheet = XLSX.utils.json_to_sheet(ticketRows);

      // Auto-fit column widths dynamically
      ticketSheet['!cols'] = activeColumns.map((col) => {
        const maxCellLen = ticketRows.reduce((max, row) => {
          const len = String(row[col.label] ?? '').length;
          return len > max ? len : max;
        }, col.label.length);
        return { wch: Math.min(Math.max(maxCellLen + 3, 10), 45) };
      });

      const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
      summarySheet['!cols'] = [{ wch: 20 }, { wch: 26 }, { wch: 12 }];

      XLSX.utils.book_append_sheet(workbook, ticketSheet, 'Tickets');
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      const dateTag =
        fromDate || toDate
          ? `_${fromDate || 'start'}_to_${toDate || 'end'}`
          : `_${new Date().toISOString().slice(0, 10)}`;

      XLSX.writeFile(workbook, `Helpdesk_Tickets${dateTag}.xlsx`);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Failed to export tickets. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    statusFilter !== 'All' ||
    kpiStatusFilter !== 'All' ||
    fromDate !== '' ||
    toDate !== '';

  const handleResetFilters = () => {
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
    <div className="min-h-screen bg-gray-50 p-6">

      <div className="helpdesk-header-card mb-4 rounded-lg bg-white p-4 shadow-sm">
        <div className="helpdesk-summary">
          <div className="helpdesk-title-row">
            <h1 className="text-xl font-bold text-gray-800">Helpdesk</h1>
            <span className="helpdesk-ticket-count rounded bg-blue-500 px-2 py-0.5 text 
            font-medium text-gray-100">
              {totalRecords} tickets
            </span>
          </div>

          {/* Row 1: Ticket Status Pills */}
          <div className="helpdesk-status-pills mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="helpdesk-status-label font-semibold text-green-800">Ticket Status:</span>
            {[
              { label: 'Open', value: 'Open', count: summaryCounts.ticketStatus?.open ?? 0, active: 'bg-blue-600 text-white', idle: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
              { label: 'In Progress', value: 'In Progress', count: summaryCounts.ticketStatus?.inProgress ?? 0, active: 'bg-green-800 text-white', idle: 'bg-amber-50 text-amber-700 hover:bg-amber-100' },
              { label: 'Resolved', value: 'Resolved', count: summaryCounts.ticketStatus?.resolved ?? 0, active: 'bg-slate-500 text-white', idle: 'bg-purple-50 text-purple-700 hover:bg-purple-100' },
              { label: 'Closed', value: 'Closed', count: summaryCounts.ticketStatus?.closed ?? 0, active: 'bg-gray-700 text-white', idle: 'bg-gray-100 text-gray-700 hover:bg-gray-200' },
              { label: 'Concern', value: 'Concern', count: summaryCounts.ticketStatus?.concern ?? 0, active: 'bg-red-700 text-white', idle: 'bg-red-100 text-red-700 hover:bg-red-200' },
           //   { label: 'Concern', value: 'Concern', count: summaryCounts.ticketStatus?.concern ?? 0, active: 'bg-rose-600 text-white', idle: 'bg-rose-50 text-rose-700 hover:bg-rose-100' },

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

          {/* Row 2: KPI Status Pills */}
          <div className="helpdesk-status-pills mt-1 flex flex-wrap items-center gap-1.5">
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
        </div>



        <div className="helpdesk-toolbar">
          <div className="helpdesk-filters">
            {/* My Tickets / All Tickets Tabs (Shown for IT Head & IT Department Staff) */}
            {(isITHead || isITDept) && (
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
                  My Tickets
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
                  All Tickets
                </button>
              </div>
            )}

            <input
              type="search"
              aria-label="Search tickets"
              placeholder="Search tickets..."
              className="helpdesk-control helpdesk-search rounded-md border px-3 py-1.5 text-sm"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
            />

            <select
              aria-label="Filter by category"
              className="helpdesk-control rounded-md border px-3 py-1.5 text-sm"
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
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
              onChange={(event) => {
                setPriorityFilter(event.target.value);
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
              onChange={(event) => {
                setStatusFilter(event.target.value);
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
              onChange={(event) => {
                setKpiStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="All">All KPI Statuses</option>
              <option value="Open">Open</option>
              <option value="On-time">On Time</option>
              <option value="Delayed">Delayed</option>

            </select>
          </div>

          <div className="helpdesk-toolbar-footer">
            <div className="helpdesk-date-range flex items-center gap-1.5">
              <input
                type="date"
                aria-label="From date"
                title="From Date"
                className="helpdesk-control rounded-md border px-2.5 py-1.5 text-sm text-gray-700"
                value={fromDate}
                max={toDate || undefined}
                onChange={(event) => {
                  setFromDate(event.target.value);
                  setCurrentPage(1);
                }}
              />
              <span className="text-xs text-gray-400">to</span>
              <input
                type="date"
                aria-label="To date"
                title="To Date"
                className="helpdesk-control rounded-md border px-2.5 py-1.5 text-sm text-gray-700"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) => {
                  setToDate(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>


            <div className="helpdesk-actions">
              <button
                type="button" style={{ cursor: 'pointer' }} title='DOWNLOAD'
                onClick={handleExportExcel}
                className="helpdesk-action-button helpdesk-download-button flex items-center gap-1.5"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3" />
                </svg>
                REPORT
              </button>
              {hasActiveFilters && (
                <button
                  type="button" style={{ cursor: 'pointer', backgroundColor: 'red' }} title='CLEAR FILTER'
                  onClick={handleResetFilters}
                  className="helpdesk-action-button helpdesk-add-ticket"
                >
                  X CLEAR FILTER
                </button>
              )}


              <button
                type="button" title='ADD TICKET' style={{ cursor: 'pointer' }}
                onClick={() => navigate('/ithelpdesk/new')}
                className="helpdesk-action-button helpdesk-add-ticket"
              >
                + ADD TICKET
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-600">
              <th className="px-4 py-3">S.No</th>
              <th className="px-4 py-3">TicketID</th>
              {/* <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Sub Category</th> */}
              <th className="px-4 py-3">Issue Type</th>
              {/* <th className="px-4 py-3">Location</th> */}
              <th className="px-4 py-3">Remark / Requirement</th>
              <th className="px-4 py-3">IT Priority</th>
              <th className="px-4 py-3">Ticket Created Date</th>

              <th className="px-4 py-3">IT Closing</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">KPI Status</th>
              {/* <th className="px-4 py-3">IT Resource</th>
              <th className="px-4 py-3">Raised By</th> */}
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm text-gray-700">
            {loading ? (
              <tr><td colSpan="14" className="py-8 text-center text-gray-500">Loading tickets...</td></tr>
            ) : !error && ticketList.length === 0 ? (
              <tr><td colSpan="14" className="py-8 text-center text-gray-400">No tickets found.</td></tr>
            ) : (
              ticketList.map((ticket, index) => {
                const isCreator = String(ticket.raisedBy) === loggedInId;
                console.log("isCreator", isCreator);
                const isAssignedEngineer = String(ticket.ITResourceId) === loggedInId;
                console.log("isAssignedEngineer", isAssignedEngineer);
                const hasConcern = Boolean(ticket.raiseConcern);
                console.log("hasConcern", hasConcern)
                const needsITHeadApproval =
                  isPastSLADate(ticket.ITClosingDate) ||
                  ticket.KPIStatus === 'Delayed' ||
                  ticket.status === 'Concern' ||
                  hasConcern;

                console.log("needsITHeadApproval", needsITHeadApproval)

                // Role Permissions
                const canEditOrDelete = (isCreator && ticket.status === 'Open') || isITHead;
                console.log("canEditOrDelete", canEditOrDelete)
                const canUpdateStatus = isAssignedEngineer || isITHead;
                console.log("canUpdateStatus", canUpdateStatus)
                const canITHeadApprove = isITHead && needsITHeadApproval;
                console.log("canITHeadApprove", canITHeadApprove)
                const canUserClose = isCreator && ticket.status === 'Resolved';
                console.log("canUserClose", canUserClose)
                return (
                  <tr key={ticket.id} className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => setViewModalTicket(ticket)}>
                    <td className="px-4 py-3 font-medium">{(currentPage - 1) * limit + index + 1}</td>
                    <td className="px-4 py-3 font-medium">
                      {ticket.ticketNumber || `TKT-${ticket.id}`}
                      {hasConcern && (
                        <span
                          title={`User Concern: ${ticket.raiseConcern}`}
                          className="ml-1.5 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-700"
                        >
                          Concern
                        </span>
                      )}
                    </td>
                    {/* <td className="px-4 py-3">{ticket.category?.categoryName || '-'}</td>
                    <td className="px-4 py-3">{ticket.subCategory?.subCategoryName || '-'}</td> */}
                    <td className="px-4 py-3">{ticket.issueType?.issueTypeName || ticket.generalRequirement || '-'}</td>
                    {/* <td className="px-4 py-3">{ticket.location?.locationName || ticket.locationId || '-'}</td> */}
                    <td className="px-4 py-3">{ticket.remark || ticket.otherIssueDescription || ticket.generalRequirement || '-'}</td>
                    <td className="px-4 py-3">{getPriorityBadge(ticket.ITPriorityId)}</td>
                    <td className="px-4 py-3">{formatDate(ticket.createdAt)}</td>

                    <td className="px-4 py-3">{formatDate(ticket.ITClosingDate)}</td>
                    <td className="px-4 py-3">{getStatusBadge(ticket.status)}</td>
                    <td className="px-4 py-3">{getKPIBadge(ticket.KPIStatus)}</td>
                    {/* <td className="px-4 py-3">{ticket.itResource?.employeeName || '-'}</td>
                    <td className="px-4 py-3">{ticket.raisedByEmployee?.employeeName || '-'}</td> */}
                    <td className="flex items-center gap-2 px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      {/* View-Only Ticket Details Modal */}
                      <button
                        type="button"
                        title="View full ticket details"
                        aria-label={`View ticket ${ticket.ticketNumber || ticket.id}`}
                        onClick={() => setViewModalTicket(ticket)}
                        className="rounded p-1 hover:bg-gray-100"
                      >
                        👁️
                      </button>

                      {canEditOrDelete && (
                        <button
                          type="button"
                          title="Edit ticket"
                          onClick={() => navigate(`/ithelpdesk/edit/${ticket.id}`)}
                          className="rounded p-1 hover:bg-gray-100"
                        >
                          ✏️
                        </button>
                      )}

                      {canUpdateStatus && (
                        <button
                          type="button"
                          title="Update ticket status"
                          onClick={() => openStatusModal(ticket)}
                          className="rounded p-1 hover:bg-blue-50"
                        >
                          🔄
                        </button>
                      )}

                      {isITHead && (
                        <button
                          type="button"
                          title={
                            canITHeadApprove
                              ? 'IT Head Approval / Concern Review'
                              : 'No SLA delay or user concern pending'
                          }
                          disabled={!canITHeadApprove}
                          onClick={() => openApproveModal(ticket)}
                          className={`rounded p-1 ${canITHeadApprove
                            ? 'bg-amber-100 ring-1 ring-amber-400'
                            : 'cursor-not-allowed opacity-35'
                            }`}
                        >
                          ✅
                        </button>
                      )}

                      {canUserClose && (
                        <button
                          type="button"
                          title="Close Ticket or Raise Concern"
                          onClick={() => openUserCloseModal(ticket)}
                          className="rounded bg-green-50 p-1 ring-1 ring-green-400 hover:bg-green-100"
                        >
                          👤
                        </button>
                      )}

                      {canEditOrDelete && (
                        <button
                          type="button"
                          title="Delete ticket"
                          onClick={() => openDeleteModal(ticket)}
                          className="rounded p-1 hover:bg-red-50"
                        >
                          🗑️
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
        <div>
          Showing <span className="font-medium text-gray-800">{startRecord}</span> to{' '}
          <span className="font-medium text-gray-800">{endRecord}</span> of{' '}
          <span className="font-medium text-gray-800">{totalRecords}</span> tickets
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Rows per page"
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="rounded-md border bg-white px-2 py-1 text-sm"
          >
            <option value={5}>5 / page</option>
            <option value={10}>10 / page</option>
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
          </select>

          <button
            type="button"
            disabled={currentPage === 1 || loading}
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            className="rounded-md border bg-white px-3 py-1 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setCurrentPage(pageNum)}
              className={`rounded-md border px-3 py-1 ${currentPage === pageNum
                ? 'border-blue-600 bg-blue-600 font-medium text-white'
                : 'bg-white hover:bg-gray-100'
                }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={currentPage >= totalPages || loading}
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            className="rounded-md border bg-white px-3 py-1 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {/* ================= MODAL 1: TICKET STATUS CHANGE ================= */}
      {statusModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveStatusUpdate}
            className="w-full max-w-md overflow-hidden rounded-lg bg-white p-6 shadow-xl"
          >
            <h2 className="mb-1 text-lg font-bold text-gray-800">Update Ticket Status</h2>
            <p className="mb-4 text-xs text-gray-500">
              Ticket:{' '}
              <span className="font-semibold text-gray-700">
                {statusModalTicket.ticketNumber || `TKT-${statusModalTicket.id}`}
              </span>{' '}
              | SLA Target:{' '}
              <span className="font-semibold text-gray-700">
                {formatDate(statusModalTicket.ITClosingDate)}
              </span>
            </p>

            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-gray-700">Status</label>
              <select
                value={statusForm.status}
                onChange={(e) => handleStatusDropdownChange(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm"
                required
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                KPI Status (Auto-Calculated by SLA Rule)
              </label>
              <select
                value={statusForm.KPIStatus}
                disabled
                className="w-full cursor-not-allowed rounded-md border bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600"
              >
                {KPI_OPTIONS.map((kpi) => (
                  <option key={kpi} value={kpi}>
                    {kpi}
                  </option>
                ))}
              </select>
              {isPastSLADate(statusModalTicket.ITClosingDate) && (
                <p className="mt-1 text-xs text-amber-600">
                  Note: Past SLA target date — routed for IT Head Approval.
                </p>
              )}
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                IT Resource Description / Remarks
              </label>
              <textarea
                rows="3"
                value={statusForm.ITResourceDescription}
                onChange={(e) =>
                  setStatusForm((prev) => ({
                    ...prev,
                    ITResourceDescription: e.target.value,
                  }))
                }
                placeholder="Enter resolution notes or reason for delay..."
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStatusModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Update
              </button>
            </div>
          </form>
        </div>
      )}
      {/* ================= MODAL 2: IT HEAD APPROVAL / CONCERN REVIEW ================= */}
      {approveModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveITHeadApproval}
            className="w-full max-w-md overflow-hidden rounded-lg bg-white p-6 shadow-xl"
          >
            <h2 className="mb-1 text-lg font-bold text-gray-800">IT Head Review & Approval</h2>
            <p className="mb-3 text-xs text-gray-500">
              Ticket:{' '}
              <span className="font-semibold text-gray-700">
                {approveModalTicket.ticketNumber || `TKT-${approveModalTicket.id}`}
              </span>{' '}
              | SLA Target:{' '}
              <span className="font-semibold text-gray-700">
                {formatDate(approveModalTicket.ITClosingDate)}
              </span>
            </p>

            {/* Show User Concern Alert if present */}
            {approveModalTicket.raiseConcern && (
              <div className="mb-3 max-h-24 overflow-y-auto break-all whitespace-pre-wrap rounded-md border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                <span className="block font-semibold">User Raised Concern:</span>
                {approveModalTicket.raiseConcern}
              </div>
            )}

            {/* Show IT Resource Notes */}
            <div className="mb-3 max-h-24 overflow-y-auto break-all whitespace-pre-wrap rounded-md border border-gray-200 bg-gray-50 p-2.5 text-xs text-gray-700">
              <span className="block font-semibold text-gray-800">IT Resource Notes:</span>
              {approveModalTicket.ITResourceDescription || 'No remarks entered by IT Resource.'}
            </div>

            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Approved KPI Status
              </label>
              <select
                value={approveForm.KPIStatus}
                onChange={(e) =>
                  setApproveForm((prev) => ({ ...prev, KPIStatus: e.target.value }))
                }
                className="w-full rounded-md border px-3 py-2 text-sm"
              >
                {KPI_OPTIONS.map((kpi) => (
                  <option key={kpi} value={kpi}>
                    {kpi}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                IT Head Description / Approval Remarks <span className="text-red-500">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={approveForm.ITHeadDescription}
                onChange={(e) =>
                  setApproveForm((prev) => ({
                    ...prev,
                    ITHeadDescription: e.target.value,
                  }))
                }
                placeholder="Enter IT Head approval or resolution comments..."
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setApproveModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-green-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-green-700"
              >
                Approve & Save
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL 3: DELETE WITH REMARK ================= */}
      {deleteModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleConfirmDelete}
            className="w-full max-w-md overflow-hidden rounded-lg bg-white p-6 shadow-xl"
          >
            <h2 className="mb-1 text-lg font-bold text-red-600">Delete Ticket</h2>
            <p className="mb-4 text-xs text-gray-600">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-gray-800">
                {deleteModalTicket.ticketNumber || `TKT-${deleteModalTicket.id}`}
              </span>
              ? Please provide a reason below.
            </p>

            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Deletion Remark <span className="text-red-500">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={deleteRemark}
                onChange={(e) => setDeleteRemark(e.target.value)}
                placeholder="Enter reason for deleting this ticket..."
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-red-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL 4: USER CLOSURE / RAISE CONCERN ================= */}
      {userCloseModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveUserClosure}
            className="w-full max-w-lg overflow-hidden rounded-lg bg-white p-6 shadow-xl"
          >
            <h2 className="mb-1 text-lg font-bold text-gray-800">User Ticket Closure</h2>
            <p className="mb-3 text-xs text-gray-500">
              Review the ticket details below and confirm if the issue is resolved.
            </p>

            {/* Read-Only Ticket Details Summary */}
            <div className="mb-4 grid grid-cols-2 gap-2 rounded-md border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
              <div>
                <span className="font-semibold text-gray-800">Ticket ID: </span>
                {userCloseModalTicket.ticketNumber || `TKT-${userCloseModalTicket.id}`}
              </div>
              <div>
                <span className="font-semibold text-gray-800">Category: </span>
                {userCloseModalTicket.category?.categoryName || '-'}
              </div>
              <div>
                <span className="font-semibold text-gray-800">Sub Category: </span>
                {userCloseModalTicket.subCategory?.subCategoryName || '-'}
              </div>
              <div>
                <span className="font-semibold text-gray-800">Issue Type: </span>
                {userCloseModalTicket.issueType?.issueTypeName ||
                  userCloseModalTicket.generalRequirement ||
                  '-'}
              </div>
              <div>
                <span className="font-semibold text-gray-800">Asset ID: </span>
                {userCloseModalTicket.assetID || '-'}
              </div>
              <div>
                <span className="font-semibold text-gray-800">IT Resource: </span>
                {userCloseModalTicket.itResource?.employeeName || '-'}
              </div>
              <div className="col-span-2 max-h-20 overflow-y-auto break-all whitespace-pre-wrap border-t border-gray-200 pt-2">
                <span className="font-semibold text-gray-800">IT Resolution Notes: </span>
                {userCloseModalTicket.ITResourceDescription || 'No notes provided.'}
              </div>
            </div>

            {/* Action Dropdown: Closed or Raise Concern */}
            <div className="mb-3">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                Action <span className="text-red-500">*</span>
              </label>
              <select
                value={userCloseForm.actionType}
                onChange={(e) =>
                  setUserCloseForm((prev) => ({
                    ...prev,
                    actionType: e.target.value,
                    comment: '',
                  }))
                }
                className="w-full rounded-md border px-3 py-2 text-sm"
                required
              >
                <option value="Closed">Closed (Satisfied - Issue Fixed)</option>
                <option value="Raise Concern">Raise Concern (Not Satisfied - Route to IT Head)</option>
              </select>
            </div>

            {/* Conditional Label & Input for User Description vs Raise Concern */}
            <div className="mb-4">
              <label className="mb-1 block text-xs font-medium text-gray-700">
                {userCloseForm.actionType === 'Closed'
                  ? 'User Closing Description'
                  : 'Describe Your Concern (Routed to IT Head)'}{' '}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={userCloseForm.comment}
                onChange={(e) =>
                  setUserCloseForm((prev) => ({
                    ...prev,
                    comment: e.target.value,
                  }))
                }
                placeholder={
                  userCloseForm.actionType === 'Closed'
                    ? 'Confirm that the issue is resolved properly...'
                    : 'Explain why you are not satisfied so IT Head can review...'
                }
                className="w-full rounded-md border px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setUserCloseModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`rounded-md px-4 py-1.5 text-sm font-medium text-white ${userCloseForm.actionType === 'Closed'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
                  }`}
              >
                {userCloseForm.actionType === 'Closed' ? 'Close Ticket' : 'Submit Concern'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL 5: VIEW-ONLY TICKET DETAILS ================= */}
      {viewModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-lg bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b pb-3">
              <div>
                <h1 className="text-lg font-bold text-gray-800">
                  View Ticket Details
                </h1>
                <div className="text-xs text-gray-500">
                  TicketID: {viewModalTicket.ticketNumber || `TKT-${viewModalTicket.id}`}
                  <p className="text-xs text-gray-500">
                    Created on {formatDate(viewModalTicket.createdAt)}
                  </p>
                </div>

              </div>
              <div className="flex items-center gap-2">
                Ticket Status:  {getStatusBadge(viewModalTicket.status)}
                KPI Status:  {getKPIBadge(viewModalTicket.KPIStatus)}
              </div>
            </div>

            {/* All Fields Grid */}
            <div className="max-h-[70vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-4">
                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">Category</span>
                  <span className="text-sm font-medium text-gray-800">
                    {viewModalTicket.category?.categoryName || '—'}
                  </span>
                </div>

                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">Sub Category</span>
                  <span className="text-sm font-medium text-gray-800">
                    {viewModalTicket.subCategory?.subCategoryName || '—'}
                  </span>
                </div>

                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">Issue Type</span>
                  <span className="text-sm font-medium text-gray-800">
                    {viewModalTicket.issueType?.issueTypeName || '—'}
                  </span>
                </div>

                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">Asset ID</span>
                  <span className="text-sm font-medium text-gray-800">
                    {viewModalTicket.assetID || '—'}
                  </span>
                </div>

                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">Location</span>
                  <span className="text-sm font-medium text-gray-800">
                    {viewModalTicket.location?.locationName || viewModalTicket.locationId || '—'}
                  </span>
                </div>

                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">Raised By</span>
                  <span className="text-sm font-medium text-gray-800">
                    {viewModalTicket.raisedByEmployee?.employeeName || '—'}
                  </span>
                </div>

                {/* <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">User Priority</span>
                  <div className="mt-0.5">{getPriorityBadge(viewModalTicket.userPriorityId)}</div>
                </div> */}

                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">IT Priority</span>
                  <div className="mt-0.5">{getPriorityBadge(viewModalTicket.ITPriorityId)}</div>
                </div>

                {/* <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">Expected Closing Date</span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatDate(viewModalTicket.expectedClosingDate)}
                  </span>
                </div> */}

                <div className="rounded bg-gray-50 p-2.5">
                  <span className="block font-semibold text-gray-500">IT Closing Date (SLA)</span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatDate(viewModalTicket.ITClosingDate)}
                  </span>
                </div>

                <div className="rounded bg-gray-50 p-2.5 sm:col-span-2">
                  <span className="block font-semibold text-gray-500">Assigned IT Resource</span>
                  <span className="text-sm font-medium text-gray-800">
                    {viewModalTicket.itResource?.employeeName || '—'}
                  </span>
                </div>

                {/* Full-Width Text Descriptions */}
                {viewModalTicket.otherIssueDescription && (
                  <div className="rounded bg-gray-50 p-2.5 break-all whitespace-pre-wrap sm:col-span-2">
                    <span className="block font-semibold text-gray-500">Other Issue Description</span>
                    <span className="text-gray-800">{viewModalTicket.otherIssueDescription}</span>
                  </div>
                )}

                {viewModalTicket.generalRequirement && (
                  <div className="rounded bg-gray-50 p-2.5 break-all whitespace-pre-wrap sm:col-span-2">
                    <span className="block font-semibold text-gray-500">General Requirement</span>
                    <span className="text-gray-800">{viewModalTicket.generalRequirement}</span>
                  </div>
                )}

                <div className="rounded bg-gray-50 p-2.5 break-all whitespace-pre-wrap sm:col-span-2">
                  <span className="block font-semibold text-gray-500">User Remark</span>
                  <span className="text-gray-800">{viewModalTicket.remark || '—'}</span>
                </div>

                <div className="rounded bg-blue-50/60 p-2.5 break-all whitespace-pre-wrap sm:col-span-2">
                  <span className="block font-semibold text-blue-700">IT Resource Description</span>
                  <span className="text-gray-800">
                    {viewModalTicket.ITResourceDescription || 'No notes entered yet.'}
                  </span>
                </div>

                {viewModalTicket.raiseConcern && (
                  <div className="rounded border border-red-200 bg-red-50 p-2.5 break-all whitespace-pre-wrap sm:col-span-2">
                    <span className="block font-semibold text-red-700">User Raised Concern</span>
                    <span className="text-red-800">{viewModalTicket.raiseConcern}</span>
                  </div>
                )}

                {viewModalTicket.ITHeadDescription && (
                  <div className="rounded border border-amber-200 bg-amber-50 p-2.5 break-all whitespace-pre-wrap sm:col-span-2">
                    <span className="block font-semibold text-amber-800">IT Head Approval Remarks</span>
                    <span className="text-gray-800">{viewModalTicket.ITHeadDescription}</span>
                  </div>
                )}

                {viewModalTicket.userDescription && (
                  <div className="rounded border border-green-200 bg-green-50 p-2.5 break-all whitespace-pre-wrap sm:col-span-2">
                    <span className="block font-semibold text-green-800">User Closing Feedback</span>
                    <span className="text-gray-800">{viewModalTicket.userDescription}</span>
                  </div>
                )}
              </div>
            </div>
            {/* ================= ACTIVITY & REMARKS HISTORY LOGS ================= */}
            <div className="mt-2 border-t pt-3 sm:col-span-2">
              <h3 className="mb-2 text-xs font-bold uppercase text-gray-700">
                Activity & Remarks History
              </h3>

              {viewModalTicket.activityLogs && viewModalTicket.activityLogs.length > 0 ? (
                <div className="space-y-2">
                  {viewModalTicket.activityLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-md border border-gray-200 bg-gray-50 p-2.5 text-xs"
                    >
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-gray-800">
                            {log.actor?.employeeName || 'System'}
                          </span>
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                            {log.actionRole}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-gray-500">
                          {log.statusSnapshot && (
                            <span className="font-medium text-gray-700">
                              Status: {log.statusSnapshot}
                            </span>
                          )}
                          <span>
                            {new Date(log.createdAt).toLocaleString([], {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>
                      </div>

                      <p className="break-all whitespace-pre-wrap text-gray-700">
                        {log.remarks}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-gray-400">
                  No activity remarks logged yet.
                </p>
              )}
            </div>


            <div className="mt-4 flex justify-end border-t pt-3">
              <button
                type="button"
                onClick={() => setViewModalTicket(null)}
                className="rounded-md bg-gray-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-900"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
