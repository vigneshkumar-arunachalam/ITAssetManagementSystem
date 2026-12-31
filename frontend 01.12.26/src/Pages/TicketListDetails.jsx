import { useEffect, useState } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import API_URLS from '../config/api';
import './TicketListDetails.css';

import HelpdeskHeaderFilters from '../Components/helpdesk/HelpdeskHeaderFilters';
import TicketTable from '../Components/helpdesk/TicketTable';
import TicketModals from '../Components/helpdesk/TicketModals';
import {
  IT_HEAD_ID,
  priorityNameToId,
  categoryNameToId,
  calculateKPIStatus,
  EXPORT_COLUMNS,
} from '../Components/helpdesk/helpdeskUtils';
import { showAlert } from '../utils/swalService';

export default function TicketListDetails() {
  const loggedInId = String(localStorage.getItem('employeeID') || '');
  const userRole = (localStorage.getItem('role') || 'Employee').trim().toLowerCase();
  const isITHead = loggedInId === IT_HEAD_ID;
  const isAdmin = userRole === 'admin';

  const [isITDept, setIsITDept] = useState(isITHead || isAdmin);
  const [itStaffList, setItStaffList] = useState([]);
  const canSeeAllTabs = isITHead || isITDept || isAdmin;

  // 'my' = raisedBy | 'all' = ITResourceId (assigned to me) | 'others' = ITResourceId <> me
  const [activeTab, setActiveTab] = useState('my');

  // Filter & Export States
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [kpiStatusFilter, setKpiStatusFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  // Pagination & Summary States
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [summaryCounts, setSummaryCounts] = useState({
    ticketStatus: { open: 0, inProgress: 0, resolved: 0, closed: 0, concern: 0 },
    kpiStatus: { open: 0, onTime: 0, delayed: 0 },
  });

  // Table Data States
  const [ticketList, setTicketList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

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
    actionType: 'Closed',
    comment: '',
  });

  // Modal 5: View-Only Ticket Details
  const [viewModalTicket, setViewModalTicket] = useState(null);

  // Modal 6: Reassign Ticket (Others Ticket tab)
  const [reassignModalTicket, setReassignModalTicket] = useState(null);
  const [reassignForm, setReassignForm] = useState({
    newITResourceId: '',
    remarks: '',
  });
  const [isReassigning, setIsReassigning] = useState(false);

  // Load IT Department Staff (for tab access & Reassign dropdown)
  useEffect(() => {
    if (!loggedInId) return;
    axios
      .get(API_URLS.getITResourceAll)
      .then((res) => {
        const itStaff = res.data?.data || [];
       // console.log("itStaff", itStaff)
        setItStaffList(itStaff);
        if (itStaff.some((emp) => String(emp.id) === loggedInId)) {
          setIsITDept(true);
        }

        // Keep only real Filtered IT staff (exclude IT Stock, Scrap, Common/No User accounts)
        const filteredItStaff = itStaff.filter((emp) => {
          const code = String(emp.employeeCode || '').trim();
          const email = String(emp.email || '').toLowerCase();
          return code.startsWith('030') && email.endsWith('@cacplglobal.com');
        });
       // console.log("filtered It Staff", filteredItStaff)
        setItStaffList(filteredItStaff);

      })
      .catch((err) => console.error('Error checking IT department:', err));
  }, [loggedInId]);

  // Fetch Tickets with Queue Scope + Filters + Pagination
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
            kpiStatus: kpiStatusFilter !== 'All' ? kpiStatusFilter : undefined,
            employeeId: loggedInId || undefined,
            queueScope: !canSeeAllTabs ? 'my' : activeTab === 'all' ? 'assigned' : activeTab,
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
  }, [
    currentPage,
    limit,
    search,
    categoryFilter,
    priorityFilter,
    fromDate,
    toDate,
    statusFilter,
    kpiStatusFilter,
    refreshTrigger,
    activeTab,
    canSeeAllTabs,
    loggedInId,
  ]);

  // Excel Report Export (respects active tab & filters)
  const handleExportExcel = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const response = await axios.get(API_URLS.getpostSLAMasters, {
        params: {
          isExport: 'true',
          search: search.trim() || undefined,
          ticketTypeID: categoryFilter !== 'All' ? categoryNameToId[categoryFilter] : undefined,
          priority: priorityFilter !== 'All' ? priorityNameToId[priorityFilter] : undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
          kpiStatus: kpiStatusFilter !== 'All' ? kpiStatusFilter : undefined,
          employeeId: loggedInId || undefined,
          queueScope: !canSeeAllTabs ? 'my' : activeTab === 'all' ? 'assigned' : activeTab,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
        },
      });

      const exportData = response.data?.data ?? [];
      if (!Array.isArray(exportData) || exportData.length === 0) {
        showAlert.warning('No tickets available to export for the selected filters.');
        return;
      }

      const activeCols = EXPORT_COLUMNS.filter((c) => c.defaultSelected !== false);
      const rows = exportData.map((ticket, idx) => {
        const row = {};
        activeCols.forEach((col) => {
          row[col.label] = col.getValue(ticket, idx);
        });
        return row;
      });

      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(rows);
      worksheet['!cols'] = activeCols.map((col) => ({ wch: Math.max(col.label.length + 5, 16) }));
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Helpdesk_Tickets');
      XLSX.writeFile(workbook, `Helpdesk_Report_${activeTab}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (err) {
      console.error('Export failed:', err);
      showAlert.warning('Failed to export Helpdesk report.');

    } finally {
      setIsExporting(false);
    }
  };
  // ================= MODAL OPENERS & SUBMIT HANDLERS =================

  // Modal 1: Status Change
  const openStatusModal = (ticket) => {
    setStatusModalTicket(ticket);
    setStatusForm({
      status: ticket.status || 'Open',
      ITResourceDescription: ticket.ITResourceDescription || '',
      KPIStatus: ticket.KPIStatus || calculateKPIStatus(ticket.status, ticket.ITClosingDate),
    });
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusModalTicket) return;
    try {
      await axios.put(`${API_URLS.getpostSLAMasters}/${statusModalTicket.id}`, {
        ...statusForm,
        updatedBy: Number(loggedInId),
        actionRole: localStorage.getItem('role') || 'IT',
      });
      setStatusModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      showAlert.error(err.response?.data?.message || 'Failed to update ticket status.');
    }
  };

  // Modal 2: IT Head Approval
  const openApproveModal = (ticket) => {
    setApproveModalTicket(ticket);
    setApproveForm({
      ITHeadDescription: ticket.ITHeadDescription || '',
      KPIStatus: ticket.KPIStatus || 'On-time',
    });
  };

  const handleApproveSubmit = async (e) => {
    e.preventDefault();
    if (!approveModalTicket) return;
    try {
      await axios.put(`${API_URLS.getpostSLAMasters}/${approveModalTicket.id}`, {
        ...approveForm,
        approvedBy: Number(loggedInId),
        actionRole: 'IT Head',
      });
      setApproveModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      showAlert.error(err.response?.data?.message || 'Failed to submit IT Head approval.');
    }
  };

  // Modal 3: Delete Ticket
  const openDeleteModal = (ticket) => {
    setDeleteModalTicket(ticket);
    setDeleteRemark('');
  };

  const handleDeleteSubmit = async (e) => {
    e.preventDefault();
    if (!deleteModalTicket) return;
    try {
      await axios.delete(`${API_URLS.getpostSLAMasters}/${deleteModalTicket.id}`, {
        data: {
          remark: deleteRemark.trim(),
          deletedBy: Number(loggedInId),
        },
      });
      setDeleteModalTicket(null);
      setDeleteRemark('');
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      showAlert.errorlert(err.response?.data?.message || 'Failed to delete ticket.');
    }
  };

  // Modal 4: User Close / Raise Concern
  const openUserCloseModal = (ticket) => {
    setUserCloseModalTicket(ticket);
    setUserCloseForm({
      actionType: 'Closed',
      comment: '',
    });
  };

  const handleUserCloseSubmit = async (e) => {
    e.preventDefault();
    if (!userCloseModalTicket) return;
    try {
      await axios.put(`${API_URLS.getpostSLAMasters}/${userCloseModalTicket.id}`, {
        status: userCloseForm.actionType === 'Closed' ? 'Closed' : 'Concern',
        userDescription: userCloseForm.actionType === 'Closed' ? userCloseForm.comment.trim() : undefined,
        raiseConcern: userCloseForm.actionType !== 'Closed' ? userCloseForm.comment.trim() : undefined,
        updatedBy: Number(loggedInId),
        actionRole: 'Employee',
      });
      setUserCloseModalTicket(null);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      showAlert.error(err.response?.data?.message || 'Failed to update ticket confirmation.');
    }
  };

  // Modal 6: Reassign Ticket (Others Ticket tab)
  const openReassignModal = (ticket) => {
    setReassignModalTicket(ticket);
    setReassignForm({
      newITResourceId: '',
      remarks: '',
    });
  };

  const handleConfirmReassign = async (e) => {
    e.preventDefault();
    if (!reassignModalTicket || !reassignForm.newITResourceId || isReassigning) return;

    setIsReassigning(true);
    try {
      await axios.put(API_URLS.reassignTicket(reassignModalTicket.id), {
        newITResourceId: Number(reassignForm.newITResourceId),
        reassignedBy: Number(loggedInId),
        actionRole: localStorage.getItem('role') || 'Admin',
        remarks: reassignForm.remarks.trim(),
      });

      setReassignModalTicket(null);
      setReassignForm({ newITResourceId: '', remarks: '' });
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      showAlert.error(err.response?.data?.message || 'Failed to reassign ticket.');
    } finally {
      setIsReassigning(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <HelpdeskHeaderFilters
        totalRecords={totalRecords}
        summaryCounts={summaryCounts}
        canSeeAllTabs={canSeeAllTabs}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        search={search}
        setSearch={setSearch}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        kpiStatusFilter={kpiStatusFilter}
        setKpiStatusFilter={setKpiStatusFilter}
        fromDate={fromDate}
        setFromDate={setFromDate}
        toDate={toDate}
        setToDate={setToDate}
        setCurrentPage={setCurrentPage}
        handleExportExcel={handleExportExcel}
        isExporting={isExporting}
      />

      <TicketTable
        ticketList={ticketList}
        loading={loading}
        error={error}
        loggedInId={loggedInId}
        isITHead={isITHead}
        canSeeAllTabs={canSeeAllTabs}
        activeTab={activeTab}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        limit={limit}
        setLimit={setLimit}
        totalPages={totalPages}
        totalRecords={totalRecords}
        onViewTicket={setViewModalTicket}
        onOpenReassignModal={openReassignModal}
        onOpenStatusModal={openStatusModal}
        onOpenApproveModal={openApproveModal}
        onOpenUserCloseModal={openUserCloseModal}
        onOpenDeleteModal={openDeleteModal}
      />

      <TicketModals
        statusModalTicket={statusModalTicket}
        setStatusModalTicket={setStatusModalTicket}
        statusForm={statusForm}
        setStatusForm={setStatusForm}
        handleStatusSubmit={handleStatusSubmit}
        approveModalTicket={approveModalTicket}
        setApproveModalTicket={setApproveModalTicket}
        approveForm={approveForm}
        setApproveForm={setApproveForm}
        handleApproveSubmit={handleApproveSubmit}
        deleteModalTicket={deleteModalTicket}
        setDeleteModalTicket={setDeleteModalTicket}
        deleteRemark={deleteRemark}
        setDeleteRemark={setDeleteRemark}
        handleDeleteSubmit={handleDeleteSubmit}
        userCloseModalTicket={userCloseModalTicket}
        setUserCloseModalTicket={setUserCloseModalTicket}
        userCloseForm={userCloseForm}
        setUserCloseForm={setUserCloseForm}
        handleUserCloseSubmit={handleUserCloseSubmit}
        viewModalTicket={viewModalTicket}
        setViewModalTicket={setViewModalTicket}
        reassignModalTicket={reassignModalTicket}
        setReassignModalTicket={setReassignModalTicket}
        reassignForm={reassignForm}
        setReassignForm={setReassignForm}
        handleConfirmReassign={handleConfirmReassign}
        isReassigning={isReassigning}
        itStaffList={itStaffList}
      />
    </div>
  );
}
