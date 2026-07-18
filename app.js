// I set up nodemon so u dont need to manually end and start the program everytime
// to start it just type "npm run appServer" in ur terminal
// you don't need to use this, it's just convenient in my opinion

const express = require("express");
const sql = require("mssql");
const dotenv = require("dotenv").config();
const path = require("path");

const app = express();
const port = process.env.port || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const PatronController = require("./controllers/PatronController");
const VendorController = require("./controllers/VendorController");

const {validatePatron, validatePatronSearch} = require("./middlewares/PatronValidation");
const {validateVendor, validateVendorSearch} = require("./middlewares/VendorValidation");

// Routes Start Here vv
//format is here too if you need it :D
//app.{whichever http req}("/{your url path eg. Users}/(:id - depends)", Any middleware u need, controller functions);

//Patron routes
app.get("/Patrons/search", validatePatronSearch, PatronController.searchPatrons);
app.get("/Patrons/:id", validatePatronSearch, PatronController.getPatronbyId);
app.get("/Patrons", PatronController.getAllPatrons);
app.post("/Patrons", validatePatron, PatronController.createPatron);
app.put("/Patrons/:id", validatePatronSearch, validatePatron, PatronController.updatePatron);
app.delete("/Patrons/:id", validatePatronSearch, PatronController.deletePatron);

//Vendor routes
app.get("/Vendors/search", validateVendorSearch, VendorController.searchVendors);
app.get("/Vendors/:id", validateVendorSearch, VendorController.getVendorbyId);
app.get("/Vendors", VendorController.getAllVendors);
app.post("/Vendors", validateVendor, VendorController.createVendor);
app.put("/Vendors/:id", validateVendorSearch, validateVendor, VendorController.updateVendor);
app.delete("/Vendors/:id", validateVendorSearch, VendorController.deleteVendor);

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});

process.on("SIGINT", async () => {
    console.log("Server is shutting down");
    await sql.close();
    console.log("Database connection closed");
    process.exit(0);
});
