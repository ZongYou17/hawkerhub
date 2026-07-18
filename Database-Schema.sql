For our Database Schema 
we can format this later

CREATE TABLE Patrons
( 
    patronID  int identity(1,1),
    patronName    varchar(100)  not NULL,
    patronContactNo  char(8)    NULL,
    patronEmail    varchar(50)    not NULL,
    patronPassword  varchar(100) Not Null,
    CONSTRAINT PK_Patrons PRIMARY KEY (patronID),
    CONSTRAINT CHK_Patrons_patronsEmail Check (PatronEmail Like '%@%'),
    CONSTRAINT CHK_Patrons_patronPassword Check (LEN(patronPassword) >= 8)
);
GO

CREATE UNIQUE INDEX UQ_Patrons_patronEmail
ON dbo.Patrons(patronEmail)
WHERE patronEmail IS NOT NULL;
GO

CREATE TABLE Vendors
( 
    vendorID  int identity(1,1),
    vendorName    varchar(100)  not NULL,
    vendorContactNo  char(8)    not NULL,
    vendorEmail    varchar(50)    not NULL,
    vendorPassword  varchar(100) Not Null,
    CONSTRAINT PK_Vendors PRIMARY KEY (vendorID),
    CONSTRAINT CHK_Vendors_vendorEmail Check (vendorEmail Like '%@%'),
    CONSTRAINT CHK_Vendors_vendorPassword Check (LEN(vendorPassword) >= 8)
);
GO

CREATE UNIQUE INDEX UQ_Vendors_vendorEmail
ON dbo.Vendors(vendorEmail)
WHERE vendorEmail IS NOT NULL;
GO

Create Table PatronSettings (
    patronId int Foreign Key Reference Patrons(patronID),
)

Create Table VendorSettings (
    vendorId int Foreign Key Reference Vendors(vendorID),
)

Create Table Tokens (
    RefreshToken varchar(255) Not Null,
)
GO