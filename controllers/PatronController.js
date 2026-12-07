const PatronModel = require("../models/PatronModel");

async function getAllPatrons(req, res) {
    try {
        const Patrons = await PatronModel.getAllPatrons();
        res.status(200).json(Patrons);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Retrieving Users" });
    }
};

async function getPatronbyId(req,res) {
    const patronID = parseInt(req.params.id);
    if (!patronID) {
        return res.status(400).json({ message : "Patron ID is required!" });
    }

    try {
        const Patron = await PatronModel.getPatronbyId(patronID);
        res.status(200).json(Patron);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Retrieving User" });
    }
}
async function searchPatrons(req, res) {
    const searchTerm = req.query.searchTerm;
    if (!searchTerm) {
        return res.status(401).json({ message : "searchTerm is required!" });
    }
    
    try {
        const Patron = await PatronModel.searchPatrons(searchTerm);
        res.status(200).json(Patron);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Retrieving User" });
    }
};

async function createPatron(req, res) {
    try {
        const newPatron = await PatronModel.createPatron(req.body);
        res.status(201).json(newPatron);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Creating User" });
    }
};

async function updatePatron(req, res) {
    try {
        const patronId = parseInt(req.params.id);
        const updatedPatron = await PatronModel.updatePatron(patronId, req.body);
        res.status(200).json(updatedPatron);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Updating User" });
    }
};

async function deletePatron(req, res) {
    try {
        const patronId = parseInt(req.params.id);
        const result = await PatronModel.deletePatron(patronId);
        res.status(204).json({ message : "Successfully deleted User "});
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Deleting User" });
    }
};

async function LogInPatron(req, res) {
    const Patron = { PatronEmail : req.body.PatronEmail, PatronPassword : req.body.PatronPassword };
    try {
        const Tokens = await PatronModel.LogInPatron(Patron)
        if (Tokens == null) {
            return res.status(404).send("Log-In Failed")
        }
        const access = Tokens.accessToken;
        const refresh = Tokens.refreshToken;
        
        res.cookie("refreshToken", refresh, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
        })
        .status(200)
        .json(access);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Logging User In" });
    }
};

async function forgetPass(req, res) {
    const PatronId = parseInt(req.params.id);
    if (!PatronId) {
        return res.status(404).send("Invalid PatronID");
    }

    try {
        const updatedPatron = await PatronModel.forgetPass(PatronId, req.body);

        res.status(200).json(updatedPatron);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Updating User Password" });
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
    forgetPass,
};