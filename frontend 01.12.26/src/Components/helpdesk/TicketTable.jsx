import { useNavigate } from 'react-router-dom';
import {
  getPriorityBadge,
  getStatusBadge,
  getKPIBadge,
  formatDate,
  isPastSLADate,
} from './helpdeskUtils';

export default function TicketTable({
  ticketList,
  loading,
  error,
  loggedInId,
  isITHead,
  canSeeAllTabs,
  activeTab,
  currentPage,
  setCurrentPage,
  limit,
  setLimit,
  totalPages,
  totalRecords,
  onViewTicket,
  onOpenReassignModal,
  onOpenStatusModal,
  onOpenApproveModal,
  onOpenUserCloseModal,
  onOpenDeleteModal,
}) {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
      {error && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
          <thead className="bg-gray-100 text-xs font-semibold uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Ticket ID</th>
              <th className="px-4 py-3">Category / Issue</th>
              <th className="px-4 py-3">Remark</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Raised By</th>
              <th className="px-4 py-3">Assigned To</th>
              <th className="px-4 py-3">Closing Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">KPI</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 bg-white">
            {loading ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-gray-500">
                  Loading tickets...
                </td>
              </tr>
            ) : ticketList.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-gray-500">
                  No tickets found for the selected view.
                </td>
              </tr>
            ) : (
              ticketList.map((ticket) => {
                const isCreator = String(ticket.raisedBy) === loggedInId;
                const isAssignedIT = String(ticket.ITResourceId) === loggedInId;
                const isClosed = ticket.status === 'Closed';

                const canEditOrDelete = isCreator && ticket.status === 'Open';
                const canUpdateStatus = (isAssignedIT || isITHead) && !isClosed;
                const canITHeadApprove =
                  isITHead &&
                  !isClosed &&
                  (ticket.status === 'Concern' ||
                    ticket.KPIStatus === 'Delayed' ||
                    isPastSLADate(ticket.ITClosingDate));
                const canUserClose =
                  isCreator && (ticket.status === 'Resolved' || ticket.status === 'Concern');

                return (
                  <tr
                    key={ticket.id}
                    onClick={() => onViewTicket(ticket)}
                    className="cursor-pointer transition hover:bg-blue-50/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-blue-700">
                      {ticket.ticketNumber || `TKT-${ticket.id}`}
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">
                        {ticket.category?.categoryName || '—'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {ticket.subCategory?.subCategoryName ? `${ticket.subCategory.subCategoryName} • ` : ''}
                        {ticket.issueType?.issueTypeName || ticket.generalRequirement || '—'}
                      </div>
                    </td>

                    <td className="truncate whitespace-pre-line px-4 py-3 text-gray-700" title={ticket.remark || ''}>
                      {ticket.remark || ticket.otherIssueDescription || ticket.generalRequirement || '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {getPriorityBadge(ticket.ITPriorityId)}
                    </td>

                    <td className="whitespace-pre-line px-4 py-3 text-gray-700">
                      {ticket.raisedByEmployee?.employeeName || '—'}
                    </td>

                    <td className="whitespace-pre-line px-4 py-3 font-medium text-gray-800">
                      {ticket.itResource?.employeeName || '—'}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                      {formatDate(ticket.ITClosingDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {getStatusBadge(ticket.status)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3">
                      {getKPIBadge(ticket.KPIStatus)}
                    </td>
                                        <td
                      className="flex items-center gap-2 px-4 py-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* View-Only Ticket Details + Activity History Modal */}
                      <button
                        type="button"
                        title="View full ticket details & history"
                        aria-label={`View ticket ${ticket.ticketNumber || ticket.id}`}
                        onClick={() => onViewTicket(ticket)}
                        className="rounded p-1 hover:bg-gray-100"
                      >
                        👁️
                      </button>

                      {/* Reassign Ticket Button (Shown on Others Ticket tab for IT/Admin) */}
                      {canSeeAllTabs && activeTab === 'others' && !isClosed && (
                        <button
                          type="button"
                          title={`Reassign ticket (Currently: ${ticket.itResource?.employeeName || 'Unassigned'})`}
                          onClick={() => onOpenReassignModal(ticket)}
                          className="rounded bg-indigo-50 p-1 ring-1 ring-indigo-300 hover:bg-indigo-100"
                        >
                          🔁
                        </button>
                      )}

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
                          onClick={() => onOpenStatusModal(ticket)}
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
                          onClick={() => onOpenApproveModal(ticket)}
                          className={`rounded p-1 ${
                            canITHeadApprove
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
                          onClick={() => onOpenUserCloseModal(ticket)}
                          className="rounded bg-green-50 p-1 ring-1 ring-green-400 hover:bg-green-100"
                        >
                          👤
                        </button>
                      )}

                      {canEditOrDelete && (
                        <button
                          type="button"
                          title="Delete ticket"
                          onClick={() => onOpenDeleteModal(ticket)}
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

      {/* Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-gray-50 px-4 py-3 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <span>
            Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalRecords} total)
          </span>
          <select
            aria-label="Rows per page"
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="rounded border bg-white px-2 py-1 text-xs"
          >
            {[5, 10, 25, 50].map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="rounded border bg-white px-3 py-1 font-medium hover:bg-gray-100 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="rounded border bg-white px-3 py-1 font-medium hover:bg-gray-100 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

