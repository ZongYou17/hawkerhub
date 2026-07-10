const sql = require("mssql");
const dbConfig = require("../dbConfig");

async function getAllStalls() {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .query("SELECT StallID, StallName, Description FROM Stall WHERE IsActive = 1");
        return result.recordset;
    } catch (err) {
        console.error("Error in getAllStalls:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

async function getStallById(stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("stallId", sql.Int, stallId)
            .query("SELECT StallID, StallName, Description FROM Stall WHERE StallID = @stallId AND IsActive = 1");
        return result.recordset[0];
    } catch (err) {
        console.error("Error in getStallById:", err);
        throw err;
    } finally {
        if (connection) {
            connection.close();
        }
    }
}

module.exports = {
    getAllStalls,
    getStallById
};