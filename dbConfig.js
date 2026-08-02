// Named instances (e.g. "SQLEXPRESS") use a dynamic port discovered via the
// SQL Server Browser service, not a fixed port - so DB_PORT is optional and
// DB_INSTANCE takes over port resolution when it's set instead.
module.exports = {
    user : process.env.DB_USER,
    password : process.env.DB_PASSWORD,
    server : process.env.DB_SERVER,
    database : process.env.DB_DATABASE,
    trustServerCertificate : true,
    options: {
        ...(process.env.DB_PORT
            ? { port: parseInt(process.env.DB_PORT) }
            : { instanceName: process.env.DB_INSTANCE }),
        connectionTimeout: 60000,
    },
};