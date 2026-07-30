const sql = require("mssql");
const dbConfig = require("../dbConfig");
const bcrypt = require("bcrypt");
const jswt = require("jsonwebtoken");

// Retrieve all users from database - ideally only we can use this
async function getAllVendors() {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `Select * From Vendors;`
        const result = await connection.request().query(query);

        return result.recordset;
    } catch (error) {
        console.log("Database error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
};

async function getVendorbyId(id) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
<<<<<<< HEAD
        const query = `Select * From Vendors Where vendorID = @id;`;
=======
        const query = `Select * From Vendors Where VendorID = @id;`;
>>>>>>> main
        const request = connection.request();
        request.input("id", id);
        const result = await request.query(query);

        return result.recordset;
    } catch (error) {
        console.log("Database error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
}
async function searchVendors(searchTerm) {
    let connection; 
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        const query = `SELECT * From Vendors 
<<<<<<< HEAD
            Where vendorName LIKE '%' + @searchTerm + '%'
            OR vendorEmail LIKE '%' + @searchTerm + '%';`;
=======
            Where VendorName LIKE '%' + @searchTerm + '%'
            OR VendorEmail LIKE '%' + @searchTerm + '%';`;
>>>>>>> main
        request.input("searchTerm", sql.NVarChar, searchTerm);   
        const result = await request.query(query);

        return result.recordset;
    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
};

async function createVendor(Vendor) {
    let connection; 
    try {
        connection = await sql.connect(dbConfig);
<<<<<<< HEAD
        const query = `INSERT INTO Vendors(vendorName, vendorContactNo, vendorEmail, vendorPassword)
            Values(@Name, @ContactNo, @Email, @password); Select Scope_Identity() as userID`;
        const request = connection.request();
        request.input("Name", Vendor.vendorName);
        request.input("ContactNo", Vendor.vendorContactNo);
        request.input("Email", Vendor.vendorEmail);
        const hashedPassword = await bcrypt.hash(Vendor.vendorPassword, 10);
        request.input("password", hashedPassword);
        const result = await request.query(query);

        const vendorId = result.recordset[0].vendorID;
=======
        const query = `INSERT INTO Vendors(VendorName, VendorContactNo, DOB, VendorEmail, VendorPassword)
            Values(@Name, @ContactNo, @Date, @Email, @password); Select Scope_Identity() as VendorID`;
        const request = connection.request();
        request.input("Name", Vendor.VendorName);
        request.input("ContactNo", Vendor.VendorContactNo);
        request.input("Date", Vendor.DOB);
        request.input("Email", Vendor.VendorEmail);
        const hashedPassword = await bcrypt.hash(Vendor.VendorPassword, 10);
        request.input("password", hashedPassword);
        const result = await request.query(query);

        const vendorId = result.recordset[0].VendorID;
>>>>>>> main

        return await getVendorbyId(vendorId);
    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
};

async function updateVendor(id, updatedVendor) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `Update Vendors 
<<<<<<< HEAD
            Set vendorName = @name, vendorContactNo = @number, vendorEmail = @email, vendorPassword = @password 
            Where vendorID = @id;`;
        const request = connection.request();
        request.input("name", updatedVendor.vendorName);
        request.input("number", updatedVendor.vendorContactNo);
        request.input("email", updatedVendor.vendorEmail);
        request.input("password", updatedVendor.vendorPassword);
=======
            Set VendorName = @name, VendorContactNo = @number, VendorEmail = @email, VendorPassword = @password 
            Where VendorID = @id;`;
        const request = connection.request();
        request.input("name", updatedVendor.VendorName);
        request.input("number", updatedVendor.VendorContactNo);
        request.input("email", updatedVendor.VendorEmail);
        const hashedPassword = await bcrypt.hash(updatedVendor.VendorPassword, 10);
        request.input("password", hashedPassword);
>>>>>>> main
        request.input("id", id);
        const result = await request.query(query);

        return await getVendorbyId(id);
    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
};

async function deleteVendor(id) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
<<<<<<< HEAD
        const query = `DELETE Vendors Where vendorId = @id;`;
=======
        const query = `DELETE Vendors Where VendorId = @id;`;
>>>>>>> main
        const request = connection.request();
        request.input("id", id);
        const result = await request.query(query);

    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
};

const { generateAccessToken, generateRefreshToken } = require("../middlewares/LogInValidation");

async function LogInVendor(Vendor) {
<<<<<<< HEAD
    const vendorEmail = Vendor.vendorEmail;
    try {
        // FIXED (Jeffy): searchVendors returns an array (it's also used for
        // multi-result vendor search elsewhere), but this was treating the
        // array itself as a single vendor record - vendor.vendorPassword
        // was always undefined, so bcrypt.compare() threw on every login
        // attempt. Take the first match instead, and fail cleanly if the
        // email doesn't match any vendor at all.
        const results = await searchVendors(vendorEmail);
        const vendor = results.find(v => v.vendorEmail.toLowerCase() === vendorEmail.toLowerCase());
        if (!vendor) {
            return null;
        }

        const vendorObject = { userID : vendor.vendorID };
        if (await bcrypt.compare(Vendor.vendorPassword, vendor.vendorPassword)) {
=======
    const vendorEmail = Vendor.VendorEmail;
    try {
        const vendor = await searchVendors(vendorEmail);
        const vendorObject = { userID : vendor.VendorID , role : "Vendor" };
        if (await bcrypt.compare(Vendor.VendorPassword, vendor.VendorPassword)) {
>>>>>>> main
            const accessToken = generateAccessToken(vendorObject);
            const refreshToken = generateRefreshToken(vendorObject);
            await createToken(refreshToken);
            return { accessToken : accessToken, refreshToken : refreshToken };
        } else {
            return null;
        }
    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    }
};

async function createToken(token) {
    let connection; 
    try {
        connection = await sql.connect(dbConfig);
<<<<<<< HEAD
        const query = `INSERT INTO Tokens(RefreshToken) Values(@token);`;
        const request = connection.request();
        request.input("token", token);
=======
        const query = `INSERT INTO Tokens(UserId, UserRole, RefreshToken) Values(@id, @role, @token);`;
        const request = connection.request();
        const temp = token;
        jswt.verify(token, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
            if (err) {
                throw err;
                console.log("error: ", err);
            } else {
                request.input("token", token);
                request.input("id", user.userID);
                request.input("role", user.role);
            }
        })
>>>>>>> main
        const result = await request.query(query);
        console.log("Refresh Token Created Successfully");
    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.log("Error closing database connection, ", err);
            }
        }
    }
};

module.exports = {
    getAllVendors,
    getVendorbyId,
    searchVendors,
    createVendor,
    updateVendor,
    deleteVendor,
    LogInVendor,
};