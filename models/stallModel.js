const sql = require("mssql");
const dbConfig = require("../dbConfig");

async function getAllStalls(location) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        let query = "SELECT StallID, StallName, Location , ImageURL FROM Stall WHERE IsActive = 1";
 
        if (location) {
            request.input("location", sql.NVarChar, location);
            query += " AND Location = @location";
        }
 
        const result = await request.query(query + " ORDER BY StallID ASC");
        return result.recordset;
    } catch (err) {
        console.error("Error in getAllStalls:", err);
        throw err;
    } finally {
    }
}

async function getStallById(stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("stallId", sql.Int, stallId)
            .query("SELECT StallID, StallName, Location, ImageURL FROM Stall WHERE StallID = @stallId AND IsActive = 1");
        return result.recordset[0];
    } catch (err) {
        console.error("Error in getStallById:", err);
        throw err;
    } finally {
    }
}

async function getStallByVendorId(vendorId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("vendorId", sql.Int, vendorId)
            .query("SELECT StallID, StallName, Location, ImageURL FROM Stall WHERE VendorID = @vendorId AND IsActive = 1");
        return result.recordset[0];
    } catch (err) {
        console.error("Error in getStallByVendorId:", err);
        throw err;
    } finally {
        if (connection) {
            await connection.close();
        }
    }
}

module.exports = {
    getAllStalls,
    getStallById,
    getStallByVendorId,
};
