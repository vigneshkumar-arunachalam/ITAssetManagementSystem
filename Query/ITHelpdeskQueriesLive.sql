-- 1. Ticket Category Master
CREATE TABLE dbo.TicketCategoryMasters (
    id INT IDENTITY(1,1) PRIMARY KEY,
    categoryName NVARCHAR(100) NOT NULL,
    isActive BIT NOT NULL DEFAULT 1,
    createdAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    updatedAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET()
);

-- 2. Ticket Sub-Category Master
CREATE TABLE dbo.TicketSubCategoryMasters (
    id INT IDENTITY(1,1) PRIMARY KEY,
    ticketCategoryId INT NOT NULL,
    subCategoryName NVARCHAR(150) NOT NULL,
    ITResourceIds NVARCHAR(255) NULL,
    isActive BIT NOT NULL DEFAULT 1,
    createdAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    updatedAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT FK_SubCategory_Category FOREIGN KEY (ticketCategoryId)
        REFERENCES dbo.TicketCategoryMasters(id)
);

-- 3. Ticket Issue Type Master
CREATE TABLE dbo.TicketIssueTypeMasters (
    id INT IDENTITY(1,1) PRIMARY KEY,
    ticketCategoryId INT NOT NULL,
    ticketSubCategoryId INT NULL,
    issueTypeName NVARCHAR(200) NOT NULL,
    priority NVARCHAR(50) NULL,
    ITClosingDay INT NULL DEFAULT 0,
    ITResourceId INT NULL,
    isActive BIT NOT NULL DEFAULT 1,
    createdAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    updatedAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT FK_IssueType_Category FOREIGN KEY (ticketCategoryId)
        REFERENCES dbo.TicketCategoryMasters(id),
    CONSTRAINT FK_IssueType_SubCategory FOREIGN KEY (ticketSubCategoryId)
        REFERENCES dbo.TicketSubCategoryMasters(id),
    CONSTRAINT FK_IssueType_ITResource FOREIGN KEY (ITResourceId)
        REFERENCES dbo.EmployeeMasters(id)
);

-- 4. Main Helpdesk Ticket & SLA Table
CREATE TABLE dbo.SLAMasters (
    id INT IDENTITY(1,1) PRIMARY KEY,
    ticketNumber NVARCHAR(50) NULL,
    ticketTypeID INT NOT NULL,
    ticketSubCategoryId INT NULL,
    assetID NVARCHAR(100) NULL,
    issueTypeId INT NULL,
    otherIssueDescription NVARCHAR(500) NULL,
    locationId INT NULL,
    remark NVARCHAR(MAX) NULL,
    generalRequirement NVARCHAR(MAX) NULL,
    userPriorityId INT NULL,
    expectedClosingDate DATE NULL,
    ITPriorityId INT NULL,
    ITClosingDate DATE NULL,
    ITResourceId INT NULL,
    raisedBy INT NULL,
    status NVARCHAR(50) NOT NULL DEFAULT 'Open',
    KPIStatus NVARCHAR(50) NOT NULL DEFAULT 'Open',
    ITResourceDescription NVARCHAR(MAX) NULL,
    ITHeadDescription NVARCHAR(MAX) NULL,
    userDescription NVARCHAR(MAX) NULL,
    raiseConcern NVARCHAR(MAX) NULL,
    resolvedAt DATETIMEOFFSET NULL,
    closedAt DATETIMEOFFSET NULL,
    isActive BIT NOT NULL DEFAULT 1,
    createdAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    updatedAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT FK_SLA_Category FOREIGN KEY (ticketTypeID)
        REFERENCES dbo.TicketCategoryMasters(id),
    CONSTRAINT FK_SLA_SubCategory FOREIGN KEY (ticketSubCategoryId)
        REFERENCES dbo.TicketSubCategoryMasters(id),
    CONSTRAINT FK_SLA_IssueType FOREIGN KEY (issueTypeId)
        REFERENCES dbo.TicketIssueTypeMasters(id),
    CONSTRAINT FK_SLA_Location FOREIGN KEY (locationId)
        REFERENCES dbo.LocationMasters(id),
    CONSTRAINT FK_SLA_ITResource FOREIGN KEY (ITResourceId)
        REFERENCES dbo.EmployeeMasters(id),
    CONSTRAINT FK_SLA_RaisedBy FOREIGN KEY (raisedBy)
        REFERENCES dbo.EmployeeMasters(id)
);

-- 5. Ticket Movement, Reassignment & Remarks Audit Log
CREATE TABLE dbo.TicketActivityLogs (
    id INT IDENTITY(1,1) PRIMARY KEY,
    ticketId INT NOT NULL,
    actionBy INT NULL,
    actionRole NVARCHAR(50) NULL,
    statusSnapshot NVARCHAR(50) NULL,
    kpiSnapshot NVARCHAR(50) NULL,
    remarks NVARCHAR(MAX) NULL,
    createdAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    updatedAt DATETIMEOFFSET NOT NULL DEFAULT SYSDATETIMEOFFSET(),
    CONSTRAINT FK_ActivityLog_Ticket FOREIGN KEY (ticketId)
        REFERENCES dbo.SLAMasters(id),
    CONSTRAINT FK_ActivityLog_Actor FOREIGN KEY (actionBy)
        REFERENCES dbo.EmployeeMasters(id)
);

--1. Insert records into TicketCategoryMasters
INSERT INTO [dbo].[TicketCategoryMasters] 
  ([categoryName], [description], [isActive], [createdAt], [updatedAt])
VALUES
  ('Hardware', 'Physical device, laptop, monitor, or peripheral issues', 1, GETDATE(), GETDATE()),
  ('Software', 'OS, application, license, or installation issues', 1, GETDATE(), GETDATE()),
  ('General', 'General IT requests, access, or miscellaneous queries', 1, GETDATE(), GETDATE()),
  ('Microsoft Office', 'Microsoft Office Products',  1, GETDATE(), GETDATE());

  
--1. Insert records into TicketSubCategoryMasters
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
  (2, 'Software-Others', 1, GETDATE(), GETDATE()),
    (2, 'Local Transport', 1, GETDATE(), GETDATE(),'6540'),
    (2, 'Vendor Portal', 1, GETDATE(), GETDATE(),'6576'),
    (2, 'AWS', 1, GETDATE(), GETDATE(),'6576'),
    (2, 'CP Portal', 1, GETDATE(), GETDATE(),'6576'),
    (2, 'HELPDESK', 1, GETDATE(), GETDATE(),'6662'),
    (2, 'Asset Management System', 1, GETDATE(), GETDATE(),'6662'),
    (2, 'Power BI', 1, GETDATE(), GETDATE(),'6547'),
    -- Microsoft Office Types (ticketCategoryId = 4)
    (4, 'Outlook  Mail', 1, GETDATE(), GETDATE(),'6363,6627'),
    (4, 'Teams', 1, GETDATE(), GETDATE(),'6363,6627'),
    (4, 'Onedrive', 1, GETDATE(), GETDATE(),'6363,6627'),
    (4, 'Microsoft office-others', 1, GETDATE(), GETDATE(),'6363,6627');

--1. Insert records into TicketIssueTypeMasters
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
  (2, 16, 'MR Cancel', 'Medium', 1, GETDATE(), GETDATE(), 2, 6486)
);

-- Since this table is too long and have more than 500 records directly insert csv file 1.Right click database->task->import data->choose flat file as data source and choose csv and 
-- choose SQL server native client / Microsoft OLE DB Driver for SQL Server and click table mappings and append and run
-- Click properties->connection-> Select or enter server name=BQ5RKL3 and also give 
-- SQL Server Authentication from .env backend username=sa, password=Lcc@123,also give Trust Service Certificate
-- and select DB=AssetFinalDB click Edit Mappings... and check Drop and re-create destination table and test connection   

--- all above data are moved to temporary table called [TicketIssueTypeLive], then move data from TicketIssueTypeLive to TicketIssueTypeMasters



INSERT INTO [dbo].[TicketIssueTypeMasters] 
  ([ticketCategoryId], [ticketSubCategoryId], [issueTypeName], [priority], [isActive], [createdAt], [updatedAt], [ITClosingDay], [ITResourceId])
SELECT 
  CAST([ticketCategoryId] AS INT),
  TRY_CAST(NULLIF([ticketSubCategoryId], 'NULL') AS INT),
  [issueTypeName],
  [priority],
  1, -- Sets isActive = 1 (active)
  SYSDATETIMEOFFSET(),
  SYSDATETIMEOFFSET(),
  TRY_CAST([ITClosingDay] AS INT),
  [ITResourceId]
FROM [dbo].[TicketIssueTypeLive];