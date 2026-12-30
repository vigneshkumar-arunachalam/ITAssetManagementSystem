INSERT INTO [dbo].[TicketCategoryMasters] 
  ([categoryName], [description], [isActive], [createdAt], [updatedAt])
VALUES
  ('Hardware', 'Physical device, laptop, monitor, or peripheral issues', 1, GETDATE(), GETDATE()),
  ('Software', 'OS, application, license, or installation issues', 1, GETDATE(), GETDATE()),
  ('General', 'General IT requests, access, or miscellaneous queries', 1, GETDATE(), GETDATE());

select * from [dbo].[TicketCategoryMasters];

INSERT INTO [dbo].[TicketSubCategoryMasters] 
  ([ticketCategoryId], [subCategoryName], [isActive], [createdAt], [updatedAt])
VALUES
  -- Hardware Types (ticketCategoryId = 1)
  (1, 'Laptop', 1, GETDATE(), GETDATE()),
  (1, 'Desktop', 1, GETDATE(), GETDATE()),
  (1, 'Printer', 1, GETDATE(), GETDATE()),
  (1, 'Barcode Scanner', 1, GETDATE(), GETDATE()),
  (1, 'HHT Device', 1, GETDATE(), GETDATE()),
  (1, 'Projector', 1, GETDATE(), GETDATE()),
  (1, 'Kodak Scanner', 1, GETDATE(), GETDATE()),
  (1, 'Server', 1, GETDATE(), GETDATE()),
  (1, 'CCTV', 1, GETDATE(), GETDATE()),
  (1, 'Biometric', 1, GETDATE(), GETDATE()),
  (1, 'Video Conference', 1, GETDATE(), GETDATE()),
  (1, 'UPS', 1, GETDATE(), GETDATE()),
  (1, 'Firewall', 1, GETDATE(), GETDATE()),
  (1, 'Thermal Printer', 1, GETDATE(), GETDATE()),
  (1, 'Hardware-Others', 1, GETDATE(), GETDATE()),

  -- Software Types (ticketCategoryId = 2)
  (2, 'WEBEX', 1, GETDATE(), GETDATE()),
  (2, 'Softlink', 1, GETDATE(), GETDATE()),
  (2, 'SAP', 1, GETDATE(), GETDATE()),
  (2, 'CRM', 1, GETDATE(), GETDATE()),
  (2, 'KT GPS', 1, GETDATE(), GETDATE()),
  (2, 'FT Sim Tracking', 1, GETDATE(), GETDATE()),
  (2, 'WMS', 1, GETDATE(), GETDATE()),
  (2, 'Software-Others', 1, GETDATE(), GETDATE());

    select * from [dbo].[TicketSubCategoryMasters];
    -- *******


    SELECT * FROM [dbo].[TicketIssueTypeMasters];

  -- *******Issue Type Masters

 

USE AssetFinalDB;
GO

INSERT INTO dbo.TicketIssueTypeMasters (
  ticketCategoryId,
  ticketSubCategoryId,
  issueTypeName,
  priority,
  isActive,
  createdAt,
  updatedAt,
  ITClosingDay,
  ITResourceId
)
VALUES
  (1, NULL, N'RAM Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 0, 6627),
  (1, NULL, N'SSD Issue', N'High', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Storage Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Power Adapter Issue', N'High', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Keyboard Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Mouse Issue', N'Low', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Monitor Display Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'HDMI issue', N'Low', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Wifi Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Cable Issue', N'Low', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'CMOS BIOS Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Network Issue', N'High', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, NULL, N'Other', N'Low', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, 1, N'Battery Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, 1, N'Charging Port Issue', N'High', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, 3, N'TONER Cartridge Issue', N'Low', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (1, 3, N'Printhead Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6627),
  (2, NULL, N'Report Issue', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 0, 6486),
  (2, NULL, N'Account Statement', N'Medium', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6486),
  (2, NULL, N'Login Issue', N'High', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6486),
  (2, NULL, N'Data Sync Issue', N'High', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6486),
  (2, NULL, N'Other', N'Low', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), 1, 6486);
GO

-- Verify all 22 rows inserted cleanly
SELECT * FROM dbo.TicketIssueTypeMasters ORDER BY id;
GO


 SELECT * FROM [dbo].[TicketIssueTypeMasters];

-- ******* Set david,srini,veeramani 3 IT Team Members as 'Admin' in SQL Server 22.12.2026 onwards query

USE AssetFinalDB;
GO
----- need to put in server for live below queries-------
-- 1. Set all employees to 'Employee'
UPDATE dbo.EmployeeMasters
SET role = 'Employee';

-- 2. Grant 'Admin' strictly to the 3 IT team members(veeramani,srinivasan,david)
UPDATE dbo.EmployeeMasters
SET role = 'Admin'
WHERE id IN (6627, 6363, 6480)
   OR employeeCode IN ('03022259', '03021065', '03021708');

-- 3. Verify the 3 Admin users
SELECT id, employeeCode, employeeName, username, role
FROM dbo.EmployeeMasters
WHERE role = 'Admin';
GO

----------

-- insert to ticket category master

INSERT INTO [dbo].[TicketCategoryMasters] 
  ([categoryName], [description], [isActive], [createdAt], [updatedAt])
VALUES
  ('Microsoft Office', 'Microsoft Office Products', 1, GETDATE(), GETDATE());

  ---- insert into sub categories old
INSERT INTO TicketSubCategoryMasters 
    (ticketCategoryId, subCategoryName, isActive, createdAt, updatedAt, ITResourceIds)
VALUES 
    (1, 'Dummy SubCategory', 1, SYSDATETIMEOFFSET(), SYSDATETIMEOFFSET(), '6601,6321');
--hari 6486
--vignesh  6662
--nantha 6576
--sathish 6540
--chandru 6547
--david 6627
--srinivas 6363
--parthiban 6530
--veeramani 6480

 ---- insert into sub categories new
  
  INSERT INTO [dbo].[TicketSubCategoryMasters] 
  ([ticketCategoryId], [subCategoryName], [isActive], [createdAt], [updatedAt],[ITResourceIds])
VALUES  (
  (2, 'Local Transport', 1, GETDATE(), GETDATE(),'6540'),
(2, 'Vendor Portal', 1, GETDATE(), GETDATE(),'6576'),
(2, 'AWS', 1, GETDATE(), GETDATE(),'6576'),
(2, 'CP Portal', 1, GETDATE(), GETDATE(),'6576'),
(2, 'HELPDESK', 1, GETDATE(), GETDATE(),'6662'),
(2, 'Asset Management System', 1, GETDATE(), GETDATE(),'6662'),
(2, 'Power BI', 1, GETDATE(), GETDATE(),'6547'),
(4, 'Outlook  Mail', 1, GETDATE(), GETDATE(),'6363,6627'),
(4, 'Teams', 1, GETDATE(), GETDATE(),'6363,6627'),
(4, 'Onedrive', 1, GETDATE(), GETDATE(),'6363,6627'),
(4, 'Microsoft office-others', 1, GETDATE(), GETDATE(),'6363,6627'),
);

------- delete query for clearing ticketIssueType masters
DELETE FROM TicketIssueTypeMasters;
------ insert into ticketIssueType master= software = webexpress
INSERT INTO TicketIssueTypeMasters 
    (ticketCategoryId, ticketSubCategoryId, issueTypeName, priority, isActive, createdAt, updatedAt, ITClosingDay, ITResourceId)
VALUES (
  (2, 16, 'Customer Rate not fetching', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Vendor Rate not fetching', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Master data not found', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Data Movement', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Add ODA Charges', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
  (2, 16, 'Add Pickup charges', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
  (2, 16, 'Add IE charges', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
  (2, 16, 'Add DD charges', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
  (2, 16, 'Add Loading/Unloading charges', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
  (2, 16, 'Data not found in In/Out scan', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Barcode scanning Issue', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Barcode print not working', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Barcode sticker not pasted', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
  (2, 16, 'Need Barcode series (UBI)', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Delivery issue in mobile app', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Slowness in Mobile app', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Slowness in Web app', 'High', 1, GETDATE(), GETDATE(), 1, 6486),
  (2, 16, 'Report not working', 'Low', 1, GETDATE(), GETDATE(), 3, 6486),
    (2, 16, 'Data not available in LS/MF', 'High', 1, GETDATE(), GETDATE(), 1, 6486),

  (2, 16, 'MR not generated', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
   (2, 16, 'Customer Invoice Not generated', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
    (2, 16, 'THC/PRS/DRS/LS/MF Cancel', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
     (2, 16, 'Docket Cancel', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),
      (2, 16, 'MR Cancel', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486),


);
    
