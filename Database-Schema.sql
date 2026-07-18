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
INSERT INTO dbo.Stall (StallID, StallName, Location, IsActive) VALUES

--Maxwell Food Centre--
(1, 'Tian Tian Chicken Rice', 'Maxwell Food Centre', 1),
(2, 'China Street Fritters', 'Maxwell Food Centre', 1),
(3, 'Zhen Zhen Porridge', 'Maxwell Food Centre', 1);
(4, 'Fried Kway Teow', 'Maxwell Food Centre', 1),
(5, 'Selera Rasa Nasi Lemak', 'Maxwell Food Centre', 1),
(6, 'Maxwell Indian Muslim Food', 'Maxwell Food Centre', 1),
(7, 'Fresh Sugar Cane Juice', 'Maxwell Food Centre', 1),
(8, 'Hot and Cold Desserts', 'Maxwell Food Centre', 1),
(9, 'Roasted Delights', 'Maxwell Food Centre', 1),

--Lau Pa Sat--
(10, 'Satay Street', 'Lau Pa Sat', 1),
(11, 'Thunder Tea Rice', 'Lau Pa Sat', 1),
(12, 'Butter & Cream', 'Lau Pa Sat', 1),
(13, 'Golden Shoe Hokkien Mee', 'Lau Pa Sat', 1),
(14, 'Ipoh Hainanese Chicken Rice', 'Lau Pa Sat', 1),
(15, 'Swatow Bai Le Teochew Braised Duck', 'Lau Pa Sat', 1),
(16, 'Teh Tarik', 'Lau Pa Sat', 1),
(17, 'Partea Express', 'Lau Pa Sat', 1),
(18, 'Briyani Point Indian Food', 'Lau Pa Sat', 1),

-- Chinatown Complex
(19, 'Liao Fan Hawker Chan', 'Chinatown Complex', 1),
(20, 'Lian He Ben Ji Claypot', 'Chinatown Complex', 1),
(21, 'Aziz Jaffar Muslim Food', 'Chinatown Complex', 1),
(22, 'Old Amoy Chendol', 'Chinatown Complex', 1),
(23, 'The 1950s Coffee', 'Chinatown Complex', 1),
(24, 'You Fu Fried Hokkien Prawn Noodle', 'Chinatown Complex', 1),
(25, 'Shanghai Fried Xiao Long Bao', 'Chinatown Complex', 1),
(26, 'Ann Chin Popiah', 'Chinatown Complex', 1),
(27, 'Jiakali', 'Chinatown Complex', 1); 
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

<<<<<<< Updated upstream:Database-Schema.md
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Wei Ling Tan', 'weiling.tan@gmail.com', 'Pending', 6.00, DATEADD(MINUTE, -10, GETDATE()));

INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(1, 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(1, 10, 'Egg (Add-on)', 1.00, 1, 1.00),
(1, 12, 'Soup (Add-on)', 1.00, 1, 1.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Marcus Lim', 'marcus.lim@outlook.com', 'Completed', 5.70, DATEADD(HOUR, -3, GETDATE()));


INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(2, 13, 'Bee Hoon (S)', 1.20, 1, 1.20),
(2, 17, 'Fishball', 0.50, 3, 1.50),
(2, 18, 'Sausage', 3.00, 1, 3.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Aisyah Rahman', 'aisyah.rahman@yahoo.com', 'Cancelled', 9.50, DATEADD(DAY, -1, GETDATE()));

INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(3, 23, 'Chicken Porridge', 4.50, 1, 4.50),
(3, 22, 'Century Egg and Pork Porridge', 5.00, 1, 5.00);
=======
INSERT INTO Orders (StallID, CustomerName, ContactNumber, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Wei Ling Tan', '91234567', 'Pending', 12.50, DATEADD(MINUTE, -10, GETDATE()));

INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(1, 2, 'Steamed Chicken Rice (M)', 4.00, 2, 8.00),
(1, 5, 'Egg (Add-on)', 1.00, 2, 2.00),
(1, 6, 'Soup (Add-on)', 1.00, 2, 2.00);


INSERT INTO Orders (StallID, CustomerName, ContactNumber, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Marcus Lim', '98765432', 'Completed', 5.90, DATEADD(HOUR, -3, GETDATE()));

INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(2, 7, 'Bee Hoon (S)', 1.20, 1, 1.20),
(2, 9, 'Fishball', 0.50, 3, 1.50),
(2, 10, 'Sausage', 3.00, 1, 3.00);


INSERT INTO Orders (StallID, CustomerName, ContactNumber, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Aisyah Rahman', '87654321', 'Cancelled', 9.50, DATEADD(DAY, -1, GETDATE()));

INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(3, 13, 'Chicken Porridge', 4.50, 1, 4.50),
(3, 12, 'Century Egg and Pork Porridge', 5.00, 1, 5.00);
>>>>>>> Stashed changes:Database-Schema.sql
