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
        const query = `Select * From Vendors Where vendorID = @id;`;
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
            Where vendorName LIKE '%' + @searchTerm + '%'
            OR vendorEmail LIKE '%' + @searchTerm + '%';`;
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
            Set vendorName = @name, vendorContactNo = @number, vendorEmail = @email, vendorPassword = @password 
            Where vendorID = @id;`;
        const request = connection.request();
        request.input("name", updatedVendor.vendorName);
        request.input("number", updatedVendor.vendorContactNo);
        request.input("email", updatedVendor.vendorEmail);
        request.input("password", updatedVendor.vendorPassword);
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
        const query = `DELETE Vendors Where vendorId = @id;`;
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
        const query = `INSERT INTO Tokens(RefreshToken) Values(@token);`;
        const request = connection.request();
        request.input("token", token);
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