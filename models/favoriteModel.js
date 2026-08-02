const sql = require("mssql");
const dbConfig = require("../dbConfig");

async function createFavorite(patronId, stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("patronId", sql.Int, patronId)
            .input("stallId", sql.Int, stallId)
            .query(`INSERT INTO Favorite (PatronID, StallID)
                    OUTPUT INSERTED.FavoriteID, INSERTED.PatronID, INSERTED.StallID, INSERTED.CreatedAt
                    VALUES (@patronId, @stallId)`);
        return result.recordset[0];
    } catch (err) {
        // SQL Server error 2627 = unique constraint violation (already favorited)
        if (err.number === 2627) {
            return null;
        }
        console.error("Error in createFavorite:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

async function getFavoritesByPatronId(patronId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("patronId", sql.Int, patronId)
            .query(`SELECT f.FavoriteID, f.StallID, s.StallName, s.Location, s.ImageURL, f.CreatedAt
                    FROM Favorite f
                    JOIN Stall s ON f.StallID = s.StallID
                    WHERE f.PatronID = @patronId
                    ORDER BY f.CreatedAt DESC`);
        return result.recordset;
    } catch (err) {
        console.error("Error in getFavoritesByPatronId:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

async function deleteFavorite(patronId, stallId) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const result = await connection.request()
            .input("patronId", sql.Int, patronId)
            .input("stallId", sql.Int, stallId)
            .query(`DELETE FROM Favorite
                    OUTPUT DELETED.FavoriteID
                    WHERE PatronID = @patronId AND StallID = @stallId`);
        return result.recordset.length > 0;
    } catch (err) {
        console.error("Error in deleteFavorite:", err);
        throw err;
    } finally {
        if (connection) connection.close();
    }
}

module.exports = { createFavorite, getFavoritesByPatronId, deleteFavorite };