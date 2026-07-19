/* For our Database Schema 
we can format this later */

USE hawker_db;
GO

-- Taylon
CREATE TABLE Patrons
( 
    PatronID  int identity(1,1),
    PatronName    varchar(100)  not NULL,
    PatronContactNo  char(8)    NULL,
    PatronEmail    varchar(50)    not NULL,
    PatronPassword  varchar(100) Not Null,
    CONSTRAINT PK_Patrons PRIMARY KEY (PatronID),
    CONSTRAINT CHK_Patrons_PatronsEmail Check (PatronEmail Like '%@%'),
    CONSTRAINT CHK_Patrons_PatronPassword Check (LEN(PatronPassword) >= 8)
);
GO

CREATE UNIQUE INDEX UQ_Patrons_PatronEmail
ON dbo.Patrons(PatronEmail)
GO

CREATE TABLE Vendors
( 
    VendorID  int identity(1,1),
    VendorName    varchar(100)  not NULL,
    VendorContactNo  char(8)    not NULL,
    VendorEmail    varchar(50)    not NULL,
    VendorPassword  varchar(100) Not Null,
    CONSTRAINT PK_Vendors PRIMARY KEY (VendorID),
    CONSTRAINT CHK_Vendors_VendorEmail Check (VendorEmail Like '%@%'),
    CONSTRAINT CHK_Vendors_VendorPassword Check (LEN(VendorPassword) >= 8)
);
GO

CREATE UNIQUE INDEX UQ_Vendors_VendorEmail
ON dbo.Vendors(VendorEmail)
GO

Create Table PatronSettings (
    PatronId int Foreign Key Reference Patrons(PatronID),
)

Create Table VendorSettings (
    VendorId int Foreign Key Reference Vendors(VendorID),
)

Create Table Tokens (
    RefreshToken varchar(255) Not Null,
)
GO

-- Savion
CREATE TABLE dbo.Stall (
    StallID INT IDENTITY(1,1) PRIMARY KEY,
    StallName NVARCHAR(100) NOT NULL,
    Location NVARCHAR(255) NULL,
    IsActive BIT NOT NULL DEFAULT 1
);

CREATE TABLE dbo.MenuItem (
    MenuItemID INT IDENTITY(1,1) PRIMARY KEY,
    StallID INT NOT NULL FOREIGN KEY REFERENCES dbo.Stall(StallID),
    ItemName NVARCHAR(100) NOT NULL,
    Description NVARCHAR(255) NULL,
    Price DECIMAL(10,2) NOT NULL CHECK (Price >= 0),
    IsAvailable BIT NOT NULL DEFAULT 1
);

CREATE TABLE dbo.Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    PatronID INT NULL FOREIGN KEY REFERENCES dbo.Patron(PatronID),
    StallID INT NOT NULL FOREIGN KEY REFERENCES dbo.Stall(StallID),
    CustomerName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(255) NOT NULL,
    OrderStatus NVARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (OrderStatus IN ('Pending','Preparing','Ready','Completed','Cancelled')),
    TotalAmount DECIMAL(10,2) NOT NULL CHECK (TotalAmount >= 0),
    OrderDateTime DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.OrderItems (
    OrderItemID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL FOREIGN KEY REFERENCES dbo.Orders(OrderID),
    MenuItemID INT NOT NULL FOREIGN KEY REFERENCES dbo.MenuItem(MenuItemID),
    ItemName NVARCHAR(100) NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL CHECK (UnitPrice >= 0),
    Quantity INT NOT NULL CHECK (Quantity > 0),
    Subtotal DECIMAL(10,2) NOT NULL CHECK (Subtotal >= 0)
);

CREATE TABLE Patrons ( 
    PatronID  int identity(1,1),
    PatronName    varchar(100)  not NULL,
    PatronContactNo  char(8)    NULL,
    PatronEmail    varchar(50)    not NULL,
    PatronPassword  varchar(100) Not Null,
    CONSTRAINT PK_Patrons PRIMARY KEY (patronID),
    CONSTRAINT CHK_Patrons_patronsEmail Check (PatronEmail Like '%@%'),
    CONSTRAINT CHK_Patrons_patronPassword Check (LEN(patronPassword) >= 8)
);
GO

CREATE UNIQUE INDEX UQ_Patrons_patronEmail
ON dbo.Patrons(patronEmail)
WHERE patronEmail IS NOT NULL;
GO


// Populating the tables with data
INSERT INTO dbo.Stall (StallName, Location, IsActive) VALUES
('Tian Tian Chicken Rice', 'Maxwell Food Centre', 1),
('China Street Fritters', 'Maxwell Food Centre', 1),
('Zhen Zhen Porridge', 'Maxwell Food Centre', 1);
GO

INSERT INTO dbo.MenuItem (StallID, ItemName, Description, Price, IsAvailable) VALUES
(1, 'Steamed Chicken Rice (S)', NULL, 3.50, 1),
(1, 'Steamed Chicken Rice (M)', NULL, 4.00, 1),
(1, 'Steamed Chicken Rice (L)', NULL, 5.00, 1),
(1, 'Roasted Chicken Rice (S)', NULL, 3.50, 1),
(1, 'Roasted Chicken Rice (M)', NULL, 4.00, 1),
(1, 'Roasted Chicken Rice (L)', NULL, 5.00, 1),
(1, 'Lemon Chicken Rice (S)', NULL, 4.50, 1),
(1, 'Lemon Chicken Rice (M)', NULL, 5.00, 1),
(1, 'Lemon Chicken Rice (L)', NULL, 6.00, 1),
(1, 'Egg (Add-on)', NULL, 1.00, 1),
(1, 'Rice (Add-on)', NULL, 1.50, 1),
(1, 'Soup (Add-on)', NULL, 1.00, 1);

INSERT INTO dbo.MenuItem (StallID, ItemName, Description, Price, IsAvailable) VALUES
(2, 'Bee Hoon (S)', NULL, 1.20, 1),
(2, 'Bee Hoon (L)', NULL, 1.50, 1),
(2, 'Fried Egg', NULL, 1.20, 1),
(2, 'Bean Curd', NULL, 1.00, 1),
(2, 'Fishball', NULL, 0.50, 1),
(2, 'Sausage', NULL, 3.00, 1),
(2, 'Meat Roll (Ngoh Hiang)', NULL, 1.20, 1),
(2, 'Liver Roll', NULL, 1.20, 1);

INSERT INTO dbo.MenuItem (StallID, ItemName, Description, Price, IsAvailable) VALUES
(3, 'Plain Porridge', NULL, 3.50, 1),
(3, 'Century Egg and Pork Porridge', NULL, 5.00, 1),
(3, 'Chicken Porridge', NULL, 4.50, 1),
(3, 'Fish Porridge', NULL, 6.00, 1),
(3, 'Mixed Pork Porridge', NULL, 5.50, 1),
(3, 'Abalone Porridge', NULL, 10.00, 1),
(3, 'Seafood Porridge', NULL, 8.50, 1),
(3, 'Vegetable Porridge', NULL, 4.00, 1),
(3, 'Salted Egg Porridge', NULL, 5.50, 1),
(3, 'Pork Porridge', NULL, 4.00, 1);
GO

-- Passwords may not work because they are not hashed here so u can try the route manually 
INSERT INTO dbo.Patrons(PatronName, PatronContactNo, PatronEmail, PatronPassword)
Values
('Lorem Ipsum1',NULL,'testing123@email.com',12134412),
('Lorem Ipsum2',12987363,'testing223@testmail.com',12134412),
('Lorem Ipsum3',NULL,'testing323@freeemail.com',12134412),
('Lorem Ipsum4',21863131,'testing423@gg.com',12134412),
('Lorem Ipsum5',NULL,'testing123@wowie.com',12134412),

INSERT INTO dbo.Vendors(VendorName, VendorContactNo, VendorEmail, VendorPassword)
Values
('Lorem Ipsum1',NULL,'testing123@email.com',12134412),
('Lorem Ipsum2',12987363,'testing223@testmail.com',12134412),
('Lorem Ipsum3',NULL,'testing323@freeemail.com',12134412),
('Lorem Ipsum4',21863131,'testing423@gg.com',12134412),
('Lorem Ipsum5',NULL,'testing123@wowie.com',12134412),
