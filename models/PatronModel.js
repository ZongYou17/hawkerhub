const sql = require("mssql");
const dbConfig = require("../dbConfig");
const bcrypt = require("bcrypt");
const jswt = require("jsonwebtoken");

// Retrieve all users from database - ideally only we can use this
async function getAllPatrons() {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `Select * From Patrons;`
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

async function getPatronbyId(id) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `Select * From Patrons Where patronID = @id;`;
        const request = connection.request();
        request.input("id", id);
        const result = await request.query(query);

        return result.recordset[0];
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
async function searchPatrons(searchTerm) {
    let connection; 
    try {
        connection = await sql.connect(dbConfig);
        const request = connection.request();
        const query = `SELECT * From Patrons 
            Where patronName LIKE '%' + @searchTerm + '%'
            OR patronEmail LIKE '%' + @searchTerm + '%';`;
        request.input("searchTerm", sql.NVarChar, searchTerm);   
        const result = await request.query(query);

        return result.recordset[0];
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

async function createPatron(Patron) {
    let connection; 
    try {
        connection = await sql.connect(dbConfig);
        const query = `INSERT INTO Patrons(patronName, patronContactNo, patronEmail, patronPassword)
            Values(@patronName, @patronContactNo, @patronEmail, @password); Select Scope_Identity() as patronID`;
        const request = connection.request();
        request.input("patronName", Patron.patronName);
        request.input("patronContactNo", Patron.patronContactNo);
        request.input("patronEmail", Patron.patronEmail);
        const hashedPassword = await bcrypt.hash(Patron.patronPassword, 10);
        request.input("password", hashedPassword);
        const result = await request.query(query);

        const patronId = result.recordset[0].patronID;

        return await getPatronbyId(patronId);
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

async function updatePatron(id, updatedPatron) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `Update Patrons 
            Set patronName = @name, patronContactNo = @number, patronEmail = @email, patronPassword = @password 
            Where patronID = @id;`;
        const request = connection.request();
        const hashedPassword = await bcrypt.hash(updatedPatron.patronPassword, 10);
        request.input("name", updatedPatron.patronName);
        request.input("number", updatedPatron.patronContactNo);
        request.input("email", updatedPatron.patronEmail);
        request.input("password", hashedPassword);
        request.input("id", id);
        const result = await request.query(query);

        return await getPatronbyId(id);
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

async function deletePatron(id) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `DELETE Patrons Where patronId = @id;`;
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

async function LogInPatron(Patron) {
    const patronEmail = Patron.patronEmail;
    try {
        const patron = await searchPatrons(patronEmail);
        const patronObject = { userID : patron.patronID };
        if (await bcrypt.compare(Patron.patronPassword, patron.patronPassword)) {
            const accessToken = generateAccessToken(patronObject);
            const refreshToken = generateRefreshToken(patronObject);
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
    getAllPatrons,
    getPatronbyId,
    searchPatrons,
    createPatron,
    updatePatron,
    deletePatron,
    LogInPatron,
};