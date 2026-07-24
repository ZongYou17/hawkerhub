USE hawker_db;
GO

-- Drop all tables in reverse dependency order (for re-runnability)
DROP TABLE IF EXISTS dbo.Feedback;
DROP TABLE IF EXISTS dbo.HygieneGrade;
DROP TABLE IF EXISTS dbo.Inspection;
DROP TABLE IF EXISTS dbo.RentalAgreement;
DROP TABLE IF EXISTS dbo.MenuItemCuisine;
DROP TABLE IF EXISTS dbo.Cuisine;
DROP TABLE IF EXISTS dbo.OrderItems;
DROP TABLE IF EXISTS dbo.Orders;
DROP TABLE IF EXISTS dbo.MenuItem;
DROP TABLE IF EXISTS dbo.Stall;
DROP TABLE IF EXISTS dbo.Tokens;
DROP TABLE IF EXISTS dbo.VendorSettings;
DROP TABLE IF EXISTS dbo.PatronSettings;
DROP TABLE IF EXISTS dbo.Vendors;
DROP TABLE IF EXISTS dbo.Patrons;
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
    PatronId int PRIMARY KEY FOREIGN KEY REFERENCES Patrons(PatronID),
    -- Add other settings columns as needed
);

Create Table VendorSettings (
    VendorId int PRIMARY KEY FOREIGN KEY REFERENCES Vendors(VendorID),
    -- Add other settings columns as needed
);

Create Table Tokens (
    TokenId int identity(1,1) PRIMARY KEY,
    RefreshToken varchar(255) Not Null,
);
GO

-- Savion
CREATE TABLE dbo.Stall (
    StallID INT IDENTITY(1,1) PRIMARY KEY,
    StallName NVARCHAR(100) NOT NULL,
    Location NVARCHAR(255) NULL,
    ImageURL NVARCHAR(255) NULL,
    IsActive BIT NOT NULL DEFAULT 1
);
GO

CREATE TABLE dbo.MenuItem (
    MenuItemID INT IDENTITY(1,1) PRIMARY KEY,
    StallID INT NOT NULL FOREIGN KEY REFERENCES dbo.Stall(StallID),
    ItemName NVARCHAR(100) NOT NULL,
    Price DECIMAL(10,2) NOT NULL CHECK (Price >= 0),
    IsAvailable BIT NOT NULL DEFAULT 1,
    ImagePath NVARCHAR(255) NULL
);
GO

CREATE TABLE dbo.Orders (
    OrderID INT IDENTITY(1,1) PRIMARY KEY,
    PatronID INT NULL FOREIGN KEY REFERENCES dbo.Patrons(PatronID),
    StallID INT NOT NULL FOREIGN KEY REFERENCES dbo.Stall(StallID),
    CustomerName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(255) NOT NULL,
    OrderStatus NVARCHAR(20) NOT NULL DEFAULT 'Pending'
    CHECK (OrderStatus IN ('Pending','Preparing','Ready','Completed','Cancelled')),
    TotalAmount DECIMAL(10,2) NOT NULL CHECK (TotalAmount >= 0),
    OrderDateTime DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

CREATE TABLE dbo.OrderItems (
    OrderItemID INT IDENTITY(1,1) PRIMARY KEY,
    OrderID INT NOT NULL FOREIGN KEY REFERENCES dbo.Orders(OrderID),
    MenuItemID INT NOT NULL FOREIGN KEY REFERENCES dbo.MenuItem(MenuItemID),
    ItemName NVARCHAR(100) NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL CHECK (UnitPrice >= 0),
    Quantity INT NOT NULL CHECK (Quantity > 0),
    Subtotal DECIMAL(10,2) NOT NULL CHECK (Subtotal >= 0)
);
GO

-- Populating the tables with data
INSERT INTO dbo.Stall (StallName, Location, ImageURL, IsActive) VALUES
--Maxwell Food Centre--
('Tian Tian Chicken Rice', 'Maxwell Food Centre', 'Images/maxwell/TianTian.jpg', 1),
('China Street Fritters', 'Maxwell Food Centre', 'Images/maxwell/ChinaStreetFritters.jpg', 1),
('Zhen Zhen Porridge', 'Maxwell Food Centre', 'Images/maxwell/ZhenZhenPorridge.jpg', 1),
('Fried Kway Teow', 'Maxwell Food Centre', 'Images/maxwell/FriedKwayTeow.jpg', 1),
('Selera Rasa Nasi Lemak', 'Maxwell Food Centre', 'Images/maxwell/SeleraRasaNasiLemak.jpg', 1),
('Maxwell Indian Muslim Food', 'Maxwell Food Centre', 'Images/maxwell/MaxwellIndianMuslimFood.jpg', 1),
('Fresh Sugar Cane Juice', 'Maxwell Food Centre', 'Images/maxwell/FreshSugarCaneJuice.jpg', 1),
('Hot and Cold Desserts', 'Maxwell Food Centre', 'Images/maxwell/HotAndColdDesserts.jpg', 1),
('Roasted Delights', 'Maxwell Food Centre', 'Images/maxwell/RoastedDelights.jpg', 1),

--Lau Pa Sat--
('Satay Street', 'Lau Pa Sat', 'Images/LauPaSat/SatayStreet.jpg', 1),
('Thunder Tea Rice', 'Lau Pa Sat', 'Images/LauPaSat/ThunderTeaRice.jpg', 1),
('Butter & Cream', 'Lau Pa Sat', 'Images/LauPaSat/Butter&Cream.jpg', 1),
('Golden Shoe Hokkien Mee', 'Lau Pa Sat', 'Images/LauPaSat/GoldenShoeHokkienMee.jpg', 1),
('Ipoh Hainanese Chicken Rice', 'Lau Pa Sat', 'Images/LauPaSat/IpohHainaneseChickenRice.jpg', 1),
('Swatow Bai Le Teochew Braised Duck', 'Lau Pa Sat', 'Images/LauPaSat/SwatowBaiLeTeochewBraisedDuck.jpg', 1),
('Teh Tarik', 'Lau Pa Sat', 'Images/LauPaSat/TehTarik.jpg', 1),
('Partea Express', 'Lau Pa Sat', 'Images/LauPaSat/ParteaExpress.jpg', 1),
('Briyani Point Indian Food', 'Lau Pa Sat', 'Images/LauPaSat/BriyaniPointIndianFood.jpg', 1),

-- Chinatown Complex
('Liao Fan Hawker Chan', 'Chinatown Complex', 'Images/chinatownComplex/LiaoFanHawkerChan.jpg', 1),
('Lian He Ben Ji Claypot', 'Chinatown Complex', 'Images/chinatownComplex/LianHeBenJiClaypot.jpg', 1),
('Aziz Jaffar Muslim Food', 'Chinatown Complex', 'Images/chinatownComplex/AzizJaffarMuslimFood.jpg', 1),
('Old Amoy Chendol', 'Chinatown Complex', 'Images/chinatownComplex/OldAmoyChendol.jpg', 1),
('The 1950s Coffee', 'Chinatown Complex', 'Images/chinatownComplex/The1950sCoffee.jpg', 1),
('You Fu Fried Hokkien Prawn Noodle', 'Chinatown Complex', 'Images/chinatownComplex/YouFuFriedHokkienPrawnNoodle.jpg', 1),
('Shanghai Fried Xiao Long Bao', 'Chinatown Complex', 'Images/chinatownComplex/ShanghaiFriedXiaoLongBao.jpg', 1),
('Ann Chin Popiah', 'Chinatown Complex', 'Images/chinatownComplex/AnnChinPopiah.jpg', 1),
('Jiakali', 'Chinatown Complex', 'Images/chinatownComplex/Jiakali.jpg', 1);
GO

INSERT INTO dbo.MenuItem (StallID, ItemName, Price, IsAvailable, ImagePath) VALUES
(1, 'Steamed Chicken Rice (S)', 3.50, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/SteamedChickenRice.jpg'),
(1, 'Steamed Chicken Rice (M)', 4.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/SteamedChickenRice.jpg'),
(1, 'Steamed Chicken Rice (L)', 5.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/SteamedChickenRice.jpg'),
(1, 'Roasted Chicken Rice (S)', 3.50, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/RoastedChickenRice.jpg'),
(1, 'Roasted Chicken Rice (M)', 4.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/RoastedChickenRice.jpg'),
(1, 'Roasted Chicken Rice (L)', 5.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/RoastedChickenRice.jpg'),
(1, 'Lemon Chicken Rice (S)', 4.50, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/LemonChickenRice.jpg'),
(1, 'Lemon Chicken Rice (M)', 5.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/LemonChickenRice.jpg'),
(1, 'Lemon Chicken Rice (L)', 6.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/LemonChickenRice.jpg'),
(1, 'Egg (Add-on)', 1.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/Egg(Add-On).jpg'),
(1, 'Rice (Add-on)', 1.50, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/Rice(Add-On).jpg'),
(1, 'Soup (Add-on)', 1.00, 1, '/Ordering & Checkout/FoodItem Page/images/TianTian/Soup(Add-on).jpg');

INSERT INTO dbo.MenuItem (StallID, ItemName, Price, IsAvailable, ImagePath) VALUES
(2, 'Bee Hoon (S)', 1.20, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/beehoon.jpg'),
(2, 'Bee Hoon (M)', 1.50, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/beehoon.jpg'),
(2, 'Bee Hoon (L)', 1.50, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/beehoon.jpg'),
(2, 'Fried Egg', 1.20, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/egg.jpg'),
(2, 'Bean Curd', 1.00, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/beanCurd.jpg'),
(2, 'Fishball', 0.50, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/fishball.jpg'),
(2, 'Sausage', 3.00, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/sausage.jpg'),
(2, 'Meat Roll (Ngoh Hiang)', 1.20, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/ngohHiang.jpg'),
(2, 'Liver Roll', 1.20, 1, '/Ordering & Checkout/FoodItem Page/images/ChinaStreetFritters/liverRoll.jpg');

INSERT INTO dbo.MenuItem (StallID, ItemName, Price, IsAvailable, ImagePath) VALUES
(3, 'Plain Porridge', 3.50, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/plain.jpg'),
(3, 'Century Egg and Pork Porridge', 5.00, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/CenturyEggandPorkPorridge.jpg'),
(3, 'Chicken Porridge', 4.50, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/chicken.jpg'),
(3, 'Fish Porridge', 6.00, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/Fish.jpg'),
(3, 'Mixed Pork Porridge', 5.50, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/pork.jpg'),
(3, 'Abalone Porridge', 10.00, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/abalone_congee.jpg'),
(3, 'Seafood Porridge', 8.50, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/seafood.jpg'),
(3, 'Vegetable Porridge', 4.00, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/vegetable.jpg'),
(3, 'Salted Egg Porridge', 5.50, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/saltedEgg.jpg'),
(3, 'Pork Porridge', 4.00, 1, '/Ordering & Checkout/FoodItem Page/images/ZhenZhenPorridge/porkPorridge.jpg');
GO

-- Passwords may not work because they are not hashed here so u can try the route manually 
INSERT INTO dbo.Patrons(PatronName, PatronContactNo, PatronEmail, PatronPassword)
Values
('Lorem Ipsum1',NULL,'testing123@email.com',12134412),
('Lorem Ipsum2',12987363,'testing223@testmail.com',12134412),
('Lorem Ipsum3',NULL,'testing323@freeemail.com',12134412),
('Lorem Ipsum4',21863131,'testing423@gg.com',12134412),
('Lorem Ipsum5',NULL,'testing123@wowie.com',12134412);

INSERT INTO dbo.Vendors(VendorName, VendorContactNo, VendorEmail, VendorPassword)
Values
('Lorem Ipsum1',NULL,'testing123@email.com',12134412),
('Lorem Ipsum2',12987363,'testing223@testmail.com',12134412),
('Lorem Ipsum3',NULL,'testing323@freeemail.com',12134412),
('Lorem Ipsum4',21863131,'testing423@gg.com',12134412),
('Lorem Ipsum5',NULL,'testing123@wowie.com',12134412);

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
(2, 18, 'Fishball', 0.50, 3, 1.50),
(2, 19, 'Sausage', 3.00, 1, 3.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Aisyah Rahman', 'aisyah.rahman@yahoo.com', 'Cancelled', 9.50, DATEADD(DAY, -1, GETDATE()));

INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(3, 24, 'Chicken Porridge', 4.50, 1, 4.50),
(3, 23, 'Century Egg and Pork Porridge', 5.00, 1, 5.00);

-- Extra orders for Dashboard analytics (Zong You) - spread across today's hours,
-- earlier this week, and last week so peak hours / popular items / daily sales /
-- weekly performance all have something meaningful to show. Uses GETDATE()-relative
-- offsets so this stays "fresh" every time the schema is re-run.

-- Today, spread across different hours (for Peak Hours chart) - StallID 1
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Han Wei Lim', 'hanwei.lim@gmail.com', 'Completed', 4.00, DATEADD(HOUR, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 1, 'Steamed Chicken Rice (S)', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Priya Nair', 'priya.nair@gmail.com', 'Completed', 5.00, DATEADD(HOUR, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 4, 'Roasted Chicken Rice (S)', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Jason Ong', 'jason.ong@gmail.com', 'Completed', 6.00, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 5, 'Roasted Chicken Rice (M)', 4.00, 1, 4.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Farah Aziz', 'farah.aziz@gmail.com', 'Completed', 4.50, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 7, 'Lemon Chicken Rice (S)', 4.50, 1, 4.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Kevin Tan', 'kevin.tan@gmail.com', 'Completed', 5.50, GETDATE());
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 1, 1.00);

-- Earlier this week - StallID 1 (for Daily Sales chart)
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Michelle Goh', 'michelle.goh@gmail.com', 'Completed', 4.00, DATEADD(DAY, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Daniel Koh', 'daniel.koh@gmail.com', 'Completed', 5.00, DATEADD(DAY, -3, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 5, 'Roasted Chicken Rice (M)', 4.00, 1, 4.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Nur Ain', 'nur.ain@gmail.com', 'Completed', 6.00, DATEADD(DAY, -5, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 9, 'Lemon Chicken Rice (L)', 6.00, 1, 6.00);

-- Last week (8-12 days ago) - StallID 1 (so Weekly Performance has a "last week" figure to compare against)
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Ryan Lee', 'ryan.lee@gmail.com', 'Completed', 3.50, DATEADD(DAY, -9, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 1, 'Steamed Chicken Rice (S)', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Grace Lim', 'grace.lim@gmail.com', 'Completed', 4.50, DATEADD(DAY, -11, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 7, 'Lemon Chicken Rice (S)', 4.50, 1, 4.50);
GO

-- Zong You

-- Cuisine (lookup table for multi-select cuisine tagging)
CREATE TABLE dbo.Cuisine (
    CuisineID       INT IDENTITY(1,1) PRIMARY KEY,
    CuisineName     VARCHAR(50) NOT NULL UNIQUE
);
GO

INSERT INTO dbo.Cuisine (CuisineName) VALUES
('Singaporean'), ('Malaysian'), ('Chinese'), ('Japanese'), ('Korean'), ('Thai'), ('Vietnamese'), 
('Indonesian'), ('Indian'), ('Western'), ('Middle Eastern');
GO

-- MenuItemCuisine (menu items may belong to many cuisines)
CREATE TABLE dbo.MenuItemCuisine (
    MenuItemID      INT NOT NULL,
    CuisineID       INT NOT NULL,
    PRIMARY KEY (MenuItemID, CuisineID),
    CONSTRAINT FK_MIC_MenuItem FOREIGN KEY (MenuItemID) REFERENCES dbo.MenuItem(MenuItemID) ON DELETE CASCADE,
    CONSTRAINT FK_MIC_Cuisine  FOREIGN KEY (CuisineID)  REFERENCES dbo.Cuisine(CuisineID)
);
GO

-- RentalAgreement

CREATE TABLE dbo.RentalAgreement (
    RentalID        INT IDENTITY(1,1) PRIMARY KEY,
    StallID         INT NOT NULL,
    StartDate       DATE NOT NULL,
    EndDate         DATE NOT NULL,
    RentalAmount    DECIMAL(10,2) NOT NULL,
    Status          VARCHAR(20) NOT NULL DEFAULT 'Active',
    CONSTRAINT FK_Rental_Stall FOREIGN KEY (StallID) REFERENCES dbo.Stall(StallID),
    CONSTRAINT CHK_Rental_Dates CHECK (EndDate > StartDate),
    CONSTRAINT CHK_Rental_Status CHECK (Status IN ('Active', 'Expired'))
);
GO

INSERT INTO dbo.RentalAgreement (StallID, StartDate, EndDate, RentalAmount, Status) VALUES
(1, '2024-01-01', '2025-12-31', 1200.00, 'Expired'),
(1, '2026-01-01', '2027-12-31', 1350.00, 'Active'),
(2, '2025-06-01', '2027-05-31', 950.00, 'Active'),
(3, '2025-03-01', '2027-02-28', 1100.00, 'Active');
GO

-- Inspection

CREATE TABLE dbo.Inspection (
    InspectionID    INT IDENTITY(1,1) PRIMARY KEY,
    StallID         INT NOT NULL,
    InspectionDate  DATE NOT NULL,
    OfficerName     VARCHAR(100) NULL,
    Score           INT NOT NULL,          -- raw inspection score, e.g. out of 100
    Remarks         VARCHAR(500) NULL,
    CONSTRAINT FK_Inspection_Stall FOREIGN KEY (StallID) REFERENCES dbo.Stall(StallID)
);
GO

INSERT INTO dbo.Inspection (StallID, InspectionDate, OfficerName, Score, Remarks) VALUES
(1, '2025-07-30', 'Officer Tan', 68, 'Some cleanliness issues found near prep area'),
(1, '2025-08-22', 'Officer Lim', 78, 'Improved, minor issues with waste disposal'),
(1, '2025-10-10', 'Officer Goh', 85, 'Good hygiene practices observed'),
(1, '2025-12-27', 'Officer Goh', 92, 'Excellent standards maintained'),
(2, '2025-09-15', 'Officer Lim', 80, 'Good hygiene standards'),
(3, '2025-11-01', 'Officer Tan', 88, 'Very clean food preparation area');
GO

-- HygieneGrade

CREATE TABLE dbo.HygieneGrade (
    HygieneGradeID  INT IDENTITY(1,1) PRIMARY KEY,
    StallID         INT NOT NULL,
    InspectionID    INT NULL,
    Grade           CHAR(1) NOT NULL,      -- A, B, C, D
    StartDate       DATE NOT NULL,
    EndDate         DATE NOT NULL,
    CONSTRAINT FK_Hygiene_Stall FOREIGN KEY (StallID) REFERENCES dbo.Stall(StallID),
    CONSTRAINT FK_Hygiene_Inspection FOREIGN KEY (InspectionID) REFERENCES dbo.Inspection(InspectionID)
);
GO

INSERT INTO dbo.HygieneGrade (StallID, InspectionID, Grade, StartDate, EndDate) VALUES
(1, 1, 'C', '2025-07-30', '2025-08-21'),
(1, 2, 'B', '2025-08-22', '2025-10-09'),
(1, 3, 'A', '2025-10-10', '2025-12-26'),
(1, 4, 'A', '2025-12-27', '2026-06-27'),
(2, 5, 'B', '2025-09-15', '2026-03-15'),
(3, 6, 'A', '2025-11-01', '2026-05-01');
GO

-- Feedback (covers both "Feedback" and "Complaint" with optional rating)

CREATE TABLE dbo.Feedback (
    FeedbackID      INT IDENTITY(1,1) PRIMARY KEY,
    StallID         INT NOT NULL,
    Type            VARCHAR(20) NOT NULL,   -- 'Feedback' or 'Complaint'
    CustomerName    VARCHAR(100) NOT NULL,
    Content         VARCHAR(1000) NOT NULL,
    Rating          INT NOT NULL,           -- 1-5, compulsory for both Feedback and Complaint
    VendorReply     VARCHAR(1000) NULL,
    RepliedAt       DATETIME NULL,
    CreatedAt       DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Feedback_Stall FOREIGN KEY (StallID) REFERENCES dbo.Stall(StallID),
    CONSTRAINT CHK_Feedback_Rating CHECK (Rating BETWEEN 1 AND 5)
);
GO

INSERT INTO dbo.Feedback (StallID, Type, CustomerName, Content, Rating) VALUES
(1, 'Complaint', 'FoodieReviewer10', 'Ordered the Roasted Chicken Rice (M) and it tasted bland for the price. Hope you can review the seasoning.', 2),
(1, 'Feedback', 'HelloItsAnnie123', 'The Lemon Chicken Rice was fantastic! Stall owner was really friendly too. Will come again!', 5),
(1, 'Complaint', 'ChickenLover88', 'The Steamed Chicken Rice (L) portion felt smaller than usual for $5.', 3),
(2, 'Feedback', 'BeeHoonFan', 'Great fried bee hoon, generous portion of fishball and sausage. Very satisfying!', 5),
(2, 'Complaint', 'HungryCustomer99', 'Bean curd was cold when served. Please check food temperature before serving.', 2),
(3, 'Feedback', 'PorridgeConnoisseur', 'The Century Egg and Pork Porridge was comforting and well-seasoned. Best in the area!', 5);
GO
