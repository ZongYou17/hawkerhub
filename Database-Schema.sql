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
-- Leftover from an older schema iteration (plural table name, distinct from
-- Promotion above) - still held an FK on Stall, silently blocking its drop.
DROP TABLE IF EXISTS dbo.Promotions;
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
    DOB DateTime2 Null,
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
    VendorID INT NOT NULL, 
    StallName NVARCHAR(100) NOT NULL,
    Location NVARCHAR(255) NULL,
    ImageURL NVARCHAR(255) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    Constraint FK_Stall_Vendor FOREIGN KEY (VendorID) REFERENCES dbo.Vendors(VendorID)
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

CREATE TABLE dbo.Favorite (
    FavoriteID INT IDENTITY(1,1) PRIMARY KEY,
    PatronID INT NOT NULL FOREIGN KEY REFERENCES dbo.Patrons(PatronID),
    StallID INT NOT NULL FOREIGN KEY REFERENCES dbo.Stall(StallID),
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
    CONSTRAINT UQ_Favorite_Patron_Stall UNIQUE (PatronID, StallID)  -- can't favorite the same stall twice
);
GO

-- Passwords may not work because they are not hashed here so u can try the route manually

INSERT INTO dbo.Vendors(VendorName, VendorContactNo, VendorEmail, DOB, VendorPassword)
VALUES
('testing1', 91234561, 'tiantian@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing2', 91234562, 'chinastreetfritters@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing3', 91234563, 'zhenzhen@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing4', 91234564, 'friedkwayteow@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing5', 91234565, 'selerarasa@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing6', 91234566, 'maxwellindianmuslim@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing7', 91234567, 'freshsugarcane@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing8', 91234568, 'hotandcolddesserts@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing9', 91234569, 'roasteddelights@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing10', 91234570, 'sataystreet@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing11', 91234571, 'thunderteari@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing12', 91234572, 'butterandcream@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing13', 91234573, 'goldenshoehokkienmee@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing14', 91234574, 'ipohhainanese@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing15', 91234575, 'swatowbaile@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing16', 91234576, 'tehtarik@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing17', 91234577, 'parteaexpress@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing18', 91234578, 'briyanipoint@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing19', 91234579, 'liaofanhawkerchan@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing20', 91234580, 'lianhebenji@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing21', 91234581, 'azizjaffar@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing22', 91234582, 'oldamoychendol@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing23', 91234583, 'the1950scoffee@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing24', 91234584, 'youfufried@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing25', 91234585, 'shanghaifried@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing26', 91234586, 'annchinpopiah@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi'),
('testing27', 91234587, 'jiakali@email.com', NULL,'$2b$10$b6/xxWvNZPW7v3/P9/I8NO5H4xLIpydLFt00aLiIMhBJ83ZKXxoHi');
GO


-- Populating the tables with data

INSERT INTO dbo.Stall (VendorID, StallName, Location, ImageURL, IsActive) VALUES

--Maxwell Food Centre

(1,'Tian Tian Chicken Rice', 'Maxwell Food Centre', 'Images/maxwell/TianTian.jpg', 1),
(2,'China Street Fritters', 'Maxwell Food Centre', 'Images/maxwell/ChinaStreetFritters.jpg', 1),
(3,'Zhen Zhen Porridge', 'Maxwell Food Centre', 'Images/maxwell/ZhenZhenPorridge.jpg', 1),
(4,'Fried Kway Teow', 'Maxwell Food Centre', 'Images/maxwell/FriedKwayTeow.jpg', 1),
(5,'Selera Rasa Nasi Lemak', 'Maxwell Food Centre', 'Images/maxwell/SeleraRasaNasiLemak.jpg', 1),
(6,'Maxwell Indian Muslim Food', 'Maxwell Food Centre', 'Images/maxwell/MaxwellIndianMuslimFood.jpg', 1),
(7,'Fresh Sugar Cane Juice', 'Maxwell Food Centre', 'Images/maxwell/FreshSugarCaneJuice.jpg', 1),
(8,'Hot and Cold Desserts', 'Maxwell Food Centre', 'Images/maxwell/HotAndColdDesserts.jpg', 1),
(9,'Roasted Delights', 'Maxwell Food Centre', 'Images/maxwell/RoastedDelights.jpg', 1),

--Lau Pa Sat--

(10,'Satay Street', 'Lau Pa Sat', 'Images/LauPaSat/SatayStreet.jpg', 1),
(11,'Thunder Tea Rice', 'Lau Pa Sat', 'Images/LauPaSat/ThunderTeaRice.jpg', 1),
(12,'Butter & Cream', 'Lau Pa Sat', 'Images/LauPaSat/Butter&Cream.jpg', 1),
(13,'Golden Shoe Hokkien Mee', 'Lau Pa Sat', 'Images/LauPaSat/GoldenShoeHokkienMee.jpg', 1),
(14,'Ipoh Hainanese Chicken Rice', 'Lau Pa Sat', 'Images/LauPaSat/IpohHainaneseChickenRice.jpg', 1),
(15,'Swatow Bai Le Teochew Braised Duck', 'Lau Pa Sat', 'Images/LauPaSat/SwatowBaiLeTeochewBraisedDuck.jpg', 1),
(16,'Teh Tarik', 'Lau Pa Sat', 'Images/LauPaSat/TehTarik.jpg', 1),
(17,'Partea Express', 'Lau Pa Sat', 'Images/LauPaSat/ParteaExpress.jpg', 1),
(18,'Briyani Point Indian Food', 'Lau Pa Sat', 'Images/LauPaSat/BriyaniPointIndianFood.jpg', 1),

-- Chinatown Complex

(19,'Liao Fan Hawker Chan', 'Chinatown Complex', 'Images/chinatownComplex/LiaoFanHawkerChan.jpg', 1),
(20,'Lian He Ben Ji Claypot', 'Chinatown Complex', 'Images/chinatownComplex/LianHeBenJiClaypot.jpg', 1),
(21,'Aziz Jaffar Muslim Food', 'Chinatown Complex', 'Images/chinatownComplex/AzizJaffarMuslimFood.jpg', 1),
(22,'Old Amoy Chendol', 'Chinatown Complex', 'Images/chinatownComplex/OldAmoyChendol.jpg', 1),
(23,'The 1950s Coffee', 'Chinatown Complex', 'Images/chinatownComplex/The1950sCoffee.jpg', 1),
(24,'You Fu Fried Hokkien Prawn Noodle', 'Chinatown Complex', 'Images/chinatownComplex/YouFuFriedHokkienPrawnNoodle.jpg', 1),
(25,'Shanghai Fried Xiao Long Bao', 'Chinatown Complex', 'Images/chinatownComplex/ShanghaiFriedXiaoLongBao.jpg', 1),
(26,'Ann Chin Popiah', 'Chinatown Complex', 'Images/chinatownComplex/AnnChinPopiah.jpg', 1),
(27,'Jiakali', 'Chinatown Complex', 'Images/chinatownComplex/Jiakali.jpg', 1);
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

INSERT INTO dbo.Favorite (PatronID, StallID) VALUES
(1, 1),    -- Lorem Ipsum1 → Tian Tian Chicken Rice (Maxwell)
(1, 3),    -- Lorem Ipsum1 → Zhen Zhen Porridge (Maxwell)
(1, 10),   -- Lorem Ipsum1 → Satay Street (Lau Pa Sat)
(2, 2),    -- Lorem Ipsum2 → China Street Fritters (Maxwell)
(2, 18),   -- Lorem Ipsum2 → Liao Fan Hawker Chan (Chinatown Complex)
(3, 5),    -- Lorem Ipsum3 → Selera Rasa Nasi Lemak (Maxwell)
(3, 14),   -- Lorem Ipsum3 → Ipoh Hainanese Chicken Rice (Lau Pa Sat)
(3, 25),   -- Lorem Ipsum3 → Ann Chin Popiah (Chinatown Complex)
(4, 1),    -- Lorem Ipsum4 → Tian Tian Chicken Rice (Maxwell)
(4, 20),   -- Lorem Ipsum4 → Aziz Jaffar Muslim Food (Chinatown Complex)
(5, 11);   -- Lorem Ipsum5 → Thunder Tea Rice (Lau Pa Sat)
GO

-- Stall 1 (Tian Tian Chicken Rice)

-- Today's Orders

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Kevin Tan', 'kevin.tan@gmail.com', 'Completed', 6.00, GETDATE());
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 1, 1.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Wei Ling Tan', 'weiling.tan@gmail.com', 'Pending', 6.00, DATEADD(MINUTE, -10, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 1, 1.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Farah Aziz', 'farah.aziz@gmail.com', 'Cancelled', 9.00, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 7, 'Lemon Chicken Rice (S)', 4.50, 2, 9.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Jason Ong', 'jason.ong@gmail.com', 'Ready', 10.00, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 5, 'Roasted Chicken Rice (M)', 4.00, 2, 8.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 2, 2.00);

-- ===== StallID 1 (Tian Tian Chicken Rice) =====
-- Today (multiple hours, for Peak Hours chart)
INSERT INTO Orders (PatronID, StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 1, 'Han Wei Lim', 'hanwei.lim@gmail.com', 'Completed', 4.00, DATEADD(HOUR, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 1, 'Steamed Chicken Rice (S)', 3.50, 1, 3.50);

INSERT INTO Orders (PatronID, StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 1, 'Priya Nair', 'priya.nair@gmail.com', 'Preparing', 8.00, DATEADD(HOUR, -4, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 4, 'Roasted Chicken Rice (S)', 3.50, 2, 7.00),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00);

INSERT INTO Orders (PatronID, StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (4, 1, 'Jason Ong', 'jason.ong@gmail.com', 'Ready', 10.00, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 5, 'Roasted Chicken Rice (M)', 4.00, 2, 8.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 2, 2.00);

INSERT INTO Orders (PatronID, StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (5, 1, 'Farah Aziz', 'farah.aziz@gmail.com', 'Cancelled', 9.00, DATEADD(HOUR, -1, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 7, 'Lemon Chicken Rice (S)', 4.50, 2, 9.00);

INSERT INTO Orders (PatronID, StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 1, 'Kevin Tan', 'kevin.tan@gmail.com', 'Completed', 6.00, GETDATE());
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

-- Last week's orders (8-13 days ago)

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Xin Yi Chua', 'xinyi.chua@gmail.com', 'Completed', 9.00, DATEADD(DAY, -7, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 6, 'Roasted Chicken Rice (L)', 5.00, 1, 5.00),
(SCOPE_IDENTITY(), 10, 'Egg (Add-on)', 1.00, 1, 1.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Marcus Teo', 'marcus.teo@gmail.com', 'Completed', 7.00, DATEADD(DAY, -8, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 3, 'Steamed Chicken Rice (L)', 5.00, 1, 5.00),
(SCOPE_IDENTITY(), 11, 'Rice (Add-on)', 1.50, 1, 1.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Ryan Lee', 'ryan.lee@gmail.com', 'Completed', 7.00, DATEADD(DAY, -9, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 1, 'Steamed Chicken Rice (S)', 3.50, 2, 7.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Sarah Lim', 'sarah.lim@gmail.com', 'Completed', 9.00, DATEADD(DAY, -10, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 8, 'Lemon Chicken Rice (M)', 5.00, 1, 5.00),
(SCOPE_IDENTITY(), 4, 'Roasted Chicken Rice (S)', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Grace Lim', 'grace.lim@gmail.com', 'Completed', 9.00, DATEADD(DAY, -11, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 7, 'Lemon Chicken Rice (S)', 4.50, 2, 9.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (1, 'Hafiz Rosli', 'hafiz.rosli@gmail.com', 'Completed', 6.00, DATEADD(DAY, -12, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 2, 'Steamed Chicken Rice (M)', 4.00, 1, 4.00),
(SCOPE_IDENTITY(), 12, 'Soup (Add-on)', 1.00, 1, 1.00);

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

-- Today's orders

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Faizal Rahman', 'faizal.rahman@gmail.com', 'Ready', 4.90, GETDATE());
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 15, 'Bee Hoon (L)', 1.50, 1, 1.50),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 21, 'Liver Roll', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 16, 'Fried Egg', 1.20, 1, 1.20);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Clarissa Tan', 'clarissa.tan@gmail.com', 'Preparing', 6.60, DATEADD(HOUR, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 14, 'Bee Hoon (M)', 1.50, 2, 3.00),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00),
(SCOPE_IDENTITY(), 17, 'Bean Curd', 1.00, 1, 0.60);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Marcus Lim', 'marcus.lim@outlook.com', 'Pending', 5.70, DATEADD(HOUR, -3, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 13, 'Bee Hoon (S)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 3, 1.50),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00);

-- This week's orders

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

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Elaine Goh', 'elaine.goh@gmail.com', 'Completed', 5.90, DATEADD(DAY, -6, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 17, 'Bean Curd', 1.00, 2, 2.00),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 16, 'Fried Egg', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 3, 1.50);

-- Last week's orders

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Farhan Zulkifli', 'farhan.zulkifli@gmail.com', 'Completed', 4.50, DATEADD(DAY, -7, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 13, 'Bee Hoon (S)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Serene Quek', 'serene.quek@gmail.com', 'Completed', 6.60, DATEADD(DAY, -8, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 14, 'Bee Hoon (M)', 1.50, 2, 3.00),
(SCOPE_IDENTITY(), 21, 'Liver Roll', 1.20, 3, 3.60);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Zulkarnain Ismail', 'zul.ismail@gmail.com', 'Completed', 5.00, DATEADD(DAY, -9, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 15, 'Bee Hoon (L)', 1.50, 2, 3.00),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 4, 2.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Shawn Koh', 'shawn.koh@gmail.com', 'Completed', 4.50, DATEADD(DAY, -10, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 13, 'Bee Hoon (S)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Priscilla Wee', 'priscilla.wee@gmail.com', 'Completed', 7.20, DATEADD(DAY, -11, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 19, 'Sausage', 3.00, 1, 3.00),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 2, 2.40),
(SCOPE_IDENTITY(), 16, 'Fried Egg', 1.20, 1, 1.20);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Nadia Yusof', 'nadia.yusof@gmail.com', 'Completed', 5.90, DATEADD(DAY, -12, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 14, 'Bee Hoon (M)', 1.50, 1, 1.50),
(SCOPE_IDENTITY(), 21, 'Liver Roll', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 20, 'Meat Roll (Ngoh Hiang)', 1.20, 1, 1.20),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 4, 2.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (2, 'Aidil Hakim', 'aidil.hakim@gmail.com', 'Completed', 4.20, DATEADD(DAY, -13, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 17, 'Bean Curd', 1.00, 1, 1.00),
(SCOPE_IDENTITY(), 18, 'Fishball', 0.50, 4, 2.00),
(SCOPE_IDENTITY(), 16, 'Fried Egg', 1.20, 1, 1.20);

-- Stall 3 (Zhen Zhen Porridge)

-- Today's order

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Wan Ting Foo', 'wanting.foo@gmail.com', 'Ready', 8.00, GETDATE());
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 3.50),
(SCOPE_IDENTITY(), 25, 'Fish Porridge', 6.00, 1, 6.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Timothy Chan', 'timothy.chan@gmail.com', 'Preparing', 8.50, DATEADD(HOUR, -2, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 28, 'Seafood Porridge', 8.50, 1, 8.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Aisyah Rahman', 'aisyah.rahman@yahoo.com', 'Pending', 9.50, DATEADD(HOUR, -5, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 24, 'Chicken Porridge', 4.50, 1, 4.50),
(SCOPE_IDENTITY(), 23, 'Century Egg and Pork Porridge', 5.00, 1, 5.00);

-- This week's orders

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
VALUES (3, 'Delphine Ho', 'delphine.ho@gmail.com', 'Completed', 8.00, DATEADD(DAY, -5, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 25, 'Fish Porridge', 6.00, 1, 6.00),
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 2.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Danish Iskandar', 'danish.iskandar@gmail.com', 'Completed', 7.50, DATEADD(DAY, -6, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 30, 'Salted Egg Porridge', 5.50, 1, 5.50),
(SCOPE_IDENTITY(), 29, 'Vegetable Porridge', 4.00, 1, 2.00);

-- Last week's orders

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Iskandar Zulkarnain', 'iskandar.z@gmail.com', 'Completed', 8.50, DATEADD(DAY, -7, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 28, 'Seafood Porridge', 8.50, 1, 8.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Geraldine Sim', 'geraldine.sim@gmail.com', 'Completed', 8.50, DATEADD(DAY, -8, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 23, 'Century Egg and Pork Porridge', 5.00, 1, 5.00),
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 3.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Cheryl Tan', 'cheryl.tan@gmail.com', 'Completed', 7.50, DATEADD(DAY, -9, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 26, 'Mixed Pork Porridge', 5.50, 1, 5.50),
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 2.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Yusof Ibrahim', 'yusof.ibrahim@gmail.com', 'Completed', 9.00, DATEADD(DAY, -10, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 24, 'Chicken Porridge', 4.50, 2, 9.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Natalie Foo', 'natalie.foo@gmail.com', 'Completed', 5.50, DATEADD(DAY, -11, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 30, 'Salted Egg Porridge', 5.50, 1, 5.50);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Haziq Alif', 'haziq.alif@gmail.com', 'Completed', 6.00, DATEADD(DAY, -12, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 25, 'Fish Porridge', 6.00, 1, 6.00);

INSERT INTO Orders (StallID, CustomerName, Email, OrderStatus, TotalAmount, OrderDateTime)
VALUES (3, 'Rashid Anwar', 'rashid.anwar@gmail.com', 'Completed', 6.00, DATEADD(DAY, -13, GETDATE()));
INSERT INTO OrderItems (OrderID, MenuItemID, ItemName, UnitPrice, Quantity, Subtotal) VALUES
(SCOPE_IDENTITY(), 29, 'Vegetable Porridge', 4.00, 1, 2.00),
(SCOPE_IDENTITY(), 22, 'Plain Porridge', 3.50, 1, 3.50);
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

INSERT INTO dbo.MenuItemCuisine (MenuItemID, CuisineID)
SELECT mi.MenuItemID, c.CuisineID
FROM dbo.MenuItem mi
JOIN (VALUES

-- Stall 1 (Tian Tian Chicken Rice)

('Steamed Chicken Rice (S)','Singaporean'),
('Steamed Chicken Rice (S)','Chinese'),
('Steamed Chicken Rice (S)','Malaysian'),
('Steamed Chicken Rice (M)','Singaporean'),
('Steamed Chicken Rice (M)','Chinese'),
('Steamed Chicken Rice (M)','Malaysian'),
('Steamed Chicken Rice (L)','Singaporean'),
('Steamed Chicken Rice (L)','Chinese'),
('Steamed Chicken Rice (L)','Malaysian'),
('Roasted Chicken Rice (S)','Singaporean'),
('Roasted Chicken Rice (S)','Chinese'),
('Roasted Chicken Rice (S)','Malaysian'),
('Roasted Chicken Rice (M)','Singaporean'),
('Roasted Chicken Rice (M)','Chinese'),
('Roasted Chicken Rice (M)','Malaysian'),
('Roasted Chicken Rice (L)','Singaporean'),
('Roasted Chicken Rice (L)','Chinese'),
('Roasted Chicken Rice (L)','Malaysian'),
('Lemon Chicken Rice (S)','Singaporean'),
('Lemon Chicken Rice (S)','Chinese'),
('Lemon Chicken Rice (M)','Singaporean'),
('Lemon Chicken Rice (M)','Chinese'),
('Lemon Chicken Rice (L)','Singaporean'),
('Lemon Chicken Rice (L)','Chinese'),
('Egg (Add-on)','Chinese'),
('Egg (Add-on)','Indian'),
('Egg (Add-on)','Indonesian'),
('Egg (Add-on)','Japanese'),
('Egg (Add-on)','Korean'),
('Egg (Add-on)','Malaysian'),
('Egg (Add-on)','Middle Eastern'),
('Egg (Add-on)','Singaporean'),
('Egg (Add-on)','Thai'),
('Egg (Add-on)','Vietnamese'),
('Egg (Add-on)','Western'),
('Rice (Add-on)','Chinese'),
('Rice (Add-on)','Indian'),
('Rice (Add-on)','Indonesian'),
('Rice (Add-on)','Japanese'),
('Rice (Add-on)','Korean'),
('Rice (Add-on)','Malaysian'),
('Rice (Add-on)','Middle Eastern'),
('Rice (Add-on)','Singaporean'),
('Rice (Add-on)','Thai'),
('Rice (Add-on)','Vietnamese'),
('Rice (Add-on)','Western'),
('Soup (Add-on)','Chinese'),
('Soup (Add-on)','Indian'),
('Soup (Add-on)','Indonesian'),
('Soup (Add-on)','Japanese'),
('Soup (Add-on)','Korean'),
('Soup (Add-on)','Malaysian'),
('Soup (Add-on)','Middle Eastern'),
('Soup (Add-on)','Singaporean'),
('Soup (Add-on)','Thai'),
('Soup (Add-on)','Vietnamese'),
('Soup (Add-on)','Western'),

-- Stall 2 (China Street Fritters)

('Bee Hoon (S)','Singaporean'),
('Bee Hoon (S)','Chinese'),
('Bee Hoon (S)','Malaysian'),
('Bee Hoon (M)','Singaporean'),
('Bee Hoon (M)','Chinese'),
('Bee Hoon (M)','Malaysian'),
('Bee Hoon (L)','Singaporean'),
('Bee Hoon (L)','Chinese'),
('Bee Hoon (L)','Malaysian'),
('Fried Egg','Chinese'),
('Fried Egg','Indian'),
('Fried Egg','Indonesian'),
('Fried Egg','Japanese'),
('Fried Egg','Korean'),
('Fried Egg','Malaysian'),
('Fried Egg','Middle Eastern'),
('Fried Egg','Singaporean'),
('Fried Egg','Thai'),
('Fried Egg','Vietnamese'),
('Fried Egg','Western'),
('Bean Curd','Chinese'),
('Bean Curd','Indonesian'),
('Bean Curd','Japanese'),
('Bean Curd','Korean'),
('Bean Curd','Malaysian'),
('Bean Curd','Middle Eastern'),
('Bean Curd','Singaporean'),
('Bean Curd','Thai'),
('Bean Curd','Vietnamese'),
('Fishball','Chinese'),
('Fishball','Japanese'),
('Fishball','Malaysian'),
('Fishball','Singaporean'),
('Fishball','Thai'),
('Fishball','Vietnamese'),
('Sausage','Japanese'),
('Sausage','Korean'),
('Sausage','Malaysian'),
('Sausage','Singaporean'),
('Sausage','Western'),
('Meat Roll (Ngoh Hiang)','Chinese'),
('Meat Roll (Ngoh Hiang)','Malaysian'),
('Meat Roll (Ngoh Hiang)','Singaporean'),
('Liver Roll','Chinese'),
('Liver Roll','Malaysian'),
('Liver Roll','Singaporean'),

-- Stall 3 (Zhen Zhen Porridge)

('Plain Porridge','Chinese'),
('Plain Porridge','Singaporean'),
('Century Egg and Pork Porridge','Chinese'),
('Century Egg and Pork Porridge','Singaporean'),
('Chicken Porridge','Chinese'),
('Chicken Porridge','Malaysian'),
('Chicken Porridge','Singaporean'),
('Fish Porridge','Chinese'),
('Fish Porridge','Malaysian'),
('Fish Porridge','Singaporean'),
('Mixed Pork Porridge','Chinese'),
('Mixed Pork Porridge','Singaporean'),
('Abalone Porridge','Chinese'),
('Abalone Porridge','Singaporean'),
('Seafood Porridge','Chinese'),
('Seafood Porridge','Malaysian'),
('Seafood Porridge','Singaporean'),
('Vegetable Porridge','Chinese'),
('Vegetable Porridge','Singaporean'),
('Salted Egg Porridge','Chinese'),
('Salted Egg Porridge','Singaporean'),
('Pork Porridge','Chinese'),
('Pork Porridge','Malaysian'),
('Pork Porridge','Singaporean')
) AS mapping (ItemName,CuisineName)
ON mi.ItemName=mapping.ItemName
JOIN dbo.Cuisine c ON c.CuisineName=mapping.CuisineName
WHERE NOT EXISTS (
SELECT 1 FROM dbo.MenuItemCuisine mic
WHERE mic.MenuItemID=mi.MenuItemID
AND mic.CuisineID=c.CuisineID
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
