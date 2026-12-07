jest.mock("../models/vendorOrderModel");

const vendorOrderModel = require("../models/vendorOrderModel");
const { updateOrderStatus, processRefund } = require("../controllers/vendorOrderController");

function mockRes() {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
}

// Database is mocked out - these tests check the guard/validation logic that
// decides whether a status update or refund is even allowed to proceed.
describe("updateOrderStatus", () => {
    test("returns 404 when the order does not exist", async () => {
        vendorOrderModel.getOrderById.mockResolvedValue(null);
        const req = { params: { id: "999" }, body: { status: "Preparing" } };
        const res = mockRes();
        const next = jest.fn();

        await updateOrderStatus(req, res, next);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(vendorOrderModel.updateOrderStatus).not.toHaveBeenCalled();
    });

    test("blocks changing the status of a Cancelled order with 409", async () => {
        vendorOrderModel.getOrderById.mockResolvedValue({ OrderID: 1, OrderStatus: "Cancelled" });
        const req = { params: { id: "1" }, body: { status: "Preparing" } };
        const res = mockRes();
        const next = jest.fn();

        await updateOrderStatus(req, res, next);

        expect(res.status).toHaveBeenCalledWith(409);
        expect(vendorOrderModel.updateOrderStatus).not.toHaveBeenCalled();
    });

    test("allows a valid status update on a Pending order", async () => {
        vendorOrderModel.getOrderById.mockResolvedValue({ OrderID: 1, OrderStatus: "Pending" });
        vendorOrderModel.updateOrderStatus.mockResolvedValue({ OrderID: 1, OrderStatus: "Preparing" });
        const req = { params: { id: "1" }, body: { status: "Preparing" } };
        const res = mockRes();
        const next = jest.fn();

        await updateOrderStatus(req, res, next);

        expect(vendorOrderModel.updateOrderStatus).toHaveBeenCalledWith("1", "Preparing");
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
});

describe("processRefund", () => {
    test("returns 404 when the order does not exist", async () => {
        vendorOrderModel.getOrderById.mockResolvedValue(null);
        const req = { params: { id: "999" } };
        const res = mockRes();
        const next = jest.fn();

        await processRefund(req, res, next);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(vendorOrderModel.createRefund).not.toHaveBeenCalled();
    });

    test("blocks refunding an order that isn't Cancelled, with 409", async () => {
        vendorOrderModel.getOrderById.mockResolvedValue({ OrderID: 1, OrderStatus: "Completed", TotalAmount: 10 });
        const req = { params: { id: "1" } };
        const res = mockRes();
        const next = jest.fn();

        await processRefund(req, res, next);

        expect(res.status).toHaveBeenCalledWith(409);
        expect(vendorOrderModel.createRefund).not.toHaveBeenCalled();
    });

    test("blocks refunding an order that was already refunded, with 409", async () => {
        vendorOrderModel.getOrderById.mockResolvedValue({ OrderID: 1, OrderStatus: "Cancelled", TotalAmount: 10 });
        vendorOrderModel.getRefundByOrderId.mockResolvedValue({ RefundID: 5 });
        const req = { params: { id: "1" } };
        const res = mockRes();
        const next = jest.fn();

        await processRefund(req, res, next);

        expect(res.status).toHaveBeenCalledWith(409);
        expect(vendorOrderModel.createRefund).not.toHaveBeenCalled();
    });

    test("processes a refund for a valid, not-yet-refunded Cancelled order", async () => {
        vendorOrderModel.getOrderById.mockResolvedValue({ OrderID: 1, OrderStatus: "Cancelled", TotalAmount: 25.5 });
        vendorOrderModel.getRefundByOrderId.mockResolvedValue(null);
        vendorOrderModel.createRefund.mockResolvedValue(7);
        const req = { params: { id: "1" } };
        const res = mockRes();
        const next = jest.fn();

        await processRefund(req, res, next);

        expect(vendorOrderModel.createRefund).toHaveBeenCalledWith("1");
        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(
            expect.objectContaining({ success: true, refundId: 7, amount: 25.5 })
        );
    });
});
