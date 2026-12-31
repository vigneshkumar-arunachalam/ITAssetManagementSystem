// src/config/api.js
const API_BASE_URL = import.meta.env.VITE_API_URL || '/ASSETAPI/api';

export const API_URLS = {
  base: API_BASE_URL,
  employees: `${API_BASE_URL}/employees`,
  locations: `${API_BASE_URL}/locations`,
  departments: `${API_BASE_URL}/departments`,
  designations: `${API_BASE_URL}/designations`,
  employeesDropdown: `${API_BASE_URL}/employees/dropdown`,

  sendForgotPasswordOtp: `${API_BASE_URL}/forgot-password/send-otp`,
  resetPasswordWithOtp: `${API_BASE_URL}/forgot-password/reset`,



  //employees by empcode 
  getEmployeeByIdNew: (code) => `${API_BASE_URL}/employees/code/${code}`,


  // ✅ Asset master data endpoints - ADD THESE
  assetstatuses: `${API_BASE_URL}/assetstatuses`,
  assetconditions: `${API_BASE_URL}/assetconditions`,
  warrantystatuses: `${API_BASE_URL}/warrantystatuses`,

  spareDetails: `${API_BASE_URL}/spare-details`,



  // ✅ Make sure this is plural - "assettypes"
  assettypes: `${API_BASE_URL}/assettypes`,  // ✅ Correct

  // Asset endpoints
  assets: `${API_BASE_URL}/assets`,
  assetNextNumber: `${API_BASE_URL}/assets/next-number`,  // ✅ Add
  dashboardLookups: `${API_BASE_URL}/assets/dashboard/lookups`,
  dashboardMetrics: `${API_BASE_URL}/assets/dashboard/metrics`,
  getAssetReports: `${API_BASE_URL}/assets/getAssetsReportAll`, // download excel report

  assetTransfers: `${API_BASE_URL}/asset-transfers`,

  assetLog: `${API_BASE_URL}/asset-transfers/asset-log`,   // ✅ ADD THIS LINE

  login: `${API_BASE_URL}/login`,
  changePassword: `${API_BASE_URL}/change-password`,

  // ✅ Vendor endpoints (added)
  vendors: `${API_BASE_URL}/vendors`,
  vendorById: (id) => `${API_BASE_URL}/vendors/${id}`,                    // ✅ ADD
  vendorReactivate: (id) => `${API_BASE_URL}/vendors/${id}/reactivate`,  // ✅ ADD
  //asset by id
  getAssetById: (id) => `${API_BASE_URL}/getAssetById/${id}`,  // ✅ ADD
  //asset by employee code
  getAssetByEmployeeId: (employeeCode) => `${API_BASE_URL}/assets/employee/${employeeCode}`,  // ✅ ADD

  getTicketCategories: `${API_BASE_URL}/ticket-categories`,  // ✅ ADD
  getITResources: `${API_BASE_URL}/it-resources`,  // ✅ ADD
  getTicketSubCategories: `${API_BASE_URL}/ticket-subcategories`,  // ✅ ADD 
  getTicketIssueTypes: `${API_BASE_URL}/ticket-issue-types`,  // ✅ ADD 

  getpostSLAMasters: `${API_BASE_URL}/sla-masters`,  // ✅ ADD 
  getITResourceAll: `${API_BASE_URL}/it-resources`,  // ✅ ADD

  getSLADashboard: `${API_BASE_URL}/sla-dashboard`,

  reassignTicket: (id) => `${API_BASE_URL}/sla-masters/${id}/reassign`,  // ✅ ADD 










};

export default API_URLS;