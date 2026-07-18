const sql = require("mssql");
const dbConfig = require("../dbConfig");

const connectionConfig = { ...dbConfig, port: dbConfig.options.port };

async function getInspectionsByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT * FROM Inspection
                WHERE StallID = @StallID
                ORDER BY InspectionDate DESC
            `);
        return result.recordset;
    } finally {
        await connection.close();
    }
}

async function getHygieneGradesByStall(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT * FROM HygieneGrade
                WHERE StallID = @StallID
                ORDER BY StartDate DESC
            `);
        return result.recordset;
    } finally {
        await connection.close();
    }
}

async function getCurrentHygieneGrade(stallId) {
    const connection = await sql.connect(connectionConfig);
    try {
        const result = await connection.request()
            .input("StallID", sql.Int, stallId)
            .query(`
                SELECT TOP 1 * FROM HygieneGrade
                WHERE StallID = @StallID
                ORDER BY StartDate DESC
            `);
        return result.recordset[0];
    } finally {
        await connection.close();
    }
}

module.exports = { getInspectionsByStall, getHygieneGradesByStall, getCurrentHygieneGrade };
