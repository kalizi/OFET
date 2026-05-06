import { formatAmount, QUICK_ADD } from "@/lib/format";

describe("formatAmount", () => {
    it("formats zero", () => {
        expect(formatAmount(0)).toBe("€0,00");
    });

    it("formats single cent", () => {
        expect(formatAmount(1)).toBe("€0,01");
    });

    it("formats whole euros", () => {
        expect(formatAmount(100)).toBe("€1,00");
        expect(formatAmount(5000)).toBe("€50,00");
    });

    it("formats mixed amounts", () => {
        expect(formatAmount(1234)).toBe("€12,34");
        expect(formatAmount(99)).toBe("€0,99");
    });

    it("uses comma as decimal separator", () => {
        expect(formatAmount(150)).toContain(",");
        expect(formatAmount(150)).not.toContain(".");
    });

    it("handles large amounts", () => {
        expect(formatAmount(100000)).toBe("€1000,00");
    });
});

describe("QUICK_ADD", () => {
    it("has at least one entry", () => {
        expect(QUICK_ADD.length).toBeGreaterThan(0);
    });

    it("every entry has a label and positive integer cents", () => {
        for (const entry of QUICK_ADD) {
            expect(typeof entry.label).toBe("string");
            expect(entry.label.length).toBeGreaterThan(0);
            expect(Number.isInteger(entry.cents)).toBe(true);
            expect(entry.cents).toBeGreaterThan(0);
        }
    });

    it("entries are sorted ascending by cents", () => {
        const cents = QUICK_ADD.map((e) => e.cents);
        expect(cents).toEqual([...cents].sort((a, b) => a - b));
    });
});
