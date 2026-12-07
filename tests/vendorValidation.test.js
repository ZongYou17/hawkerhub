const {
    validateMenuItemBody,
    validateFeedbackSubmit,
    validateFeedbackReply,
} = require("../middlewares/vendorValidation");

// Builds a fake Express response object with jest mock functions, so we can
// assert on what status/json it was called with, matching how status().json()
// chains in the real middleware.
function mockRes() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

describe("validateMenuItemBody", () => {
    test("calls next() when itemName and price are valid", () => {
        const req = { body: { itemName: "Fried Rice", price: 4.5 } };
        const res = mockRes();
        const next = jest.fn();

        validateMenuItemBody(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
    });

    test("rejects a missing itemName with 400", () => {
        const req = { body: { price: 4.5 } };
        const res = mockRes();
        const next = jest.fn();

        validateMenuItemBody(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
    });

    test("rejects a blank itemName (whitespace only) with 400", () => {
        const req = { body: { itemName: "   ", price: 4.5 } };
        const res = mockRes();
        const next = jest.fn();

        validateMenuItemBody(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
    });

    test("rejects a zero or negative price with 400", () => {
        const req = { body: { itemName: "Fried Rice", price: 0 } };
        const res = mockRes();
        const next = jest.fn();

        validateMenuItemBody(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
    });

    test("rejects a non-numeric price with 400", () => {
        const req = { body: { itemName: "Fried Rice", price: "free" } };
        const res = mockRes();
        const next = jest.fn();

        validateMenuItemBody(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
    });
});

describe("validateFeedbackSubmit", () => {
    const validBody = {
        type: "Feedback",
        customerName: "Alice",
        content: "Great food!",
        rating: 5,
    };

    test("calls next() for a valid Feedback submission", () => {
        const req = { body: validBody };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(next).toHaveBeenCalled();
    });

    test("calls next() for a valid Complaint submission (rating still required)", () => {
        const req = { body: { ...validBody, type: "Complaint" } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(next).toHaveBeenCalled();
    });

    test("rejects an invalid type with 400", () => {
        const req = { body: { ...validBody, type: "Praise" } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
    });

    test("rejects a missing rating with 400", () => {
        const req = { body: { ...validBody, rating: undefined } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("rejects a rating above 5 with 400", () => {
        const req = { body: { ...validBody, rating: 6 } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("rejects a rating below 1 with 400", () => {
        const req = { body: { ...validBody, rating: 0 } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("allows an omitted menuItemId (general stall feedback)", () => {
        const req = { body: validBody };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(next).toHaveBeenCalled();
    });

    test("rejects an invalid (non-positive) menuItemId with 400", () => {
        const req = { body: { ...validBody, menuItemId: -1 } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackSubmit(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
    });
});

describe("validateFeedbackReply", () => {
    test("calls next() for a non-empty replyMessage", () => {
        const req = { body: { replyMessage: "Thanks for your feedback!" } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackReply(req, res, next);

        expect(next).toHaveBeenCalled();
    });

    test("rejects a missing replyMessage with 400", () => {
        const req = { body: {} };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackReply(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(next).not.toHaveBeenCalled();
    });

    test("rejects a whitespace-only replyMessage with 400", () => {
        const req = { body: { replyMessage: "   " } };
        const res = mockRes();
        const next = jest.fn();

        validateFeedbackReply(req, res, next);

        expect(res.status).toHaveBeenCalledWith(400);
    });
});
