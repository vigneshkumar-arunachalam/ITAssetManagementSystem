import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';

const priorityLabels = {
  1: 'High',
  2: 'Medium',
  3: 'Low',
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
  const [ticketList, setTicketList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    const fetchTickets = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(API_URLS.getpostSLAMasters);
        const data = response.data?.data ?? response.data;
        if (!Array.isArray(data)) {
          throw new Error('The ticket API returned an invalid response.');
        }
        if (active) setTicketList(data);
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || requestError.message || 'Unable to load tickets.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTickets();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(
    () => [...new Set(ticketList.map((ticket) => ticket.category?.categoryName).filter(Boolean))],
    [ticketList]
  );

  const filteredTickets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return ticketList.filter((ticket) => {
      const priority = getPriorityLabel(ticket.ITPriorityId || ticket.userPriorityId);
      const searchableValues = [
        ticket.id,
        ticket.ticketNumber,
        ticket.assetID,
        ticket.category?.categoryName,
        ticket.subCategory?.subCategoryName,
        ticket.issueType?.issueTypeName,
        ticket.otherIssueDescription,
        ticket.generalRequirement,
        ticket.location?.locationName,
        ticket.remark,
        ticket.itResource?.employeeName,
        ticket.raisedByEmployee?.employeeName,
        ticket.status,
      ];
      const matchesSearch = searchableValues.some((value) =>
        String(value || '').toLowerCase().includes(query)
      );
      const matchesCategory = categoryFilter === 'All'
        || ticket.category?.categoryName === categoryFilter;
      const matchesPriority = priorityFilter === 'All' || priority === priorityFilter;
      const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;

      return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
    });
  }, [ticketList, search, categoryFilter, priorityFilter, statusFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;

    try {
      const response = await axios.delete(`${API_URLS.getpostSLAMasters}/${id}`);
      if (response.data?.success === false) {
        throw new Error(response.data.message || 'The ticket could not be deleted.');
      }
      setTicketList((currentTickets) => currentTickets.filter((ticket) => ticket.id !== id));
    } catch (requestError) {
      window.alert(requestError.response?.data?.message || requestError.message || 'Failed to delete ticket.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Ticketing System (Helpdesk)</h1>
          <p className="text-xs text-gray-500">{filteredTickets.length} tickets</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="Search tickets"
            placeholder="Search tickets..."
            className="w-64 rounded-md border px-3 py-1.5 text-sm"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            aria-label="Filter by category"
            className="rounded-md border px-3 py-1.5 text-sm"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>

          <select
            aria-label="Filter by priority"
            className="rounded-md border px-3 py-1.5 text-sm"
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value)}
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
            onChange={(event) => setStatusFilter(event.target.value)}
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
              {/* <th className="px-4 py-3">IT Priority</th>
              <th className="px-4 py-3">IT Closing</th> */}
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">IT Resource</th>
              <th className="px-4 py-3">Raised By</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm text-gray-700">
            {loading ? (
              <tr><td colSpan="15" className="py-8 text-center text-gray-500">Loading tickets...</td></tr>
            ) : !error && filteredTickets.length === 0 ? (
              <tr><td colSpan="15" className="py-8 text-center text-gray-400">No tickets found.</td></tr>
            ) : (
              filteredTickets.map((ticket, index) => (
                <tr key={ticket.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{index + 1}</td>
                  <td className="px-4 py-3 font-medium">{ticket.ticketNumber || `TKT-${ticket.id}`}</td>
                  <td className="px-4 py-3">{ticket.category?.categoryName || '-'}</td>
                  <td className="px-4 py-3">{ticket.subCategory?.subCategoryName || '-'}</td>
                  <td className="px-4 py-3">{ticket.issueType?.issueTypeName || ticket.generalRequirement || '-'}</td>
                  <td className="px-4 py-3">{ticket.location?.locationName || ticket.locationId || '-'}</td>
                  <td className="px-4 py-3">{ticket.remark || ticket.otherIssueDescription || ticket.generalRequirement || '-'}</td>
                  <td className="px-4 py-3">{getPriorityBadge(ticket.userPriorityId)}</td>
                  <td className="px-4 py-3">{formatDate(ticket.expectedClosingDate)}</td>
                  {/* <td className="px-4 py-3">{getPriorityBadge(ticket.ITPriorityId)}</td>
                  <td className="px-4 py-3">{formatDate(ticket.ITClosingDate)}</td> */}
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
    </div>
  );
}
