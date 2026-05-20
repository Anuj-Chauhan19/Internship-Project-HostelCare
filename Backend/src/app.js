const express = require("express");
const databaseController = require("./models/mongoose.js");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const http = require("http");
const Util = require("./utils/util.js");

const app = express();
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));

// Use admin routes
app.use('/api/admin', require('./routes/AdminRoutes'));

// Use student routes
app.use('/api/student', require('./routes/StudentRoutes'));

// app.use(require("./routes/Student"));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));
(async () => {
    try {
        
        await databaseController.initConnection(); 
        const httpServer = http.createServer(app);
        
        httpServer.listen(process.env.PORT, function () {
            console.log("Server is running on", Util.getBaseURL());
        });

    } catch (error) {
        console.error("Error during start ", error);
    }
   
})();