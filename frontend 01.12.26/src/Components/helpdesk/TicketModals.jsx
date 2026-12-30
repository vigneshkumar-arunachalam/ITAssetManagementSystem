import BaseModal from '../BaseModal';
import {
  STATUS_OPTIONS,
  KPI_OPTIONS,
  getStatusBadge,
  getKPIBadge,
  getPriorityBadge,
  formatDate,
  calculateKPIStatus,
} from './helpdeskUtils';

export default function TicketModals({
  statusModalTicket,
  setStatusModalTicket,
  statusForm,
  setStatusForm,
  handleStatusSubmit,
  approveModalTicket,
  setApproveModalTicket,
  approveForm,
  setApproveForm,
  handleApproveSubmit,
  deleteModalTicket,
  setDeleteModalTicket,
  deleteRemark,
  setDeleteRemark,
  handleDeleteSubmit,
  userCloseModalTicket,
  setUserCloseModalTicket,
  userCloseForm,
  setUserCloseForm,
  handleUserCloseSubmit,
  viewModalTicket,
  setViewModalTicket,
  reassignModalTicket,
  setReassignModalTicket,
  reassignForm,
  setReassignForm,
  handleConfirmReassign,
  isReassigning,
  itStaffList,
}) {
  return (
    <>
      {/* ================= MODAL 1: IT RESOURCE STATUS CHANGE ================= */}
      <BaseModal
        isOpen={Boolean(statusModalTicket)}
        onClose={() => setStatusModalTicket(null)}
        size="md"
        title={
          statusModalTicket &&
          `Update Status — ${statusModalTicket.ticketNumber || `TKT-${statusModalTicket.id}`}`
        }
        subtitle={
          statusModalTicket &&
          `IT Closing Date (SLA): ${formatDate(statusModalTicket.ITClosingDate)}`
        }
      >
        {statusModalTicket && (
          <form onSubmit={handleStatusSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Ticket Status <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={statusForm.status}
                onChange={(e) => {
                  const nextStatus = e.target.value;
                  setStatusForm((prev) => ({
                    ...prev,
                    status: nextStatus,
                    KPIStatus: calculateKPIStatus(nextStatus, statusModalTicket.ITClosingDate),
                  }));
                }}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="" disabled>Select</option>
                {STATUS_OPTIONS.filter((s) => s !== 'Closed' && s !== 'Concern').map((st) => (
                
                 <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Auto-Calculated KPI Status
              </label>
              <div className="rounded-md border bg-gray-50 px-3 py-2">
                {getKPIBadge(statusForm.KPIStatus)}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                IT Engineer Remarks <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={statusForm.ITResourceDescription}
                onChange={(e) =>
                  setStatusForm((prev) => ({ ...prev, ITResourceDescription: e.target.value }))
                }
                placeholder="Enter action taken or status remarks..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setStatusModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Save Status
              </button>
            </div>
          </form>
        )}
      </BaseModal>

      {/* ================= MODAL 2: IT HEAD APPROVAL ================= */}
      <BaseModal
        isOpen={Boolean(approveModalTicket)}
        onClose={() => setApproveModalTicket(null)}
        size="md"
        title={
          approveModalTicket &&
          `IT Head Approval — ${approveModalTicket.ticketNumber || `TKT-${approveModalTicket.id}`}`
        }
        subtitle={
          approveModalTicket &&
          `Current Status: ${approveModalTicket.status} • KPI: ${approveModalTicket.KPIStatus}`
        }
      >
        {approveModalTicket && (
          <form onSubmit={handleApproveSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Approved KPI Status
              </label>
              <select
                value={approveForm.KPIStatus}
                onChange={(e) =>
                  setApproveForm((prev) => ({ ...prev, KPIStatus: e.target.value }))
                }
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                 <option value="" disabled>Select</option>

                {KPI_OPTIONS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                IT Head Approval Remarks <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={approveForm.ITHeadDescription}
                onChange={(e) =>
                  setApproveForm((prev) => ({ ...prev, ITHeadDescription: e.target.value }))
                }
                placeholder="Enter IT Head review/approval remarks..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setApproveModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-amber-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-amber-700"
              >
                Submit Approval
              </button>
            </div>
          </form>
        )}
      </BaseModal>
      {/* ================= MODAL 3: DELETE WITH REMARK ================= */}
      <BaseModal
        isOpen={Boolean(deleteModalTicket)}
        onClose={() => setDeleteModalTicket(null)}
        size="sm"
        title="Delete Ticket"
        subtitle={
          deleteModalTicket &&
          `Are you sure you want to delete ${deleteModalTicket.ticketNumber || `TKT-${deleteModalTicket.id}`}?`
        }
      >
        {deleteModalTicket && (
          <form onSubmit={handleDeleteSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Deletion Reason <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={deleteRemark}
                onChange={(e) => setDeleteRemark(e.target.value)}
                placeholder="Provide reason for deleting this ticket..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setDeleteModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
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
        )}
      </BaseModal>

      {/* ================= MODAL 4: USER TICKET CLOSURE / RAISE CONCERN ================= */}
      <BaseModal
        isOpen={Boolean(userCloseModalTicket)}
        onClose={() => setUserCloseModalTicket(null)}
        size="md"
        title={
          userCloseModalTicket &&
          `Ticket Confirmation — ${userCloseModalTicket.ticketNumber || `TKT-${userCloseModalTicket.id}`}`
        }
      >
        {userCloseModalTicket && (
          <form onSubmit={handleUserCloseSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Select Action
              </label>
              <select
                value={userCloseForm.actionType}
                onChange={(e) =>
                  setUserCloseForm((prev) => ({ ...prev, actionType: e.target.value }))
                }
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="Closed">Select</option>
                <option value="Closed">Close Ticket</option>
                <option value="Raise Concern">Raise Concern</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                {userCloseForm.actionType === 'Closed' ? 'Closing Feedback' : 'Concern Details'}{' '}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={userCloseForm.comment}
                onChange={(e) =>
                  setUserCloseForm((prev) => ({ ...prev, comment: e.target.value }))
                }
                placeholder={
                  userCloseForm.actionType === 'Closed'
                    ? 'Confirm issue is resolved...'
                    : 'Describe why the issue still persists...'
                }
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setUserCloseModalTicket(null)}
                className="rounded-md border px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`rounded-md px-4 py-1.5 text-sm font-medium text-white ${
                  userCloseForm.actionType === 'Closed'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {userCloseForm.actionType === 'Closed' ? 'Close Ticket' : 'Raise Concern'}
              </button>
            </div>
          </form>
        )}
      </BaseModal>
      {/* ================= MODAL 5: VIEW-ONLY TICKET DETAILS + MOVEMENT HISTORY ================= */}
      <BaseModal
        isOpen={Boolean(viewModalTicket)}
        onClose={() => setViewModalTicket(null)}
        size="xl"
        title="View Ticket Details"
        subtitle={
          viewModalTicket &&
          `TicketID: ${viewModalTicket.ticketNumber || `TKT-${viewModalTicket.id}`} • Created on ${formatDate(viewModalTicket.createdAt)}`
        }
        headerRight={
          viewModalTicket && (
            <>
              {getStatusBadge(viewModalTicket.status)}
              {getKPIBadge(viewModalTicket.KPIStatus)}
            </>
          )
        }
      >
        {viewModalTicket && (
          <>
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

              <div className="rounded bg-gray-50 p-2.5">
                <span className="block font-semibold text-gray-500">IT Priority</span>
                <div className="mt-0.5">{getPriorityBadge(viewModalTicket.ITPriorityId)}</div>
              </div>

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

            {/* ================= ACTIVITY, MOVEMENT & REMARKS HISTORY LOGS ================= */}
            <div className="mt-4 border-t pt-3">
              <h3 className="mb-2 text-xs font-bold uppercase text-gray-700">
                Ticket Movement & Remarks History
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
                            
                            {log.actor?.employeeName || 'Admin'}
                          </span>
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-700">
                            {log.actionRole}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-gray-500">
                          {log.statusSnapshot && (
                            <span className="rounded bg-gray-200 px-1.5 py-0.5 font-medium text-gray-800">
                              Status: {log.statusSnapshot}
                            </span>
                          )}
                          {log.kpiSnapshot && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-800">
                              KPI: {log.kpiSnapshot}
                            </span>
                          )}
                          <span>
                            {new Date(log.createdAt || log.CreatedAt).toLocaleString([], {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </span>
                        </div>
                      </div>

                      <p className="break-all whitespace-pre-wrap text-gray-700">{log.remarks}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-gray-400">No activity or movement logs yet.</p>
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
          </>
        )}
      </BaseModal>
      {/* ================= MODAL 6: REASSIGN TICKET (OTHERS TICKET TAB) ================= */}
      <BaseModal
        isOpen={Boolean(reassignModalTicket)}
        onClose={() => setReassignModalTicket(null)}
        size="md"
        title={
          reassignModalTicket &&
          `Reassign Ticket — ${reassignModalTicket.ticketNumber || `TKT-${reassignModalTicket.id}`}`
        }
        subtitle={
          reassignModalTicket &&
          `Currently Assigned: ${reassignModalTicket.itResource?.employeeName || 'Unassigned'}`
        }
        headerRight={
          reassignModalTicket && (
            <>
              {getStatusBadge(reassignModalTicket.status)}
              {getKPIBadge(reassignModalTicket.KPIStatus)}
            </>
          )
        }
      >
        {reassignModalTicket && (
          <form onSubmit={handleConfirmReassign} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Reassign To (IT Department) <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={reassignForm.newITResourceId}
                onChange={(e) =>
                  setReassignForm((prev) => ({ ...prev, newITResourceId: e.target.value }))
                }
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="">-- Select IT Engineer --</option>
                {itStaffList
                  .filter((emp) => Number(emp.id) !== Number(reassignModalTicket.ITResourceId))
                  .map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.employeeName} ({emp.employeeCode})
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700">
                Movement Remarks / Reason
              </label>
              <textarea
                rows={3}
                value={reassignForm.remarks}
                onChange={(e) =>
                  setReassignForm((prev) => ({ ...prev, remarks: e.target.value }))
                }
                placeholder="e.g., Reassigned from David to Srinivasan for onsite resolution..."
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 border-t pt-3">
              <button
                type="button"
                onClick={() => setReassignModalTicket(null)}
                className="rounded-md border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isReassigning || !reassignForm.newITResourceId}
                className="rounded-md bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isReassigning ? 'Reassigning...' : 'Confirm Reassign'}
              </button>
            </div>
          </form>
        )}
      </BaseModal>
    </>
  );
}
