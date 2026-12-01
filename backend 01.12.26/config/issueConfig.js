// config/issueConfig.js
module.exports = {
  ISSUE_TYPES: {
    IT_HARDWARE: {
      label: 'IT Hardware Issue',
      // We will query AssetTypes where assetTypeName is in this list:
      dbAssetTypesToFetch: ['Laptop', 'Desktop', 'Printer'], 
      // We will query EmployeeMasters where employeeName is in this list:
      dbAssigneesToFetch: ['David', 'Srinivasan'], 
    },
    IT_SOFTWARE: {
      label: 'IT Software Issue',
      // These don't exist in AssetTypes, so we can just hardcode them as strings:
      hardcodedAssetTypes: ['OS Problem', 'Antivirus', 'Wifi problem'],
      dbAssigneesToFetch: ['Nanthakumar', 'Vigneshkumar', 'Sathish', 'Hari'],
    },
    GENERAL_REQUIREMENT: {
      label: 'General Requirement',
      hardcodedAssetTypes: ['New Laptop', 'New Device', 'New Router'],
      dbAssigneesToFetch: ['Veeramani'],
    },
  },
};