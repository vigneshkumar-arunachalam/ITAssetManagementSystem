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


INSERT INTO [dbo].[TicketIssueTypeMasters] 
  ([ticketCategoryId], [issueTypeName], [isActive], [createdAt], [updatedAt])
VALUES
  -- Hardware Issue Types (from first image, ticketCategoryId = 1)
  (1, 'RAM Issue', 1, GETDATE(), GETDATE()),
  (1, 'Battery Issue', 1, GETDATE(), GETDATE()),
  (1, 'SSD Issue', 1, GETDATE(), GETDATE()),
  (1, 'Storage Issue', 1, GETDATE(), GETDATE()),
  (1, 'Power Adapter Issue', 1, GETDATE(), GETDATE()),
  (1, 'Charging Port Issue', 1, GETDATE(), GETDATE()),
  (1, 'Keyboard Issue', 1, GETDATE(), GETDATE()),
  (1, 'Mouse Issue', 1, GETDATE(), GETDATE()),
  (1, 'Monitor Display Issue', 1, GETDATE(), GETDATE()),
  (1, 'HDMI issue', 1, GETDATE(), GETDATE()),
  (1, 'Wifi Issue', 1, GETDATE(), GETDATE()),
  (1, 'Cable Issue', 1, GETDATE(), GETDATE()),
  (1, 'CMOS BIOS Issue', 1, GETDATE(), GETDATE()),
  (1, 'TONER Cartridge Issue', 1, GETDATE(), GETDATE()),
  (1, 'Printhead Issue', 1, GETDATE(), GETDATE()),
  (1, 'Network Issue', 1, GETDATE(), GETDATE()),
  (1, 'Other', 1, GETDATE(), GETDATE()),

  -- Software Issue Types (from second image, ticketCategoryId = 2)
  (2, 'Report Issue', 1, GETDATE(), GETDATE()),
  (2, 'Account Statement', 1, GETDATE(), GETDATE()),
  (2, 'Login Issue', 1, GETDATE(), GETDATE()),
  (2, 'Data Sync Issue', 1, GETDATE(), GETDATE()),
  (2, 'Other', 1, GETDATE(), GETDATE());
-- ***********
--  Update Your Database Table in SSMS
-- 1. Add the optional foreign key column
ALTER TABLE [dbo].[TicketIssueTypeMasters]
ADD [ticketSubCategoryId] INT NULL
FOREIGN KEY REFERENCES [dbo].[TicketSubCategoryMasters]([id]);

-- 2. Tag Printer-only issues so they ONLY show for Printer (id = 3)
UPDATE [dbo].[TicketIssueTypeMasters]
SET [ticketSubCategoryId] = 3
WHERE [issueTypeName] IN ('TONER Cartridge Issue', 'Printhead Issue');

-- *****************

ALTER TABLE [dbo].[TicketIssueTypeMasters]
ADD [ITClosingDay] INT NOT NULL DEFAULT 2;
GO

-- Set SLA days automatically based on priority
UPDATE [dbo].[TicketIssueTypeMasters]
SET [ITClosingDay] = CASE 
  WHEN [priority] = 'High' THEN 1
  WHEN [priority] = 'Medium' THEN 2
  WHEN [priority] = 'Low' THEN 3
  ELSE 2
END;

-- ********************************************


ALTER TABLE [dbo].[TicketIssueTypeMasters]
ADD [ITResourceId] INT NULL
FOREIGN KEY REFERENCES [dbo].[EmployeeMasters]([id]);
GO

-- Example: Assign default IT employees by category (replace IDs as needed)
UPDATE [dbo].[TicketIssueTypeMasters]
SET [ITResourceId] = 6627 -- Vigneshkumar A (Hardware default)
WHERE [ticketCategoryId] = 1;

UPDATE [dbo].[TicketIssueTypeMasters]
SET [ITResourceId] = 6486 -- Harikrishna Manivelu (Software default)
WHERE [ticketCategoryId] = 2;


-- *************************

SELECT id, employeeName, employeeCode
FROM [dbo].[EmployeeMasters]
WHERE departmentId = 97;

-- *************************
USE [AssetFinalDB];
GO

-- Ensure ITResourceIds column exists as NVARCHAR(100)
IF COL_LENGTH('dbo.TicketSubCategoryMasters', 'ITResourceIds') IS NULL
BEGIN
    ALTER TABLE [dbo].[TicketSubCategoryMasters]
    ADD [ITResourceIds] NVARCHAR(100) NULL;
END
GO

-- 1. WEBEX -> Hari (6486) & Nantha (6576)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6486,6576'
WHERE subCategoryName = 'WEBEX';

-- 2. Softlink -> Parthiban (6530)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6530'
WHERE subCategoryName = 'Softlink';

-- 3. SAP -> Sathish (6540) & Parthiban (6530)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6540,6530'
WHERE subCategoryName = 'SAP';

-- 4 & 5. KT GPS & FT Sim Tracking -> Chandru (6547)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6547'
WHERE subCategoryName IN ('KT GPS', 'FT Sim Tracking');

-- 6. WMS -> Parthiban / Parthi (6530)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6530'
WHERE subCategoryName = 'WMS';

-- 7. CRM -> Vignesh (6662)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6662'
WHERE subCategoryName = 'CRM';

-- 8. Biometric (Hardware) -> David (6627)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6627'
WHERE subCategoryName = 'Biometric';

-- 9. Others (Software) -> Nantha (6576)
UPDATE [dbo].[TicketSubCategoryMasters]
SET [ITResourceIds] = '6576'
WHERE ticketCategoryId = 2 AND subCategoryName IN ('Other', 'Others');

-- *************


USE [AssetFinalDB];
GO

CREATE TABLE [dbo].[SLAMasters] (
  [id] INT IDENTITY(1,1) PRIMARY KEY,
  [ticketTypeID] INT NOT NULL FOREIGN KEY REFERENCES [dbo].[TicketCategoryMasters]([id]),
  [ticketSubCategoryId] INT NULL FOREIGN KEY REFERENCES [dbo].[TicketSubCategoryMasters]([id]),
  [assetID] NVARCHAR(100) NULL,
  [issueTypeId] INT NULL FOREIGN KEY REFERENCES [dbo].[TicketIssueTypeMasters]([id]),
  [otherIssueDescription] NVARCHAR(500) NULL,
  [locationId] INT NULL,
  [remark] NVARCHAR(MAX) NULL,
  [userPriorityId] INT NULL,
  [expectedClosingDate] DATE NULL,
  [ITPriorityId] INT NULL,
  [ITClosingDate] DATE NULL,
  [ITResourceId] INT NULL FOREIGN KEY REFERENCES [dbo].[EmployeeMasters]([id]),
  [generalRequirement] NVARCHAR(MAX) NULL,
  [status] NVARCHAR(50) NOT NULL DEFAULT 'Open',
  [isActive] BIT NOT NULL DEFAULT 1,
  [createdAt] DATETIMEOFFSET NOT NULL DEFAULT GETDATE(),
  [updatedAt] DATETIMEOFFSET NOT NULL DEFAULT GETDATE()
);


-- *************


