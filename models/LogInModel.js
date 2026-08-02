const sql = require("mssql");
const dbConfig = require("../dbConfig");
const jswt = require("jsonwebtoken");

async function GetUser(token, refresh) {
    try {
        const user = jswt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, user) => {
            if (err) {
                throw err;
            } else {
                return user;
            }
        })
        return user;
    } catch (error) {
        console.log("Model Error: ", error);
        throw error;
    }
};

/*const AnoToken = await SessionRefresh(refresh);
                console.log("AnoToken: ", AnoToken);
                if (AnoToken) {
                    const anoUser = jswt.verify(AnoToken, process.env.ACCESS_TOKEN_SECRET, (anoErr, anoUser) => {
                        if (anoErr) {
                            console.log("here")
                            throw anoErr;
                        } else {
                            console.log("anouser: ", anoUser);
                            return anoUser;
                        }
                    })
                    return anoUser;
                }
                return anoUser;
*/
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
            const Atoken = jswt.verify(Token, process.env.REFRESH_TOKEN_SECRET, (err, user) => {
                if (err) {
                    console.log("error: ", err);
                    throw err;
                } else {
                    const accessToken = jswt.sign({ userID : user.userID , role : user.role }, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '15m' });
                    return accessToken;
                }
            })  
            return Atoken;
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
        const RT = jswt.sign(GuestObject, process.env.REFRESH_TOKEN_SECRET);
        const query = `INSERT INTO Tokens(UserId, UserRole, RefreshToken) Values(@id, @role, @token); Select SCOPE_IDENTITY() as TokenId;`;
        const request = connection.request();
        request.input("id", 0);
        request.input("role", RT.role);
        request.input("token", RT);

        await request.query(query);
        const AT = jswt.sign(GuestObject, process.env.ACCESS_TOKEN_SECRET, { expiresIn : '15m' });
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
    GetUser,
    SessionRefresh,
    LogOutUser,
    LogInGuest,
}