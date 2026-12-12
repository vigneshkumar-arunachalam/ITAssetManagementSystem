import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';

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

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed'];
const KPI_OPTIONS = ['Open', 'On-time', 'On-time-delayed', 'Delayed'];

function getPriorityLabel(priorityId) {
  if (priorityId && typeof priorityId === 'object') {
    return priorityId.priorityName || priorityId.name || 'Not set';
  }
  return priorityLabels[priorityId] || priorityId || 'Not set';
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
    Closed: 'bg-blue-100 text-gray-700',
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
    'On-time-delayed': 'bg-amber-100 text-amber-700',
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

// Helper: Get today's local date as YYYY-MM-DD
function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Automated 3-Rule KPI Calculation
function calculateKPIStatus(newStatus, itClosingDate) {
  const isCompleted = newStatus === 'Resolved' || newStatus === 'Closed';
  if (!itClosingDate) {
    return isCompleted ? 'On-time' : 'Open';
  }

  const today = getTodayStr();
  const closingStr = String(itClosingDate).slice(0, 10);
  const isWithinSLA = today <= closingStr;

  if (isWithinSLA && isCompleted) return 'On-time'; // Rule 1
  if (!isWithinSLA && isCompleted) return 'On-time-delayed'; // Rule 2
  if (!isWithinSLA && !isCompleted) return 'Delayed'; // Rule 3
  return 'Open';
}

export default function TicketListDetails() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const [ticketList, setTicketList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const navigate = useNavigate();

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
    KPIStatus: 'On-time-delayed',
  });

  // Modal 3: Delete with Remark
  const [deleteModalTicket, setDeleteModalTicket] = useState(null);
  const [deleteRemark, setDeleteRemark] = useState('');

  // Modal 4: User Ticket Closure / Reopen
  const [userCloseModalTicket, setUserCloseModalTicket] = useState(null);
  const [userCloseForm, setUserCloseForm] = useState({
    status: 'Closed',
    userDescription: '',
  });
  // others
  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(API_URLS.getpostSLAMasters, {
          params: {
            page: currentPage,
            limit,
            search: search.trim() || undefined,
            ticketTypeID: categoryFilter !== 'All' ? categoryNameToId[categoryFilter] : undefined,
            priority: priorityFilter !== 'All' ? priorityNameToId[priorityFilter] : undefined,
            status: statusFilter !== 'All' ? statusFilter : undefined,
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
  }, [currentPage, limit, search, categoryFilter, priorityFilter, statusFilter, refreshTrigger]);

  // Open Modal 1 (Status Change)
  const openStatusModal = (ticket) => {
    const initialKPI = calculateKPIStatus(ticket.status, ticket.ITClosingDate);
    setStatusModalTicket(ticket);
    setStatusForm({
      status: ticket.status || 'Open',
      ITResourceDescription: ticket.ITResourceDescription || '',
      KPIStatus: ticket.KPIStatus && ticket.KPIStatus !== 'Open' ? ticket.KPIStatus : initialKPI,
    });
  };

  // Handle Status Change inside Modal 1 (Auto-calculates KPI)
  const handleStatusDropdownChange = (newStatus) => {
    const autoKPI = calculateKPIStatus(newStatus, statusModalTicket?.ITClosingDate);
    setStatusForm((prev) => ({
      ...prev,
      status: newStatus,
      KPIStatus: autoKPI,
    }));
  };

  // Save Modal 1
  const handleSaveStatusUpdate = async (e) => {
    e.preventDefault();
    if (!statusModalTicket) return;

    try {
      await axios.put(`${API_URLS.getpostSLAMasters}/${statusModalTicket.id}`, {
        status: statusForm.status,
        ITResourceDescription: statusForm.ITResourceDescription,
        KPIStatus: statusForm.KPIStatus,
      });
      setStatusModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to update ticket status.');
    }
  };

  // Open Modal 2 (IT Head Approval)
  const openApproveModal = (ticket) => {
    setApproveModalTicket(ticket);
    setApproveForm({
      ITHeadDescription: ticket.ITHeadDescription || '',
      KPIStatus: ticket.KPIStatus || 'On-time-delayed',
    });
  };

  // Save Modal 2
  const handleSaveITHeadApproval = async (e) => {
    e.preventDefault();
    if (!approveModalTicket) return;

    try {
      await axios.put(`${API_URLS.getpostSLAMasters}/${approveModalTicket.id}`, {
        ITHeadDescription: approveForm.ITHeadDescription,
        KPIStatus: approveForm.KPIStatus,
      });
      setApproveModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to save IT Head approval.');
    }
  };

  // Open Modal 3 (Delete with Remark)
  const openDeleteModal = (ticket) => {
    setDeleteModalTicket(ticket);
    setDeleteRemark('');
  };

  // Confirm Delete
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

  const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endRecord = Math.min(currentPage * limit, totalRecords);

  // Modal 4: User Ticket Closure / Reopen


  const openUserCloseModal = (ticket) => {
    setUserCloseModalTicket(ticket);
    setUserCloseForm({
      status: 'Closed', // Default to Closed, user can switch to 'In Progress'
      userDescription: ticket.userDescription || '',
    });
  };

  const handleSaveUserClosure = async (e) => {
    e.preventDefault();
    if (!userCloseModalTicket || !userCloseForm.userDescription.trim()) return;

    try {
      // Recalculate KPIStatus if user reopens to 'In Progress' past SLA date
      const updatedKPI = calculateKPIStatus(
        userCloseForm.status,
        userCloseModalTicket.ITClosingDate
      );

      await axios.put(`${API_URLS.getpostSLAMasters}/${userCloseModalTicket.id}`, {
        status: userCloseForm.status,
        userDescription: userCloseForm.userDescription.trim(),
        KPIStatus: updatedKPI,
      });

      setUserCloseModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      window.alert(err.response?.data?.message || 'Failed to update ticket.');
    }
  };



  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Ticketing System (Helpdesk)</h1>
          <p className="text-xs text-gray-500">{totalRecords} tickets</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="Search tickets"
            placeholder="Search tickets..."
            className="w-64 rounded-md border px-3 py-1.5 text-sm"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
          />

          <select
            aria-label="Filter by category"
            className="rounded-md border px-3 py-1.5 text-sm"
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
            className="rounded-md border px-3 py-1.5 text-sm"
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
            className="rounded-md border px-3 py-1.5 text-sm"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => navigate('/ithelpdesk/new')}
            className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            + Add Ticket
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-600">
              <th className="px-4 py-3">S.No</th>
              <th className="px-4 py-3">TicketID</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Sub Category</th>
              <th className="px-4 py-3">Issue Type</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Remark / Requirement</th>
              <th className="px-4 py-3">User Priority</th>
              <th className="px-4 py-3">IT Closing</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">KPI Status</th>
              <th className="px-4 py-3">IT Resource</th>
              <th className="px-4 py-3">Raised By</th>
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
                const needsITHeadApproval =
                  ticket.KPIStatus === 'Delayed' || ticket.KPIStatus === 'On-time-delayed';

                return (
                  <tr key={ticket.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{(currentPage - 1) * limit + index + 1}</td>
                    <td className="px-4 py-3 font-medium">{ticket.ticketNumber || `TKT-${ticket.id}`}</td>
                    <td className="px-4 py-3">{ticket.category?.categoryName || '-'}</td>
                    <td className="px-4 py-3">{ticket.subCategory?.subCategoryName || '-'}</td>
                    <td className="px-4 py-3">{ticket.issueType?.issueTypeName || ticket.generalRequirement || '-'}</td>
                    <td className="px-4 py-3">{ticket.location?.locationName || ticket.locationId || '-'}</td>
                    <td className="px-4 py-3">{ticket.remark || ticket.otherIssueDescription || ticket.generalRequirement || '-'}</td>
                    <td className="px-4 py-3">{getPriorityBadge(ticket.userPriorityId)}</td>
                    <td className="px-4 py-3">{formatDate(ticket.ITClosingDate)}</td>
                    <td className="px-4 py-3">{getStatusBadge(ticket.status)}</td>
                    <td className="px-4 py-3">{getKPIBadge(ticket.KPIStatus)}</td>
                    <td className="px-4 py-3">{ticket.itResource?.employeeName || '-'}</td>
                    <td className="px-4 py-3">{ticket.raisedByEmployee?.employeeName || '-'}</td>
                    <td className="flex items-center gap-2 px-4 py-3">
                      <button
                        type="button"
                        title="Edit ticket"
                        aria-label={`Edit ticket ${ticket.ticketNumber || ticket.id}`}
                        onClick={() => navigate(`/ithelpdesk/edit/${ticket.id}`)}
                      >
                        ✏️
                      </button>

                      <button
                        type="button"
                        title="Update ticket status"
                        aria-label={`Update status for ${ticket.ticketNumber || ticket.id}`}
                        onClick={() => openStatusModal(ticket)}
                      >
                        🔄
                      </button>

                      <button
                        type="button"
                        title={
                          needsITHeadApproval
                            ? 'IT Head Approval Required'
                            : 'IT Head Approval (Only for Delayed tickets)'
                        }
                        aria-label={`IT Head Approve ${ticket.ticketNumber || ticket.id}`}
                        disabled={!needsITHeadApproval}
                        onClick={() => openApproveModal(ticket)}
                        className={!needsITHeadApproval ? 'cursor-not-allowed opacity-35' : ''}
                      >
                        ✅
                      </button>

                      <button
                        type="button"
                        title="Delete ticket"
                        aria-label={`Delete ticket ${ticket.ticketNumber || ticket.id}`}
                        onClick={() => openDeleteModal(ticket)}
                      >
                        🗑️
                      </button>
                      {/* 5. User Ticket Closure / Reopen Modal */}
                      <button
                        type="button"
                        title={
                          ticket.status === 'Resolved'
                            ? 'User Closure / Verify Fix'
                            : 'Available once IT marks ticket as Resolved'
                        }
                        aria-label={`User close ticket ${ticket.ticketNumber || ticket.id}`}
                        disabled={ticket.status !== 'Resolved'}
                        onClick={() => openUserCloseModal(ticket)}
                        className={ticket.status !== 'Resolved' ? 'cursor-not-allowed opacity-35' : ''}
                      >
                        👤
                      </button>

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
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
          >
            <h1 className="mb-1 text-lg font-bold text-green-800">Update Ticket Status</h1>
            <p className="mb-4 text-xs text-gray-500">
              TicketID:{' '}
              <span className="font-semibold text-red-700">
                {statusModalTicket.ticketNumber || `TKT-${statusModalTicket.id}`}
              </span>{' '}
              | SLA Estimated Closing Date:{' '}
              <span className="font-semibold text-red-700">
                {formatDate(statusModalTicket.ITClosingDate)}
              </span>
            </p>

            <div className="mb-3">
              <label className="mb-1 block text font-medium text-pink-700">
                Status
              </label>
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
              <label className="mb-1 block text font-medium text-pink-700">
                KPI Status  <span className='text-xs font-medium text-red-900'>(Auto-Calculated by SLA Rule)</span>
              </label>
              <select
                value={statusForm.KPIStatus}

                onChange={(e) =>
                  setStatusForm((prev) => ({ ...prev, KPIStatus: e.target.value }))
                }
                className="w-full rounded-md border bg-blue-50 px-3 py-2 text-sm font-medium disabled:cursor-pointer"
              >
                {KPI_OPTIONS.map((kpi) => (
                  <option key={kpi} value={kpi}>
                    {kpi}
                  </option>
                ))}
              </select>

              {(statusForm.KPIStatus === 'Delayed' ||
                statusForm.KPIStatus === 'On-time-delayed') && (
                  <p className="mt-1 text-xs text-amber-600">
                    Note: Exceeded SLA date — this ticket will be routed for IT Head Approval.
                  </p>
                )}
            </div>

            <div className="mb-4">
              <label className="mb-1 block text font-medium text-pink-700">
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

      {/* ================= MODAL 2: IT HEAD APPROVAL ================= */}
      {approveModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveITHeadApproval}
            className="w-full max-w-md overflow-hidden rounded-lg bg-white p-6 shadow-xl"
          >
              <h1 className="mb-1 text-lg font-bold text-green-800">IT Head SLA Approval</h1>
          
            <p className="mb-4 text-xs text-gray-500">
              TicketID:{' '}
              <span className="font-semibold text-red-700">
                {approveModalTicket.ticketNumber || `TKT-${approveModalTicket.id}`}
              </span>{' '}
              | SLA Target:{' '}
              <span className="font-semibold text-red-700">
                {formatDate(approveModalTicket.ITClosingDate)}
              </span>
            </p>


               

            {/* Fixed IT Resource Notes Box with proper word-breaking & max height */}
            <div className="mb-3 max-h-24 overflow-y-auto break-all whitespace-pre-wrap rounded-md border border-gray-200 bg-gray-50 p-2.5 text text-gray-700">
               <label className="mb-1 block text font-medium text-pink-700">IT Resource Notes:</label>
              {/* <span className="block  text font-medium text-pink-700"></span> */}
              {approveModalTicket.ITResourceDescription || 'No remarks entered by IT Resource.'}
            </div>

            <div className="mb-3">
              <label className="mb-1 block text font-medium text-pink-700">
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
              <label className="mb-1 block text font-medium text-pink-700">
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
                placeholder="Enter IT Head approval comments..."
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
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
          >
            
                <h1 className="mb-1 text-lg font-bold text-green-800">Delete Ticket</h1>
            <p className="mb-4 text-xs text-gray-500">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-red-700">
                {deleteModalTicket.ticketNumber || `TKT-${deleteModalTicket.id}`}
              </span>
              ? Please provide a reason below.
            </p>

            <div className="mb-4">
              <label className="mb-1 block text font-medium text-pink-700">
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

      {/* ================= MODAL 4: USER CLOSURE / REOPEN ================= */}
      {userCloseModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveUserClosure}
            className="w-full max-w-lg overflow-hidden rounded-lg bg-white p-6 shadow-xl"
          >
                         <h1 className="mb-1 text-lg font-bold text-green-800">User Ticket Closure</h1>
         
            <p className="mb-3 text-xs text-gray-500">
              Review the ticket details below and confirm if the issue is resolved.
            </p>

            {/* Read-Only Ticket Details Summary */}
            <div className="mb-4 grid grid-cols-2 gap-2 rounded-md border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
              <div>
                <span className="font-semibold text-red-800">Ticket ID: </span>
                {userCloseModalTicket.ticketNumber || `TKT-${userCloseModalTicket.id}`}
              </div>
              <div>
                <span className="font-semibold text-red-800">Category: </span>
                {userCloseModalTicket.category?.categoryName || '-'}
              </div>
              <div>
                <span className="font-semibold text-red-800">Sub Category: </span>
                {userCloseModalTicket.subCategory?.subCategoryName || '-'}
              </div>
              <div>
                <span className="font-semibold text-red-800">Issue Type: </span>
                {userCloseModalTicket.issueType?.issueTypeName ||
                  userCloseModalTicket.generalRequirement ||
                  '-'}
              </div>
              <div>
                <span className="font-semibold text-red-800">Asset ID: </span>
                {userCloseModalTicket.assetID || '-'}
              </div>
              <div>
                <span className="font-semibold text-red-800">IT Resource: </span>
                {userCloseModalTicket.itResource?.employeeName || '-'}
              </div>
              <div className="col-span-2 max-h-20 overflow-y-auto break-all whitespace-pre-wrap border-t border-gray-200 pt-2">
                <span className="font-semibold text-red-800">IT Resolution Notes: </span>
                {userCloseModalTicket.ITResourceDescription || 'No notes provided.'}
              </div>
            </div>

            {/* Status Dropdown: Closed or Reopen (In Progress) */}
            <div className="mb-3">
              <label className="mb-1 block text- font-medium text-pink-700">
                Action / Status <span className="text-red-500">*</span>
              </label>
              <select
                value={userCloseForm.status}
                onChange={(e) =>
                  setUserCloseForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="w-full rounded-md border px-3 py-2 text-sm"
                required
              >
                <option value="Closed">Closed (Issue Fixed)</option>
                {/* <option value="In Progress">In Progress (Reopen - Not Satisfied)</option> */}
              </select>
            </div>

            {/* Required User Description / Feedback */}
            <div className="mb-4">
              <label className="mb-1 block text font-medium text-pink-700">
                User Description / Feedback <span className="text-red-500">*</span>
              </label>
              <textarea
                rows="3"
                required
                value={userCloseForm.userDescription}
                onChange={(e) =>
                  setUserCloseForm((prev) => ({
                    ...prev,
                    userDescription: e.target.value,
                  }))
                }
                placeholder={
                  userCloseForm.status === 'Closed'
                    ? 'Confirm that the issue is working properly...'
                    : 'Explain what is still not working so IT can check again...'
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
                className={`rounded-md px-4 py-1.5 text-sm font-medium text-white ${userCloseForm.status === 'Closed'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-amber-600 hover:bg-amber-700'
                  }`}
              >
                {userCloseForm.status === 'Closed' ? 'Close Ticket' : 'Reopen Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

