import SearchableIssueTypeSelect from './SearchableIssueTypeSelect';

export default function TicketFormFields({
  formData,
  setFormData,
  ticketCategories,
  subCategoryList,
  issueTypeList,
  locations,
  userpriority,
  filteredITResources,
  itResourceList,
  allEmployeesList,
  defaultHardwareLeadByLocation,
  generalCategoryBool,
  categoryBool,
  hardwareCategoryBool,
  lapDeskFlag,
  SLAFlag,
  otherSelectedIssueBool,
  isEditing,
  handleCategoryChange,
  handleSubCategoryChange,
  handleIssueTypeChange,
  handleAssetIDChange,
}) {
  return (
    <div className="ct-section">
      <h2 className="ct-section-title">Ticket Information</h2>
      <div className="ct-grid">
        {/* Category */}
        <div className="ct-form-group">
          <label className="ct-label">
            Category <span className="ct-mandat">*</span>
          </label>
          <select
            name="ticketTypeID"
            value={formData.ticketTypeID}
            onChange={handleCategoryChange}
            className="ct-select"
            required
          >
            <option value="">Select Ticket Type</option>
            {ticketCategories.map((type) => (
              <option key={type.id} value={type.id}>
                {type.categoryName}
              </option>
            ))}
          </select>
        </div>

        {/* Sub Category */}
        {subCategoryList.length > 0 && generalCategoryBool === false && (
          <div className="ct-form-group">
            <label className="ct-label">
              Sub Category <span className="ct-mandat">*</span>
            </label>
            <select
              className="ct-select"
              value={formData.ticketSubCategoryId || ''}
              onChange={handleSubCategoryChange}
            >
              <option value="">Select Type</option>
              {subCategoryList.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.subCategoryName}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Asset ID (Hardware Laptop/Desktop) */}
        {hardwareCategoryBool === true && generalCategoryBool === false && lapDeskFlag === true && (
          <div className="ct-form-group">
            <label className="ct-label">ASSETID</label>
            <input
              type="text"
              name="assetID"
              value={formData.assetID}
              onChange={handleAssetIDChange}
              className="ct-input"
            />
          </div>
        )}

        {/* Issue Type (Autocomplete Search Dropdown) */}
        {issueTypeList.length > 0 && generalCategoryBool === false && (
          <div className="ct-form-group">
            <label className="ct-label">
              Issue Type<span className="ct-mandat">*</span>
            </label>
            <SearchableIssueTypeSelect
              options={issueTypeList}
              value={formData.issueTypeId || ''}
              onChange={handleIssueTypeChange}
              placeholder="Type to search Issue Type..."
              inputClassName="ct-input w-full pr-14"
            />
          </div>
        )}

        {/* Other Issue Description */}
        {otherSelectedIssueBool === true && generalCategoryBool === false && (
          <div className="ct-form-group">
            <label className="ct-label">Others Issue-Detail</label>
            <input
              type="text"
              name="otherIssueDescription"
              value={formData.otherIssueDescription}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  otherIssueDescription: e.target.value,
                }))
              }
              className="ct-input"
              placeholder="Enter Asset Type Description"
            />
          </div>
        )}
                {/* Location */}
        {generalCategoryBool === false && (
          <div className="ct-form-group">
            <label className="ct-label">
              Location<span className="ct-mandat">*</span>
            </label>
            <select
              name="locationId"
              value={formData.locationId}
              onChange={(event) => {
                const locationId = event.target.value;
                setFormData((previous) => ({
                  ...previous,
                  locationId,
                  ...(previous.ticketTypeID === '1'
                    ? {
                        ITResourceId: defaultHardwareLeadByLocation[locationId] || '6627',
                      }
                    : {}),
                }));
              }}
              className="ct-select"
              required
            >
              <option value="">Select Location</option>
              {locations.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.locationName}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Remarks */}
        {generalCategoryBool === false && (
          <div className="ct-form-group">
            <label className="ct-label">
              Remarks<span className="ct-mandat">*</span>
            </label>
            <input
              type="text"
              name="remark"
              value={formData.remark}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  remark: e.target.value,
                }))
              }
              className="ct-input"
              placeholder="Enter Issue Subject"
            />
          </div>
        )}

        {/* SLA Priority */}
        {generalCategoryBool === false && categoryBool === true && SLAFlag === true && (
          <div className="ct-form-group">
            <label className="ct-label">SLA-Priority</label>
            <select
              name="ITPriorityId"
              value={formData.ITPriorityId}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  ITPriorityId: e.target.value,
                }))
              }
              disabled
              className="ct-select"
              required
            >
              <option value="">Select IT Priority</option>
              {userpriority.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* SLA Closing Date */}
        {generalCategoryBool === false && categoryBool === true && SLAFlag === true && (
          <div className="ct-form-group">
            <label className="ct-label">SLA-Closing Date</label>
            <input
              type="date"
              name="ITClosingDate"
              value={formData.ITClosingDate}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  ITClosingDate: e.target.value,
                }))
              }
              disabled
              className="ct-input"
            />
          </div>
        )}

        {/* IT Resource (Always includes auto-assigned Issue Type engineer even if outside sub-category list) */}
        {generalCategoryBool === false && categoryBool === true && SLAFlag === true && (
          <div className="ct-form-group">
            <label className="ct-label">IT Resource</label>
            <select
              name="ITResourceId"
              value={String(formData.ITResourceId || '')}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  ITResourceId: e.target.value,
                }))
              }
              className="ct-select"
            >
              <option value="">Select IT Resource</option>
              {(() => {
                const baseList = Array.isArray(filteredITResources) ? filteredITResources : [];
                const assignedId = String(formData.ITResourceId || '');
                const hasAssigned =
                  !assignedId || baseList.some((emp) => String(emp.id) === assignedId);
                const extraEmp = !hasAssigned
                  ? (Array.isArray(itResourceList)
                      ? itResourceList.find((emp) => String(emp.id) === assignedId)
                      : null) ||
                    (Array.isArray(allEmployeesList)
                      ? allEmployeesList.find((emp) => String(emp.id) === assignedId)
                      : null)
                  : null;
                const optionsToRender = extraEmp ? [extraEmp, ...baseList] : baseList;

                return optionsToRender.map((emp) => (
                  <option key={emp.id} value={String(emp.id)}>
                    {emp.employeeName}({emp.employeeCode})
                  </option>
                ));
              })()}
            </select>
          </div>
        )}

        {/* General Category Requirement */}
        {generalCategoryBool === true && (
          <div className="ct-form-group">
            <label className="ct-label">
              Requirement <span className="ct-mandat">*</span>
            </label>
            <textarea
              name="generalRequirement"
              value={formData.generalRequirement}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  generalRequirement: e.target.value,
                }))
              }
              className="ct-textarea"
              rows="3"
              placeholder="Any detail..."
            />
          </div>
        )}

        {/* Status (Edit mode only) */}
        {isEditing && (
          <div className="ct-form-group">
            <label className="ct-label">Status</label>
            <select
              name="status"
              value={formData.status || 'Open'}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  status: event.target.value,
                }))
              }
              className="ct-select"
            >
              {['Open', 'In Progress', 'Resolved', 'Closed'].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

