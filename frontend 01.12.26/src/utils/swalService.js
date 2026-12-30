let externalTrigger = null;

export const registerAlertTrigger = (fn) => {
  externalTrigger = fn;
  return () => {
    externalTrigger = null;
  };
};

export const showAlert = {
  success: (message, title = 'Success!', timer = 2000) =>
    externalTrigger?.({ open: true, type: 'success', title, message, isConfirm: false, timer }),
  error: (message, title = 'Error!') =>
    externalTrigger?.({ open: true, type: 'error', title, message, isConfirm: false, timer: 0 }),
  warning: (message, title = 'Warning') =>
    externalTrigger?.({ open: true, type: 'warning', title, message, isConfirm: false, timer: 0 }),
  info: (message, title = 'Notice') =>
    externalTrigger?.({ open: true, type: 'info', title, message, isConfirm: false, timer: 0 }),
};

export const showConfirm = (message, title = 'Are you sure?', confirmText = 'Yes, Proceed') =>
  new Promise((resolve) => {
    externalTrigger?.({
      open: true,
      type: 'warning',
      title,
      message,
      isConfirm: true,
      confirmText,
      timer: 0,
      resolve,
    });
  });

  export const showBatchResult = (label, successCount, failCount = 0, details = '') => {
  let msg = `${successCount} ${label}(s) created${failCount ? `, ${failCount} failed` : ''}.`;
  if (details) msg += `\n\n${details}`;

  if (failCount > 0 && successCount > 0) {
    showAlert.warning(msg, `Partial ${label}`);
  } else if (failCount > 0) {
    showAlert.error(msg, `${label} Failed`);
  } else {
    showAlert.success(msg);
  }
};



//    Success examples:
// showAlert.success(isEditing ? 'Ticket updated successfully!' : 'Ticket created successfully!');
// showAlert.success('Ticket reassigned successfully!');
// showAlert.success('Ticket status updated!');

//  Error examples:
// showAlert.error(requestError.response?.data?.message || requestError.message || 'Error saving ticket.');
// showAlert.error('Failed to load dropdown data. Please check console for details.');