const inspectionModel = require("../models/inspectionModel");

const GRADE_SCORE = { A: 4, B: 3, C: 2, D: 1 };

async function getInspectionHistory(req, res, next) {
    try {
        const inspections = await inspectionModel.getInspectionsByStall(req.params.stallId);
        res.json({ success: true, data: inspections });
    } catch (err) {
        next(err);
    }
}

// Full hygiene grade history + a simple trend read (improving/declining/steady),
// based on comparing the two most recent grades
async function getHygieneGradeHistory(req, res, next) {
    try {
        const grades = await inspectionModel.getHygieneGradesByStall(req.params.stallId);

        let trend = "Not enough data";
        if (grades.length >= 2) {
            const latestScore = GRADE_SCORE[grades[0].Grade] || 0;
            const previousScore = GRADE_SCORE[grades[1].Grade] || 0;
            if (latestScore > previousScore) trend = "Improving";
            else if (latestScore < previousScore) trend = "Declining";
            else trend = "Steady";
        }

        res.json({ success: true, data: { grades, trend } });
    } catch (err) {
        next(err);
    }
}

async function getCurrentHygieneGrade(req, res, next) {
    try {
        const grade = await inspectionModel.getCurrentHygieneGrade(req.params.stallId);
        if (!grade) {
            return res.status(404).json({ success: false, message: "No hygiene grade found for this stall" });
        }
        res.json({ success: true, data: grade });
    } catch (err) {
        next(err);
    }
}

module.exports = { getInspectionHistory, getHygieneGradeHistory, getCurrentHygieneGrade };
