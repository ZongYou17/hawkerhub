jest.mock("../models/hygieneModel");

const hygieneModel = require("../models/hygieneModel");
const { getHygieneGradeHistory } = require("../controllers/hygieneController");

function mockRes() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

// The database is mocked out entirely here - these tests only check the
// trend calculation logic (Improving/Declining/Steady/Not enough data),
// which is pure logic living inside the controller, independent of SQL Server.
describe("getHygieneGradeHistory - trend calculation", () => {
    const req = { params: { stallId: "1" } };

    test("reports 'Improving' when the latest grade is better than the previous one", async () => {
        hygieneModel.getHygieneGradesByStall.mockResolvedValue([
            { Grade: "A" }, // most recent
            { Grade: "C" }, // previous
        ]);
        const res = mockRes();
        const next = jest.fn();

        await getHygieneGradeHistory(req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ trend: "Improving" }) })
        );
    });

    test("reports 'Declining' when the latest grade is worse than the previous one", async () => {
        hygieneModel.getHygieneGradesByStall.mockResolvedValue([
            { Grade: "D" },
            { Grade: "B" },
        ]);
        const res = mockRes();
        const next = jest.fn();

        await getHygieneGradeHistory(req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ trend: "Declining" }) })
        );
    });

    test("reports 'Steady' when the two most recent grades are the same", async () => {
        hygieneModel.getHygieneGradesByStall.mockResolvedValue([
            { Grade: "B" },
            { Grade: "B" },
        ]);
        const res = mockRes();
        const next = jest.fn();

        await getHygieneGradeHistory(req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ trend: "Steady" }) })
        );
    });

    test("reports 'Not enough data' with fewer than two grades on record", async () => {
        hygieneModel.getHygieneGradesByStall.mockResolvedValue([{ Grade: "A" }]);
        const res = mockRes();
        const next = jest.fn();

        await getHygieneGradeHistory(req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ trend: "Not enough data" }) })
        );
    });

    test("reports 'Not enough data' with zero grades on record", async () => {
        hygieneModel.getHygieneGradesByStall.mockResolvedValue([]);
        const res = mockRes();
        const next = jest.fn();

        await getHygieneGradeHistory(req, res, next);

        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ data: expect.objectContaining({ trend: "Not enough data" }) })
        );
    });

    test("forwards database errors to next() instead of crashing", async () => {
        hygieneModel.getHygieneGradesByStall.mockRejectedValue(new Error("DB connection failed"));
        const res = mockRes();
        const next = jest.fn();

        await getHygieneGradeHistory(req, res, next);

        expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
});
