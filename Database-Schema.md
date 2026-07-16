For our Database Schema 
we can format this later

Savion
USE hawkerDB;
GO

/* Create tables */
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
    ImageURL NVARCHAR(255) NULL,
    IsAvailable BIT NOT NULL DEFAULT 1
);

CREATE TABLE dbo.Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    StallID INT NOT NULL FOREIGN KEY REFERENCES dbo.Stall(StallID),
    CustomerName NVARCHAR(100) NOT NULL,
    ContactNumber NVARCHAR(20) NOT NULL,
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

/* Input data into the tables */

INSERT INTO dbo.Stall (StallName, Location, ImageURL, IsActive) VALUES
('Tian Tian Chicken Rice', 'Maxwell Food Centre', NULL, 1),
('China Street Fritters', 'Maxwell Food Centre', NULL, 1),
('Zhen Zhen Porridge', 'Maxwell Food Centre', NULL, 1);
GO

INSERT INTO dbo.MenuItem (StallID, ItemName, Description, Price, ImageURL, IsAvailable) VALUES
(1, 'Steamed Chicken Rice (S)', NULL, 3.50, NULL, 1),
(1, 'Steamed Chicken Rice (M)', NULL, 4.00, NULL, 1),
(1, 'Steamed Chicken Rice (L)', NULL, 5.00, NULL, 1),
(1, 'Roasted Chicken Rice (S)', NULL, 3.50, NULL, 1),
(1, 'Roasted Chicken Rice (M)', NULL, 4.00, NULL, 1),
(1, 'Roasted Chicken Rice (L)', NULL, 5.00, NULL, 1),
(1, 'Lemon Chicken Rice (S)', NULL, 4.50, NULL, 1),
(1, 'Lemon Chicken Rice (M)', NULL, 5.00, NULL, 1),
(1, 'Lemon Chicken Rice (L)', NULL, 6.00, NULL, 1),
(1, 'Egg (Add-on)', NULL, 1.00, NULL, 1),
(1, 'Rice (Add-on)', NULL, 1.50, NULL, 1),
(1, 'Soup (Add-on)', NULL, 1.00, NULL, 1);

-- China Street Fritters (StallID 2)
INSERT INTO dbo.MenuItem (StallID, ItemName, Description, Price, ImageURL, IsAvailable) VALUES
(2, 'Bee Hoon (S)', NULL, 1.20, NULL, 1),
(2, 'Bee Hoon (L)', NULL, 1.50, NULL, 1),
(2, 'Fried Egg', NULL, 1.20, NULL, 1),
(2, 'Bean Curd', NULL, 1.00, NULL, 1),
(2, 'Fishball', NULL, 0.50, NULL, 1),
(2, 'Sausage', NULL, 3.00, NULL, 1),
(2, 'Meat Roll (Ngoh Hiang)', NULL, 1.20, NULL, 1),
(2, 'Liver Roll', NULL, 1.20, NULL, 1);

-- Zhen Zhen Porridge (StallID 3)
INSERT INTO dbo.MenuItem (StallID, ItemName, Description, Price, ImageURL, IsAvailable) VALUES
(3, 'Plain Porridge', NULL, 3.50, NULL, 1),
(3, 'Century Egg and Pork Porridge', NULL, 5.00, NULL, 1),
(3, 'Chicken Porridge', NULL, 4.50, NULL, 1),
(3, 'Fish Porridge', NULL, 6.00, NULL, 1),
(3, 'Mixed Pork Porridge', NULL, 5.50, NULL, 1),
(3, 'Abalone Porridge', NULL, 10.00, NULL, 1),
(3, 'Seafood Porridge', NULL, 8.50, NULL, 1),
(3, 'Vegetable Porridge', NULL, 4.00, NULL, 1),
(3, 'Salted Egg Porridge', NULL, 5.50, NULL, 1),
(3, 'Pork Porridge', NULL, 4.00, NULL, 1);

-- Order 1: Pending, single item — good for testing PUT (edit) and PUT /cancel
INSERT INTO dbo.Orders (StallID, CustomerName, ContactNumber, OrderStatus, TotalAmount) VALUES
(1, 'Alice Tan', '91234567', 'Pending', 8.00);

INSERT INTO dbo.OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(1, 1, 'Steamed Chicken Rice (S)', 3.50, 2, 7.00),
(1, 4, 'Egg (Add-on)', 1.00, 1, 1.00);

-- Order 2: Pending, multiple items from same stall — good for testing edit with recalculated total
INSERT INTO dbo.Orders (StallID, CustomerName, ContactNumber, OrderStatus, TotalAmount) VALUES
(2, 'Ben Koh', '92345678', 'Pending', 4.70);

INSERT INTO dbo.OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(2, 6, 'Bee Hoon (S)', 1.20, 1, 1.20),
(2, 7, 'Fried Egg', 1.20, 1, 1.20),
(2, 8, 'Fishball', 0.50, 1, 0.50),
(2, 9, 'Sausage', 3.00, 1, 3.00);

-- Wait, fix Order 2 total (1.20+1.20+0.50+3.00 = 5.90) — corrected below
UPDATE dbo.Orders SET TotalAmount = 5.90 WHERE OrderID = 2;

-- Order 3: Completed — good for testing that edit/cancel correctly return 409
INSERT INTO dbo.Orders (StallID, CustomerName, ContactNumber, OrderStatus, TotalAmount) VALUES
(3, 'Cheryl Lim', '93456789', 'Completed', 10.00);

INSERT INTO dbo.OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(3, 10, 'Plain Porridge', 3.50, 2, 7.00),
(3, 13, 'Abalone Porridge', 10.00, 0.3, 3.00);

-- Order 3 has a bad quantity (0.3), fix it: use whole quantities only, Quantity is INT
-- Corrected version:
DELETE FROM dbo.OrderItems WHERE OrderID = 3;
INSERT INTO dbo.OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(3, 10, 'Plain Porridge', 3.50, 2, 7.00),
(3, 12, 'Chicken Porridge', 4.50, 1, 4.50);
UPDATE dbo.Orders SET TotalAmount = 11.50 WHERE OrderID = 3;

-- Order 4: Cancelled — good for testing that GET/history still returns it correctly
INSERT INTO dbo.Orders (StallID, CustomerName, ContactNumber, OrderStatus, TotalAmount) VALUES
(1, 'Dylan Ng', '94567890', 'Cancelled', 5.00);

INSERT INTO dbo.OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(4, 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(4, 4, 'Egg (Add-on)', 1.00, 1, 1.00);
GO