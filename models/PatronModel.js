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
        const query = `Select * From Patrons Where PatronID = @id;`;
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
            Where PatronName LIKE '%' + @searchTerm + '%'
            OR PatronEmail LIKE '%' + @searchTerm + '%';`;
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
        const query = `INSERT INTO Patrons(PatronName, PatronContactNo, DOB, PatronEmail, PatronPassword)
            Values(@patronName, @patronContactNo, @Date, @patronEmail, @password); Select Scope_Identity() as PatronID`;
        const request = connection.request();
        request.input("patronName", Patron.PatronName);
        request.input("patronContactNo", Patron.PatronContactNo);
        request.input("Date", Patron.DOB);
        request.input("patronEmail", Patron.PatronEmail);
        const hashedPassword = await bcrypt.hash(Patron.PatronPassword, 10);
        request.input("password", hashedPassword);
        const result = await request.query(query);
        const patronId = result.recordset[0].PatronID;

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
            Set PatronName = @name, PatronContactNo = @number, PatronEmail = @email, PatronPassword = @password
            Where PatronID = @id;`;
        const request = connection.request();
        const hashedPassword = await bcrypt.hash(updatedPatron.PatronPassword, 10);
        request.input("name", updatedPatron.PatronName);
        request.input("number", updatedPatron.PatronContactNo);
        request.input("email", updatedPatron.PatronEmail);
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
        const query = `DELETE Patrons Where PatronId = @id;`;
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
    const patronEmail = Patron.PatronEmail;
    try {
        const patron = await searchPatrons(patronEmail);
        if (!patron) {
            return null; // no account with that email
        }
        const patronObject = { userID : patron.PatronID , role : "Patron" };
        if (await bcrypt.compare(Patron.PatronPassword, patron.PatronPassword)) {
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
