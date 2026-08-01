const sql = require("mssql");
const dbConfig = require("../dbConfig");
const jswt = require("jsonwebtoken");
const { generateAccessToken, generateRefreshToken } = require("../middlewares/LogInValidation");

async function SessionRefresh(Token) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `Select * From Tokens Where RefreshToken = @token;`;
        const request = await connection.request();
        request.input("token", Token);

        const result = await request.query(query);

        if (result.recordset.length === 0) {
            return null;
        } else {
            jswt.verify(Token, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
                if (err) {
                    return err;
                } else {
                    const accessToken = generateAccessToken({ userID : user.userID , role : user.role });
                    return accessToken;
                }
            })  
        }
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

async function LogOutUser(Token) {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const query = `Delete From Tokens Where RefreshToken = @token`;
        const request = connection.request();
        request.input("token", Token);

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

async function LogInGuest() {
    let connection;
    try {
        connection = await sql.connect(dbConfig);
        const GuestObject = { userID : -1, role : "Guest" };
        const RT = generateRefreshToken(GuestObject);
        const query = `INSERT INTO Tokens(UserId, UserRole, RefreshToken) Values(@id, @role, @token); Select SCOPE_IDENTITY() as TokenId;`;
        const request = connection.request();
        request.input("id", 0);
        request.input("role", "Guest");
        request.input("token", RT);

        await request.query(query);
        const AT = generateAccessToken(GuestObject);
        const tokens = { RT : RT, AT : AT };
        return tokens;
    } catch (error) {
        console.log("Database Error: ", error);
        throw error;
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error(err);
                console.log("Error Closing Database connection");
            }
        }
    }
};

module.exports = {
    SessionRefresh,
    LogOutUser,
    LogInGuest,
}