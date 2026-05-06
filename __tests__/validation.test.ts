import {
    isPositiveCents,
    MAX_TEXT_LENGTH,
    normalizeText,
    sanitizeOptionalText,
    uniqueCaseInsensitive,
} from "@/lib/validation";

describe("normalizeText", () => {
    it("collapses multiple spaces", () => {
        expect(normalizeText("  hello   world  ")).toBe("hello world");
    });

    it("collapses tabs and newlines", () => {
        expect(normalizeText("hello\t\tworld")).toBe("hello world");
        expect(normalizeText("hello\nworld")).toBe("hello world");
    });

    it("returns empty string for whitespace-only input", () => {
        expect(normalizeText("   ")).toBe("");
    });

    it("leaves already-clean text unchanged", () => {
        expect(normalizeText("hello world")).toBe("hello world");
    });
});

describe("sanitizeOptionalText", () => {
    it("truncates to MAX_TEXT_LENGTH", () => {
        const long = "a".repeat(200);
        expect(sanitizeOptionalText(long)).toHaveLength(MAX_TEXT_LENGTH);
    });

    it("normalizes whitespace before truncating", () => {
        expect(sanitizeOptionalText("  hello  ")).toBe("hello");
    });

    it("returns empty string for whitespace-only input", () => {
        expect(sanitizeOptionalText("   ")).toBe("");
    });
});

describe("isPositiveCents", () => {
    it("accepts positive integers", () => {
        expect(isPositiveCents(1)).toBe(true);
        expect(isPositiveCents(100)).toBe(true);
    });

    it("rejects zero", () => {
        expect(isPositiveCents(0)).toBe(false);
    });

    it("rejects negative values", () => {
        expect(isPositiveCents(-1)).toBe(false);
        expect(isPositiveCents(-100)).toBe(false);
    });

    it("rejects floats", () => {
        expect(isPositiveCents(1.2)).toBe(false);
        expect(isPositiveCents(0.5)).toBe(false);
    });
});

describe("uniqueCaseInsensitive", () => {
    it("deduplicates case-insensitively, keeping first occurrence", () => {
        expect(uniqueCaseInsensitive(["Store", "store", "STORE"])).toEqual([
            "Store",
        ]);
    });

    it("drops empty and whitespace-only values", () => {
        expect(uniqueCaseInsensitive(["", "  ", "Market"])).toEqual(["Market"]);
    });

    it("trims whitespace from values", () => {
        expect(uniqueCaseInsensitive([" Store ", "Market"])).toEqual([
            "Store",
            "Market",
        ]);
    });

    it("returns empty array for all-empty input", () => {
        expect(uniqueCaseInsensitive(["", " ", ""])).toEqual([]);
    });

    it("preserves order of first occurrences", () => {
        expect(uniqueCaseInsensitive(["B", "A", "b", "C"])).toEqual([
            "B",
            "A",
            "C",
        ]);
    });
});
