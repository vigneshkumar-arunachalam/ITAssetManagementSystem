import { useState } from 'react';
import CreateTicket from '../Components/CreateTicket';

const INITIAL_TICKETS = [
  {
    id: 1,
    ticketNumber: 'TKT-00141',
    
    raisedDate: '2026-12-01',
    raisedTime: '10:30 AM',
    issueCategory: 'Hardware',
    assetCode: 'CACPL-LAP-045',
    issueSubType: 'RAM Problem',
    empPriority: 'High',
    itPriority: 'High',
    empExpectedClosingDate: '2026-12-02',
    itExpectedClosingDate: '2026-12-02',
    assignedToName: 'David',
    status: 'Open',
    locationName: 'Coimbatore Corporate (CBE/CO)',
    raisedByName: 'Vigneshkumar A',
    description: 'Laptop freezing frequently while running ERP and Excel.',
  },
  {
    id: 2,
    ticketNumber: 'TKT-00142',
    issueCategory: 'Software',
     
    softwareType: 'SAP',
    issueSubType: 'Account Statement',
    empPriority: 'Medium',
    itPriority: 'Medium',
    empExpectedClosingDate: '2026-12-04',
    itExpectedClosingDate: '2026-12-04',
    assignedToName: 'Nantha',
    status: 'In Progress',
    locationName: 'Erode TR (ERD/TR)',
    raisedByName: 'Karthik R',
    description: 'SAP GUI crashing on invoice posting screen.',
  },
  {
    id: 3,
    ticketNumber: 'TKT-00143',
    issueCategory: 'General',

    generalRequirement: 'Printer purchase',
    itPriority: 'Low',
    empExpectedClosingDate: '2026-12-06',
    itExpectedClosingDate: '2026-12-06',
    assignedToName: 'Veeramani',
    status: 'Resolved',
    locationName: 'Coimbatore HO (CBE/HO)',
    raisedByName: 'Priya S',
    itRemarks: 'Email created and biometric enrolled.',
  },
];

function getPriorityBadge(priority) {
  const colors = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-amber-100 text-amber-700',
    Low: 'bg-green-100 text-green-700',
  };

  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[priority] || 'bg-gray-100 text-gray-700'}`}>
      {priority || 'Not set'}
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

  const parsedDate = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsedDate.getTime()) ? '—' : parsedDate.toLocaleDateString();
}

export default function TicketListDetails() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const filteredTickets = INITIAL_TICKETS.filter((ticket) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = [
      ticket.ticketNumber,
      ticket.assetCode,
      ticket.softwareType,
      ticket.raisedByName,
      ticket.assignedToName,
      ticket.description,
      ticket.generalRequirement,
    ].some((value) => String(value || '').toLowerCase().includes(query));
    const matchesCategory = categoryFilter === 'All' || ticket.issueCategory === categoryFilter;
    const matchesPriority = priorityFilter === 'All'
      || (ticket.itPriority || ticket.empPriority) === priorityFilter;
    const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;

    return matchesSearch && matchesCategory && matchesPriority && matchesStatus;
  });

  // switch to create ticket form
  if (showCreateForm) {
    return (
      <CreateTicket
        onSuccess={() => setShowCreateForm(false)}
        onCancel={() => setShowCreateForm(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Ticketing System(Helpdesk)</h1>
          <p className="text-xs text-gray-500">{filteredTickets.length} sample tickets</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            aria-label="Search tickets"
            placeholder="Search ticket, asset, or employee..."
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
            <option value="Hardware">Hardware</option>
            <option value="Software">Software</option>
            <option value="General">General</option>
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
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Date Extended">Date Extended</option>
            <option value="Closed">Closed</option>
            <option value="Beyond Target Date">Beyond Target Date</option>
          </select>

          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm font-medium"
          >
            + Add Ticket
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b bg-gray-50 text-xs font-semibold uppercase text-gray-600">
              <th className="px-4 py-3">S.No</th>
              <th className="px-4 py-3">Ticket ID</th>

              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Asset / Software</th>
              <th className="px-4 py-3">Issue</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Assigned To</th>
              <th className="px-4 py-3">Expected Closing</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Raised By</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm text-gray-700">
            {filteredTickets.length === 0 ? (
              <tr>
                <td colSpan="9" className="py-8 text-center text-gray-400">
                  No tickets found.
                </td>
              </tr>
            ) : (
              filteredTickets.map((ticket) => {
                const assetOrSoftware = ticket.issueCategory === 'Hardware'
                  ? ticket.assetCode || 'Hardware'
                  : ticket.issueCategory === 'Software'
                    ? ticket.softwareType || 'Software'
                    : 'General request';
                const issue = ticket.issueCategory === 'General'
                  ? ticket.generalRequirement
                  : ticket.issueSubType || ticket.description;

                return (
                  <tr key={ticket.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{ticket.id}</td>
                    <td className="px-4 py-3 font-medium">{ticket.ticketNumber}</td>

                    <td className="px-4 py-3">{ticket.issueCategory}</td>
                    <td className="px-4 py-3">{assetOrSoftware}</td>
                    <td className="px-4 py-3" title={issue}>{issue || '—'}</td>
                    <td className="px-4 py-3">{getPriorityBadge(ticket.itPriority || ticket.empPriority)}</td>
                    <td className="px-4 py-3">{ticket.assignedToName || 'Unassigned'}</td>
                    <td className="px-4 py-3">
                      {formatDate(ticket.itExpectedClosingDate || ticket.empExpectedClosingDate)}
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(ticket.status)}</td>
                    <td className="px-4 py-3">{ticket.raisedByName || '—'}</td>
                    <td className="px-4 py-3 flex items-center gap-2">
                      <button title="Edit">
                        ✏️
                      </button>

                      <button title="Delete">
                        🗑️
                      </button>
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
