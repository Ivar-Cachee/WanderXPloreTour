const sql = require("mssql/msnodesqlv8");

const config = {
    connectionString:
        "Driver={ODBC Driver 18 for SQL Server};" +
        "Server=localhost;" +
        "Database=SATourismDB;" +
        "Trusted_Connection=Yes;" +
        "TrustServerCertificate=Yes;"
};

let poolPromise;

async function connectDB() {
    if (!poolPromise) {
        poolPromise = sql.connect(config)
            .then(pool => {
                console.log("✅ Connected to SATourismDB successfully!");
                return pool;
            })
            .catch(error => {
                poolPromise = null;
                console.error("❌ Database connection failed:");
                console.error(error);
                throw error;
            });
    }

    return poolPromise;
}

module.exports = {
    sql,
    connectDB
};