const VendorModel = require("../models/VendorModel");

async function getAllVendors(req, res) {
    try {
        const Vendors = await VendorModel.getAllVendors();
        res.status(200).json(Vendors);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Retrieving Users" });
    }
};

async function getVendorbyId(req,res) {
    const vendorID = parseInt(req.params.id);
    if (!vendorID) {
        return res.status(400).json({ message : "Vendor ID is required!" });
    }

    try {
        const Vendor = await VendorModel.getVendorbyId(vendorID);
        res.status(200).json(Vendor);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Retrieving User" });
    }
}
async function searchVendors(req, res) {
    const searchTerm = req.query.searchTerm;
    if (!searchTerm) {
        return res.status(401).json({ message : "searchTerm is required!" });
    }
    
    try {
        const Vendor = await VendorModel.searchVendors(searchTerm);
        res.status(200).json(Vendor);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Retrieving User" });
    }
};

async function createVendor(req, res) {
    try {
        const newVendor = await VendorModel.createVendor(req.body);
        res.status(201).json(newVendor);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Creating User" });
    }
};

async function updateVendor(req, res) {
    try {
        const vendorId = parseInt(req.params.id);
        const updatedVendor = await VendorModel.updateVendor(vendorId, req.body);
        res.status(200).json(updatedVendor);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Updating User" });
    }
};

async function deleteVendor(req, res) {
    try {
        const vendorId = parseInt(req.params.id);
        const result = await VendorModel.deleteVendor(vendorId);
        res.status(204).json({ message : "Successfully deleted User "});
    } catch (error) {
        console.log("Controller Error: ", error);
        rres.status(500).json({ error : "Error Deleting User" });
    }
};

async function LogInVendor(req, res) {
    const Vendor = { VendorEmail : req.body.VendorEmail, VendorPassword : req.body.VendorPassword };
    try {
        const Tokens = await VendorModel.LogInVendor(Vendor)
        if (Tokens == null) {
            return res.status(404).json({ message: "Invalid email or password" });
        }
        const access = Tokens.accessToken;
        const refresh = Tokens.refreshToken;

        res.cookie("refreshToken", refresh, {
            httpOnly: true,
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
        }).status(200).json(access);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Logging User In" });
    }
};

async function forgetPass(req, res) {
    const vendorId = parseInt(req.params.id);
    if (!vendorId) {
        return res.status(404).send("Invalid VendorID");
    }

    try {
        const updatedVendor = await VendorModel.forgetPass(vendorId, req.body);

        res.status(200).json(updatedVendor);
    } catch (error) {
        console.log("Controller Error: ", error);
        res.status(500).json({ error : "Error Updating User Password" });
    }
}; 

module.exports = {
    getAllVendors,
    getVendorbyId,
    searchVendors,
    createVendor,
    updateVendor,
    deleteVendor,
    LogInVendor,
    forgetPass,
};