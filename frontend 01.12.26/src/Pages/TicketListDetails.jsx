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
    Closed: 'bg-gray-100 text-gray-700',
  };

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status || 'Unknown'}
    </span>
  );
}

function formatDate(date) {
  if (!date) return '—';

  const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  return Number.isNaN(parsedDate.getTime()) ? '—' : parsedDate.toLocaleDateString();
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
  const navigate = useNavigate();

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
  }, [currentPage, limit, search, categoryFilter, priorityFilter, statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;

    try {
      const response = await axios.delete(`${API_URLS.getpostSLAMasters}/${id}`);
      if (response.data?.success === false) {
        throw new Error(response.data.message || 'The ticket could not be deleted.');
      }
      setTicketList((currentTickets) => currentTickets.filter((ticket) => ticket.id !== id));
      setTotalRecords((prev) => Math.max(prev - 1, 0));
    } catch (requestError) {
      window.alert(requestError.response?.data?.message || requestError.message || 'Failed to delete ticket.');
    }
  };

  const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endRecord = Math.min(currentPage * limit, totalRecords);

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
            {['Open', 'In Progress', 'Date Extended', 'Resolved', 'Closed', 'Beyond Target Date'].map((status) => (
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
              <th className="px-4 py-3">Expected Closing</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">IT Resource</th>
              <th className="px-4 py-3">Raised By</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm text-gray-700">
            {loading ? (
              <tr><td colSpan="13" className="py-8 text-center text-gray-500">Loading tickets...</td></tr>
            ) : !error && ticketList.length === 0 ? (
              <tr><td colSpan="13" className="py-8 text-center text-gray-400">No tickets found.</td></tr>
            ) : (
              ticketList.map((ticket, index) => (
                <tr key={ticket.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{(currentPage - 1) * limit + index + 1}</td>
                  <td className="px-4 py-3 font-medium">{ticket.ticketNumber || `TKT-${ticket.id}`}</td>
                  <td className="px-4 py-3">{ticket.category?.categoryName || '-'}</td>
                  <td className="px-4 py-3">{ticket.subCategory?.subCategoryName || '-'}</td>
                  <td className="px-4 py-3">{ticket.issueType?.issueTypeName || ticket.generalRequirement || '-'}</td>
                  <td className="px-4 py-3">{ticket.location?.locationName || ticket.locationId || '-'}</td>
                  <td className="px-4 py-3">{ticket.remark || ticket.otherIssueDescription || ticket.generalRequirement || '-'}</td>
                  <td className="px-4 py-3">{getPriorityBadge(ticket.userPriorityId)}</td>
                  <td className="px-4 py-3">{formatDate(ticket.expectedClosingDate)}</td>
                  <td className="px-4 py-3">{getStatusBadge(ticket.status)}</td>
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
                      title="Delete ticket"
                      aria-label={`Delete ticket ${ticket.ticketNumber || ticket.id}`}
                      onClick={() => handleDelete(ticket.id)}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))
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
    </div>
  );
}

