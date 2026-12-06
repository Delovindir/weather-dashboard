import { describe, it, expect } from "vitest";
import { updateSearchHistory } from "./searchHistory";

describe("updateSearchHistory", () => {
     it("should add a city to an empty search history", () => {
        const history: string[] = [];
        const result = updateSearchHistory(history, "Prague");
        expect(result).toEqual(["Prague"]);
    });
    
    it("should add a city to an existing history", () => {
        const history: string[] = ["Prague"];
        const result = updateSearchHistory(history, "Berlin");
        expect(result).toEqual(["Berlin", "Prague"]);
    });

    it("should reposition an existing city without duplication", () => {
        const history: string[] = ["Berlin", "Prague"];
        const result = updateSearchHistory(history, "Prague");
        expect(result).toEqual(["Prague", "Berlin"]);
    });

    it("should preserve the original array", () => {
        const history: string[] = ["Berlin", "Prague"];
        const result = updateSearchHistory(history, "Amsterdam");
        // original array should remain unchanged
        expect(history).toEqual(["Berlin", "Prague"]);
        // resulting array should have the new city at the top
        expect(result).toEqual(["Amsterdam", "Berlin", "Prague"]); 
    });

    it("should limit the search history to five cities", () => {
        // Arrange: A history containing five cities
        const history: string[] = ["Berlin", "Prague", "Amsterdam", "Paris", "London"];

        // Act: Add a sixth city
        const result = updateSearchHistory(history, "Rome");

        // Assert: Only the five most recent cities remain
        expect(result).toEqual(["Rome", "Berlin", "Prague", "Amsterdam", "Paris"]);
    });
});