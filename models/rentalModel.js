const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

// Active rental agreement for this vendor's own stall
async function getActiveByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`
            SELECT TOP 1 * FROM RentalAgreement
            WHERE StallID = @StallID AND Status = 'Active'
            ORDER BY StartDate DESC
        `);
    return result.recordset[0];
}

// Full rental agreement history for this vendor's own stall, most recent first
async function getHistoryByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("StallID", sql.Int, stallId)
        .query(`SELECT * FROM RentalAgreement WHERE StallID = @StallID ORDER BY StartDate DESC`);
    return result.recordset;
}

// Look up any single rental agreement by its RentalID - read-only "tracking" lookup.
// Vendors do NOT renew agreements themselves (that's the operator's job); this just
// lets them check the details/status of another agreement for their own records.
async function getById(rentalId) {
    const connection = await sql.connect(connectionConfig);
    const result = await connection.request()
        .input("RentalID", sql.Int, rentalId)
        .query(`SELECT * FROM RentalAgreement WHERE RentalID = @RentalID`);
    return result.recordset[0];
}

module.exports = { getActiveByStall, getHistoryByStall, getById };
