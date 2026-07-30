-- DO NOT USE
-- DBCC CheckIdent ('Users',  RESEED, 0);

USE hawker_db;
GO

-- Drop all tables in reverse dependency order (for re-runnability)
DROP TABLE IF EXISTS dbo.FeedbackReply;
DROP TABLE IF EXISTS dbo.Feedback;
DROP TABLE IF EXISTS dbo.MenuItemFeedback;
DROP TABLE IF EXISTS dbo.Refund;
DROP TABLE IF EXISTS dbo.HygieneGrade;
DROP TABLE IF EXISTS dbo.Inspection;
DROP TABLE IF EXISTS dbo.RentalAgreement;
DROP TABLE IF EXISTS dbo.MenuItemCuisine;
DROP TABLE IF EXISTS dbo.Cuisine;
DROP TABLE IF EXISTS dbo.Favorite;
DROP TABLE IF EXISTS dbo.Notifications;
DROP TABLE IF EXISTS dbo.Promotion;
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
    DOB DateTime2 Null,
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
    DOB DateTime2 not Null,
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
    UserId int Not Null,
    UserRole varchar(50) Not Null,
    RefreshToken varchar(255) Not Null,
    CONSTRAINT CHK_Tokens_UserRole CHECK (UserRole IN ('Patron', 'Vendor', 'Admin'))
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
    Subtotal DECIMAL(10,2) NOT NULL CHECK (Subtotal >= 0),
    -- Jeffy: Subtotal above is the amount actually charged (post-discount).
    -- DiscountAmount/PromotionID record what was taken off and why, for
    -- order history / receipts. PromotionID FK added after Promotion exists.
    DiscountAmount DECIMAL(10,2) NOT NULL DEFAULT 0 CHECK (DiscountAmount >= 0),
    PromotionID INT NULL
);
GO

-- Jeffy
-- Promotion: vendor-created discounts on a specific menu item.
-- Kept to 3 simple types so it's easy to auto-apply at checkout: a straight
-- 1-for-1 (buy one get one free), or a flat 10%/20% off that item's price.
CREATE TABLE dbo.Promotion (
    PromotionID INT IDENTITY(1,1) PRIMARY KEY,
    MenuItemID INT NOT NULL FOREIGN KEY REFERENCES dbo.MenuItem(MenuItemID),
    VendorID INT NOT NULL FOREIGN KEY REFERENCES dbo.Vendors(VendorID),
    PromoType VARCHAR(10) NOT NULL
        CHECK (PromoType IN ('1FOR1', '10PCT', '20PCT')),
    IsActive BIT NOT NULL DEFAULT 1,
    StartDate DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    EndDate DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT CHK_Promotion_Dates CHECK (EndDate IS NULL OR EndDate > StartDate)
);
GO

-- Only one currently-active promotion per menu item at a time, so checkout
-- never has to decide between two conflicting discounts on the same item.
CREATE UNIQUE INDEX UQ_Promotion_ActiveMenuItem
ON dbo.Promotion(MenuItemID)
WHERE IsActive = 1;
GO

ALTER TABLE dbo.OrderItems
ADD CONSTRAINT FK_OrderItems_Promotion FOREIGN KEY (PromotionID) REFERENCES dbo.Promotion(PromotionID);
GO

-- Notifications: pop-up alerts pushed to patrons when a promotion goes live.
-- PatronID NULL = broadcast, shown to every patron. Title/Message are
-- denormalized (generated once from the promo's item + discount type at
-- creation time) so this table doesn't need its own separate promo schema -
-- it just describes one notification event tied back to dbo.Promotion.
CREATE TABLE dbo.Notifications (
    NotificationID INT IDENTITY(1,1) PRIMARY KEY,
    PromotionID INT NOT NULL FOREIGN KEY REFERENCES dbo.Promotion(PromotionID),
    PatronID INT NULL FOREIGN KEY REFERENCES dbo.Patrons(PatronID),
    Title NVARCHAR(100) NOT NULL,
    Message NVARCHAR(300) NOT NULL,
    IsRead BIT NOT NULL DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME()
);
GO

-- Order tracking: a 15-min countdown starts the moment the order is placed.
-- Server-authoritative (not just a client-side timer) so it survives a
-- refresh and can't be spoofed by the browser clock. This is a lightweight
-- display layer on top of the real tracking source of truth, Orders.OrderStatus
-- (Pending -> Preparing -> Ready -> Completed), which vendors update directly
-- and patrons poll for near real-time multi-order tracking.
ALTER TABLE dbo.Orders
ADD ReadyBy AS DATEADD(MINUTE, 15, OrderDateTime);
GO

    Subtotal DECIMAL(10,2) NOT NULL CHECK (Subtotal >= 0)
);
GO

CREATE TABLE dbo.Favorite (
    FavoriteID INT IDENTITY(1,1) PRIMARY KEY,
    PatronID INT NOT NULL FOREIGN KEY REFERENCES dbo.Patrons(PatronID),
    StallID INT NOT NULL FOREIGN KEY REFERENCES dbo.Stall(StallID),
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT UQ_Favorite_Patron_Stall UNIQUE (PatronID, StallID)  -- can't favorite the same stall twice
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


INSERT INTO dbo.Patrons(PatronName, PatronContactNo, PatronEmail, PatronPassword)
Values
('Testing123','10238122','test@testmail.com','$2b$10$u9f7xXLTY0rF1Xt6.ocw9OcfoRUDw7n87EEjWGh1FnA/mJQeVlErS'),
('Testing223','10238122','testing@testmail.com','$2b$10$qFxTA0Ns7B2YcVcsk0bPr.vk5LJNccx4SbWg3Sj8s4rzHncShhaxm'),
('Testing323','10238122','testin@testmail.com','$2b$10$.VsjLAOweo222SEu8jFBUurEG32NEc4/jq3VxhkfpcoN5bLfvWJ9e'),
('Testing323','10238122','testi@testmail.com','$2b$10$4c8GCsmx7dhKHISTf8NaauT3DLNas4h.vnXEzw0729fCa0pzh5f8e'),
('Testing323','10238122','test1@testmail.com','$2b$10$m/0XiUaxsnKCpJW2sJNc4ubmPcno9wTr5AsAmTVWUsaJA.p4NNstC'),
('Testing623','10238122','test2@testmail.com','$2b$10$G/TBWFu7.pPrQXIUkEFZj.Wh6IfZKBmHmoqoOo8JvjBkW3O8iLNKu'),
('Testing723','10238122','test3@testmail.com','$2b$10$it4ZZSGoll6vm3OMyNxF2.tQ4nSdSiyyzy56Oog66/DclQ/D8YqZ.'),
('Testing823','10238122','test4@testmail.com','$2b$10$qBKAxLKTKMVgBKugGvrJWerGSiv/AAjzIP0mg6kSlEWGQCQkBADG6');

-- FIXED (Jeffy): this INSERT previously used NULL for VendorContactNo on
-- 3 rows, but that column is NOT NULL - the whole INSERT failed silently
-- (all 5 rows in one statement), so no vendors ever actually got seeded.
-- Also switched passwords from plaintext to real bcrypt hashes, since
-- LogInVendor uses bcrypt.compare() - a plaintext value can never match.
-- Test login credentials for all 5 seeded vendors: password is Password123!
INSERT INTO dbo.Vendors(VendorName, VendorContactNo, VendorEmail, VendorPassword)
Values
('Lorem Ipsum1','91234561','testing123@email.com','$2b$10$9NyKnVDWytX1hPM7n4WgU.lH3VEoIf0Q9Q5EWHcFLveDQ4rESnnpe'),
('Lorem Ipsum2','12987363','testing223@testmail.com','$2b$10$9NyKnVDWytX1hPM7n4WgU.lH3VEoIf0Q9Q5EWHcFLveDQ4rESnnpe'),
('Lorem Ipsum3','91234563','testing323@freeemail.com','$2b$10$9NyKnVDWytX1hPM7n4WgU.lH3VEoIf0Q9Q5EWHcFLveDQ4rESnnpe'),
('Lorem Ipsum4','21863131','testing423@gg.com','$2b$10$9NyKnVDWytX1hPM7n4WgU.lH3VEoIf0Q9Q5EWHcFLveDQ4rESnnpe'),
('Lorem Ipsum5','91234565','testing123@wowie.com','$2b$10$9NyKnVDWytX1hPM7n4WgU.lH3VEoIf0Q9Q5EWHcFLveDQ4rESnnpe');

-- Sample promotions (Jeffy) - a couple of active promos so the checkout
-- auto-apply logic and vendor promotions page have something to show
INSERT INTO dbo.Promotion (MenuItemID, VendorID, PromoType, IsActive) VALUES
(1, 1, '10PCT', 1),  -- Steamed Chicken Rice (S) - 10% off
(13, 1, '1FOR1', 1); -- Bee Hoon (S) - 1-for-1
GO

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Wei Ling Tan', 'weiling.tan@gmail.com', 'Pending', 6.00, DATEADD(MINUTE, -10, GETDATE()));

INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(1, 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(1, 10, 'Egg (Add-on)', 1.00, 1, 1.00),
(1, 12, 'Soup (Add-on)', 1.00, 1, 1.00);

-- Extra orders for Dashboard analytics (Zong You) - spread across today's hours,
-- earlier this week, and last week so peak hours / popular items / daily sales /
-- weekly performance all have something meaningful to show. Uses GETDATE()-relative
-- offsets so this stays "fresh" every time the schema is re-run.
-- Expanded to cover ALL 7 days of the week and ALL 3 stalls, with higher order
-- volume per day so no day of the week shows $0.

-- ===== StallID 1 (Tian Tian Chicken Rice) =====
-- Today (multiple hours, for Peak Hours chart)
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Han Wei Lim', 'hanwei.lim@gmail.com', 'Completed', 4.00, DATEADD(HOUR, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 1, 'Steamed Chicken Rice (S)', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Priya Nair', 'priya.nair@gmail.com', 'Completed', 8.00, DATEADD(HOUR, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 4, 'Roasted Chicken Rice (S)', 3.50, 2, 7.00),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Jason Ong', 'jason.ong@gmail.com', 'Completed', 10.00, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 5, 'Roasted Chicken Rice (M)', 4.00, 2, 8.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 2, 2.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Farah Aziz', 'farah.aziz@gmail.com', 'Cancelled', 9.00, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 7, 'Lemon Chicken Rice (S)', 4.50, 2, 9.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Kevin Tan', 'kevin.tan@gmail.com', 'Completed', 6.00, GETDATE());
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 1, 1.00);

-- This week - every day covered (Mon through Sun), StallID 1
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Michelle Goh', 'michelle.goh@gmail.com', 'Completed', 12.00, DATEADD(DAY, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 2, 'Steamed Chicken Rice (M)', 4.00, 3, 12.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Daniel Koh', 'daniel.koh@gmail.com', 'Completed', 8.00, DATEADD(DAY, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 5, 'Roasted Chicken Rice (M)', 4.00, 2, 8.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Nur Ain', 'nur.ain@gmail.com', 'Completed', 12.00, DATEADD(DAY, -3, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 9, 'Lemon Chicken Rice (L)', 6.00, 2, 12.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Wei Jie Ho', 'weijie.ho@gmail.com', 'Completed', 7.00, DATEADD(DAY, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 1, 'Steamed Chicken Rice (S)', 3.50, 2, 7.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Amanda Sim', 'amanda.sim@gmail.com', 'Completed', 9.50, DATEADD(DAY, -5, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 8, 'Lemon Chicken Rice (M)', 5.00, 1, 5.00),
(SCOPE_IDENTITY(), 4, 'Roasted Chicken Rice (S)', 3.50, 1, 3.50),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Benjamin Tay', 'benjamin.tay@gmail.com', 'Completed', 11.00, DATEADD(DAY, -6, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 6, 'Roasted Chicken Rice (L)', 5.00, 2, 10.00),
(SCOPE_IDENTITY(), 11, 'Rice (Add-on)', 1.50, 1, 1.50);

-- Last week (8-13 days ago), StallID 1 - so Weekly Performance has a comparison figure
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Ryan Lee', 'ryan.lee@gmail.com', 'Completed', 7.00, DATEADD(DAY, -9, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 1, 'Steamed Chicken Rice (S)', 3.50, 2, 7.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Grace Lim', 'grace.lim@gmail.com', 'Completed', 9.00, DATEADD(DAY, -11, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 7, 'Lemon Chicken Rice (S)', 4.50, 2, 9.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Melissa Ng', 'melissa.ng@gmail.com', 'Completed', 8.00, DATEADD(DAY, -13, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 5, 'Roasted Chicken Rice (M)', 4.00, 2, 8.00);

-- ===== StallID 2 (China Street Fritters) =====
-- Today
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Marcus Lim', 'marcus.lim@outlook.com', 'Completed', 5.70, DATEADD(HOUR, -3, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 13, 'Bee Hoon (S)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 3, 1.50),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Clarissa Tan', 'clarissa.tan@gmail.com', 'Preparing', 6.60, DATEADD(HOUR, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 14, 'Bee Hoon (M)', 1.50, 2, 3.00),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00),
(SCOPE_IDENTITY(), 17, 'Bean Curd', 1.00, 1, 0.60);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Faizal Rahman', 'faizal.rahman@gmail.com', 'Ready', 4.90, GETDATE());
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 15, 'Bee Hoon (L)', 1.50, 1, 1.50),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 21, 'Liver Roll', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 16, 'Fried Egg', 1.20, 1, 1.20);

-- This week
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Hui Ling Chua', 'huiling.chua@gmail.com', 'Cancelled', 7.80, DATEADD(DAY, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 2, 6.00),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 3, 1.80);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Wendy Koh', 'wendy.koh@gmail.com', 'Completed', 6.90, DATEADD(DAY, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 15, 'Bee Hoon (L)', 1.50, 2, 3.00),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 21, 'Liver Roll', 1.20, 2, 2.40);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Aloysius Peh', 'aloysius.peh@gmail.com', 'Completed', 5.40, DATEADD(DAY, -3, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 14, 'Bee Hoon (M)', 1.50, 2, 3.00),
(SCOPE_IDENTITY(), 16, 'Fried Egg', 1.20, 2, 2.40);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Joel Ee', 'joel.ee@gmail.com', 'Completed', 7.10, DATEADD(DAY, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 13, 'Bee Hoon (S)', 1.20, 2, 2.40),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 3, 1.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Rachel Toh', 'rachel.toh@gmail.com', 'Completed', 6.20, DATEADD(DAY, -5, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 4, 2.00);

-- Last week
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Shawn Koh', 'shawn.koh@gmail.com', 'Completed', 4.50, DATEADD(DAY, -10, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 13, 'Bee Hoon (S)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Nadia Yusof', 'nadia.yusof@gmail.com', 'Completed', 5.90, DATEADD(DAY, -12, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 14, 'Bee Hoon (M)', 1.50, 1, 1.50),
(SCOPE_IDENTITY(), 21, 'Liver Roll', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 4, 2.00);

-- ===== StallID 3 (Zhen Zhen Porridge) =====
-- Today
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Aisyah Rahman', 'aisyah.rahman@yahoo.com', 'Pending', 9.50, DATEADD(HOUR, -5, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 24, 'Chicken Porridge', 4.50, 1, 4.50),
(SCOPE_IDENTITY(), 23, 'Century Egg and Pork Porridge', 5.00, 1, 5.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Timothy Chan', 'timothy.chan@gmail.com', 'Preparing', 8.50, DATEADD(HOUR, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 28, 'Seafood Porridge', 8.50, 1, 8.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Wan Ting Foo', 'wanting.foo@gmail.com', 'Ready', 8.00, GETDATE());
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 3.50),
(SCOPE_IDENTITY(), 25, 'Fish Porridge', 6.00, 1, 6.00);

-- This week
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Nabila Hassan', 'nabila.hassan@gmail.com', 'Cancelled', 8.50, DATEADD(DAY, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 26, 'Mixed Pork Porridge', 5.50, 1, 5.50),
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Bryan Ang', 'bryan.ang@gmail.com', 'Completed', 10.00, DATEADD(DAY, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 27, 'Abalone Porridge', 10.00, 1, 10.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Firdaus Rahim', 'firdaus.rahim@gmail.com', 'Completed', 7.00, DATEADD(DAY, -3, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 24, 'Chicken Porridge', 4.50, 1, 4.50),
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Charmaine Yeo', 'charmaine.yeo@gmail.com', 'Completed', 9.00, DATEADD(DAY, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 24, 'Chicken Porridge', 4.50, 2, 9.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Danish Iskandar', 'danish.iskandar@gmail.com', 'Completed', 7.50, DATEADD(DAY, -6, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 30, 'Salted Egg Porridge', 5.50, 1, 5.50),
(SCOPE_IDENTITY(), 29, 'Vegetable Porridge', 4.00, 1, 2.00);

-- Last week
INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Geraldine Sim', 'geraldine.sim@gmail.com', 'Completed', 8.50, DATEADD(DAY, -8, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 23, 'Century Egg and Pork Porridge', 5.00, 1, 5.00),
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Haziq Alif', 'haziq.alif@gmail.com', 'Completed', 6.00, DATEADD(DAY, -12, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 25, 'Fish Porridge', 6.00, 1, 6.00);
GO

-- Zong You

-- Cuisine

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
(1, '2020-01-01', '2022-12-31', 15000.00, 'Expired'),
(1, '2023-01-01', '2023-12-31', 4000.00, 'Expired'),
(1, '2024-01-01', '2025-12-31', 10000.00, 'Expired'),
(1, '2026-01-01', '2027-12-31', 12000.00, 'Active'),
(2, '2020-06-01', '2022-05-31', 13500.00, 'Expired'),
(2, '2022-06-01', '2024-05-31', 17500.00, 'Expired'),
(2, '2024-06-01', '2025-05-31', 9000.00, 'Expired'),
(2, '2025-06-01', '2027-05-31', 18000.00, 'Active'),
(3, '2021-03-01', '2023-02-28', 15000.00, 'Expired'),
(3, '2023-03-01', '2025-02-28', 16500.00, 'Expired'),
(3, '2025-03-01', '2027-02-28', 18000.00, 'Active');
GO

-- Inspection

CREATE TABLE dbo.Inspection (
    InspectionID    INT PRIMARY KEY,       -- Random 5-digit IDs
    StallID         INT NOT NULL,
    InspectionDate  DATE NOT NULL,
    OfficerName     VARCHAR(100) NULL,
    Remarks         VARCHAR(500) NULL,
    CONSTRAINT FK_Inspection_Stall FOREIGN KEY (StallID) REFERENCES dbo.Stall(StallID),
    CONSTRAINT CHK_Inspection_InspectionID CHECK (InspectionID BETWEEN 10000 AND 99999)
);
GO

INSERT INTO dbo.Inspection (InspectionID, StallID, InspectionDate, OfficerName, Remarks) VALUES

(25613, 1, '2021-02-01', 'Officer Lee', 'Poor cleanliness standards found, several violations noted'),
(51875, 1, '2022-02-01', 'Officer Chua', 'Some improvement seen, still lacking in food storage practices'),
(75865, 1, '2023-06-16', 'Officer Wong', 'Very good standards observed, minor documentation gap'),
(77085, 1, '2025-07-30', 'Officer Tan', 'Some cleanliness issues found near prep area'),
(94829, 1, '2025-08-22', 'Officer Lim', 'Improved, minor issues with waste disposal'),
(23452, 1, '2025-10-10', 'Officer Goh', 'Good hygiene practices observed'),
(39266, 1, '2025-12-27', 'Officer Goh', 'Excellent standards maintained'),
(88778, 1, '2026-06-28', 'Officer Tan', 'Satisfactory overall, some improvement needed in staff hygiene protocols'),

(91459, 2, '2020-07-01', 'Officer Chua', 'Multiple hygiene violations, urgent improvement required'),
(82949, 2, '2022-08-21', 'Officer Wong', 'Some improvements made, still below standard in some areas'),
(65130, 2, '2024-01-11', 'Officer Lim', 'Adequate hygiene practices, room for improvement'),
(85047, 2, '2025-02-10', 'Officer Wong', 'Grease build-up found near cooking area'),
(81802, 2, '2025-05-18', 'Officer Lim', 'Some improvement, storage still cluttered'),
(74343, 2, '2025-09-15', 'Officer Lim', 'Good hygiene standards'),
(86876, 2, '2025-12-20', 'Officer Tan', 'Well maintained, minor ventilation issue noted'),

(67815, 3, '2021-04-01', 'Officer Goh', 'Basic hygiene standards met, needs better organisation'),
(41448, 3, '2022-09-16', 'Officer Tan', 'Good improvement in cleanliness practices'),
(10332, 3, '2024-03-01', 'Officer Lim', 'Standards slipped slightly, storage area needs attention'),
(90504, 3, '2025-01-12', 'Officer Goh', 'Adequate but needs better waste segregation'),
(20580, 3, '2025-06-05', 'Officer Tan', 'Clean preparation surfaces, good practices'),
(24514, 3, '2025-11-01', 'Officer Tan', 'Very clean food preparation area');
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
    CONSTRAINT FK_Hygiene_Inspection FOREIGN KEY (InspectionID) REFERENCES dbo.Inspection(InspectionID),
    CONSTRAINT CHK_HygieneGrade_Grade CHECK (Grade IN ('A', 'B', 'C', 'D'))
);
GO

INSERT INTO dbo.HygieneGrade (StallID, InspectionID, Grade, StartDate, EndDate) VALUES

(1, 25613, 'C', '2021-02-01', '2022-01-31'),
(1, 51875, 'B', '2022-02-01', '2023-06-15'),
(1, 75865, 'A', '2023-06-16', '2025-07-29'),
(1, 77085, 'C', '2025-07-30', '2025-08-21'),
(1, 94829, 'B', '2025-08-22', '2025-10-09'),
(1, 23452, 'A', '2025-10-10', '2025-12-26'),
(1, 39266, 'B', '2025-12-27', '2026-06-27'),
(1, 88778, 'A', '2026-06-28', '2026-11-14'),

(2, 91459, 'C', '2020-07-01', '2022-08-20'),
(2, 82949, 'B', '2022-08-21', '2024-01-10'),
(2, 65130, 'C', '2024-01-11', '2025-02-09'),
(2, 85047, 'D', '2025-02-10', '2025-05-17'),
(2, 81802, 'C', '2025-05-18', '2025-09-14'),
(2, 74343, 'B', '2025-09-15', '2025-12-19'),
(2, 86876, 'A', '2025-12-20', '2026-06-20'),

(3, 67815, 'B', '2021-04-01', '2022-09-15'),
(3, 41448, 'A', '2022-09-16', '2024-02-28'),
(3, 10332, 'B', '2024-03-01', '2025-01-11'),
(3, 90504, 'C', '2025-01-12', '2025-06-04'),
(3, 20580, 'B', '2025-06-05', '2025-10-31'),
(3, 24514, 'A', '2025-11-01', '2026-05-01');
GO

-- Feedback (covers both "Feedback" and "Complaint")

CREATE TABLE dbo.Feedback (
    FeedbackID      INT IDENTITY(1,1) PRIMARY KEY,
    StallID         INT NOT NULL,
    Type            VARCHAR(20) NOT NULL,   -- 'Feedback' or 'Complaint'
    CustomerName    VARCHAR(100) NOT NULL,
    Content         VARCHAR(1000) NOT NULL,
    Rating          INT NOT NULL,           -- 1-5 stars. Compulsory for both Feedback and Complaint
    CONSTRAINT FK_Feedback_Stall FOREIGN KEY (StallID) REFERENCES dbo.Stall(StallID),
    CONSTRAINT CHK_Feedback_Rating CHECK (Rating BETWEEN 1 AND 5)
);
GO

INSERT INTO dbo.Feedback (StallID, Type, CustomerName, Content, Rating) VALUES
(1, 'Complaint', 'FoodieReviewer10', 'Ordered the Roasted Chicken Rice (M) and it tasted bland for the price. Hope you can review the seasoning.', 2),
(1, 'Feedback', 'HelloItsAnnie123', 'The Lemon Chicken Rice was fantastic! Stall owner was really friendly too. Will come again!', 5),
(1, 'Complaint', 'ChickenLover88', 'The Steamed Chicken Rice (L) portion felt smaller than usual for $5.', 3),
(1, 'Feedback', 'MaxwellRegular', 'Consistently good quality every time I visit. My go-to lunch spot!', 5),
(1, 'Complaint', 'LunchtimeCrowd', 'Queue moved really slowly during peak hour, took almost 20 minutes.', 2),
(1, 'Feedback', 'RiceLoverSG', 'Roasted chicken rice large was very generous in portion, great value.', 4),
(2, 'Feedback', 'BeeHoonFan', 'Great fried bee hoon, generous portion of fishball and sausage. Very satisfying!', 5),
(2, 'Complaint', 'HungryCustomer99', 'Bean curd was cold when served. Please check food temperature before serving.', 2),
(2, 'Feedback', 'FrittersFanatic', 'Best liver roll in the whole hawker centre, always crispy and fresh.', 5),
(2, 'Complaint', 'PickyEater22', 'Sausage tasted slightly off, might want to check freshness.', 2),
(2, 'Feedback', 'StreetFoodie', 'Great value for money, the combo set is very filling.', 4),
(3, 'Feedback', 'PorridgeConnoisseur', 'The Century Egg and Pork Porridge was comforting and well-seasoned. Best in the area!', 5),
(3, 'Complaint', 'MorningCustomer', 'Porridge was slightly cold by the time I got my order, other than that taste was fine.', 3),
(3, 'Feedback', 'ZhenZhenFan88', 'Seafood porridge is worth every cent, fresh prawns and generous portion.', 5),
(3, 'Complaint', 'HealthConsciousAunty', 'Would appreciate a lower sodium option for the porridge broth.', 3),
(3, 'Feedback', 'BreakfastClub', 'Quick service even during the morning rush, food came out hot and fresh.', 4);
GO

CREATE TABLE dbo.FeedbackReply (
    ReplyID     INT IDENTITY(1,1) PRIMARY KEY,
    FeedbackID  INT NOT NULL,
    Content     VARCHAR(1000) NOT NULL,
    CONSTRAINT FK_FeedbackReply_Feedback FOREIGN KEY (FeedbackID) REFERENCES dbo.Feedback(FeedbackID) ON DELETE CASCADE
);
GO

-- MenuItemFeedback (Jeffy)
-- Deliberately a separate table from dbo.Feedback above (Zong You's,
-- stall-level Feedback/Complaint) rather than extending it - this is
-- item-level, 1-4 stars, no Feedback/Complaint split, and guest-friendly
-- (PatronID nullable, matching how Orders.PatronID already works).
CREATE TABLE dbo.MenuItemFeedback (
    MenuItemFeedbackID INT IDENTITY(1,1) PRIMARY KEY,
    MenuItemID          INT NOT NULL FOREIGN KEY REFERENCES dbo.MenuItem(MenuItemID),
    PatronID             INT NULL FOREIGN KEY REFERENCES dbo.Patrons(PatronID),
    CustomerName         VARCHAR(100) NOT NULL,
    Comment              VARCHAR(1000) NOT NULL,
    Rating               INT NOT NULL,
    CreatedAt             DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT CHK_MenuItemFeedback_Rating CHECK (Rating BETWEEN 1 AND 4)
);
GO

INSERT INTO dbo.MenuItemFeedback (MenuItemID, CustomerName, Comment, Rating) VALUES
(1, 'HungryHawker', 'Chicken rice was fragrant and the chicken was very tender!', 4),
(1, 'LunchtimeRegular', 'Good but a bit too oily for my liking today.', 3),
(13, 'BeeHoonFan22', 'Loved the 1-for-1 promo, will definitely order again.', 4);
GO
CREATE TABLE dbo.Refund (
    RefundID     INT IDENTITY(1,1) PRIMARY KEY,
    OrderID      INT NOT NULL UNIQUE,   -- One order = one refund
    Amount       DECIMAL(10,2) NOT NULL,
    RefundDateTime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT FK_Refund_Order FOREIGN KEY (OrderID) REFERENCES dbo.Orders(OrderID)
);
GO
