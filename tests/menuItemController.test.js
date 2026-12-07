const { parseCuisineIds } = require("../controllers/menuItemController");

// parseCuisineIds normalizes cuisineIds from three possible frontend shapes
// (JSON array string, comma-separated string, or a real array) into a plain
// array of numbers. Pure function - no database, no mocking needed.
describe("parseCuisineIds", () => {
    test("parses a JSON array string", () => {
        expect(parseCuisineIds("[1,2,3]")).toEqual([1, 2, 3]);
    });

    test("parses a comma-separated string", () => {
        expect(parseCuisineIds("1,2,3")).toEqual([1, 2, 3]);
    });

    test("parses a comma-separated string with spaces", () => {
        expect(parseCuisineIds("1, 2, 3")).toEqual([1, 2, 3]);
    });

    test("passes through a real array, converting entries to numbers", () => {
        expect(parseCuisineIds([1, "2", 3])).toEqual([1, 2, 3]);
    });

    test("returns an empty array for null", () => {
        expect(parseCuisineIds(null)).toEqual([]);
    });

    test("returns an empty array for undefined", () => {
        expect(parseCuisineIds(undefined)).toEqual([]);
    });

    test("returns an empty array for an empty string", () => {
        expect(parseCuisineIds("")).toEqual([]);
    });

    test("handles a single numeric ID with no commas", () => {
        expect(parseCuisineIds("5")).toEqual([5]);
    });

    test("filters out empty entries from a trailing comma", () => {
        expect(parseCuisineIds("1,2,")).toEqual([1, 2]);
    });
});
