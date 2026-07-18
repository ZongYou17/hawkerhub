const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

async function getActiveByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 * FROM RentalAgreement
                WHERE StallID = @StallID AND Status = 'Active'
                ORDER BY StartDate DESC
            `);
        return result.recordset[0];
    } finally {
        await connection.close();
    }
}

async function getHistoryByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`SELECT * FROM RentalAgreement WHERE StallID = @StallID ORDER BY StartDate DESC`);
        return result.recordset;
    } finally {
        await connection.close();
    }
}

async function getById(rentalId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("RentalID", sql.Int, rentalId)
            .query(`SELECT * FROM RentalAgreement WHERE RentalID = @RentalID`);
        return result.recordset[0];
    } finally {
        await connection.close();
    }
}

// Expires the current active agreement and creates a new one straight after it
async function renew(stallId, months, monthlyAmount) {
    const connection = await sql.connect(connectionConfig);
    const transaction = new sql.Transaction(connection);
    await transaction.begin();

    try {
        const currentResult = await new sql.Request(transaction)
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 * FROM RentalAgreement
                WHERE StallID = @StallID AND Status = 'Active'
                ORDER BY StartDate DESC
            `);
        const current = currentResult.recordset[0];

        if (!current) {
            throw new Error("No active rental agreement found to renew");
        }

        await new sql.Request(transaction)
            .input("RentalID", sql.Int, current.RentalID)
            .query(`UPDATE RentalAgreement SET Status = 'Expired' WHERE RentalID = @RentalID`);

        const newStart = new Date(current.EndDate);
        newStart.setDate(newStart.getDate() + 1);
        const newEnd = new Date(newStart);
        newEnd.setMonth(newEnd.getMonth() + months);
        newEnd.setDate(newEnd.getDate() - 1);

        const insertResult = await new sql.Request(transaction)
            .input("StallID", sql.Int, stallId)
            .input("StartDate", sql.Date, newStart)
            .input("EndDate", sql.Date, newEnd)
            .input("RentalAmount", sql.Decimal(10, 2), monthlyAmount)
            .input("Status", sql.VarChar, "Active")
            .input("Terms", sql.VarChar, `Renewed for ${months} month(s)`)
            .query(`
                INSERT INTO RentalAgreement (StallID, StartDate, EndDate, RentalAmount, Status, Terms)
                OUTPUT INSERTED.RentalID
                VALUES (@StallID, @StartDate, @EndDate, @RentalAmount, @Status, @Terms)
            `);

        await transaction.commit();
        return insertResult.recordset[0].RentalID;
    } catch (err) {
        await transaction.rollback();
        throw err;
    } finally {
        await connection.close();
    }
}

module.exports = { getActiveByStall, getHistoryByStall, getById, renew };
