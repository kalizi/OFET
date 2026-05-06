import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    consumePendingReceiptAmount,
    deleteExpense,
    getExpenses,
    getSettings,
    saveExpense,
    saveSettings,
    setPendingReceiptAmount,
} from "@/lib/storage";
import type { Expense } from "@/lib/types";

const mockExpense = (id: string, amountCents = 500): Expense => ({
    id,
    amountCents,
    category: "Alimentari",
    store: "Supermercato",
    name: "Test",
    createdAt: new Date().toISOString(),
});

beforeEach(async () => {
    await AsyncStorage.clear();
});

describe("getExpenses", () => {
    it("returns empty array when storage is empty", async () => {
        expect(await getExpenses()).toEqual([]);
    });

    it("returns parsed expenses", async () => {
        const expense = mockExpense("1");
        await AsyncStorage.setItem(
            "ofet:expenses",
            JSON.stringify([expense]),
        );
        expect(await getExpenses()).toEqual([expense]);
    });

    it("returns empty array on corrupted data", async () => {
        await AsyncStorage.setItem("ofet:expenses", "not-json");
        expect(await getExpenses()).toEqual([]);
    });
});

describe("saveExpense", () => {
    it("prepends new expense to existing list", async () => {
        const first = mockExpense("1");
        const second = mockExpense("2");
        await saveExpense(first);
        await saveExpense(second);
        const result = await getExpenses();
        expect(result[0].id).toBe("2");
        expect(result[1].id).toBe("1");
    });
});

describe("deleteExpense", () => {
    it("removes expense by id", async () => {
        await saveExpense(mockExpense("1"));
        await saveExpense(mockExpense("2"));
        await deleteExpense("1");
        const result = await getExpenses();
        expect(result).toHaveLength(1);
        expect(result[0].id).toBe("2");
    });

    it("is a no-op for non-existent id", async () => {
        await saveExpense(mockExpense("1"));
        await deleteExpense("999");
        expect(await getExpenses()).toHaveLength(1);
    });
});

describe("getSettings", () => {
    it("returns default settings when storage is empty", async () => {
        const settings = await getSettings();
        expect(settings.categories.length).toBeGreaterThan(0);
        expect(settings.stores.length).toBeGreaterThan(0);
    });

    it("returns default settings on corrupted data", async () => {
        await AsyncStorage.setItem("ofet:settings", "bad");
        const settings = await getSettings();
        expect(Array.isArray(settings.categories)).toBe(true);
    });

    it("deduplicates categories and stores on load", async () => {
        await AsyncStorage.setItem(
            "ofet:settings",
            JSON.stringify({
                categories: ["Food", "food", "Travel"],
                stores: ["Shop", "shop"],
            }),
        );
        const settings = await getSettings();
        expect(settings.categories).toEqual(["Food", "Travel"]);
        expect(settings.stores).toEqual(["Shop"]);
    });
});

describe("saveSettings", () => {
    it("persists and sanitizes settings", async () => {
        await saveSettings({
            categories: ["Food", "food"],
            stores: ["Shop"],
        });
        const settings = await getSettings();
        expect(settings.categories).toEqual(["Food"]);
        expect(settings.stores).toEqual(["Shop"]);
    });
});

describe("setPendingReceiptAmount / consumePendingReceiptAmount", () => {
    it("stores and consumes a pending amount", async () => {
        await setPendingReceiptAmount(1234);
        expect(await consumePendingReceiptAmount()).toBe(1234);
    });

    it("returns null when nothing is pending", async () => {
        expect(await consumePendingReceiptAmount()).toBeNull();
    });

    it("clears the value after consuming", async () => {
        await setPendingReceiptAmount(100);
        await consumePendingReceiptAmount();
        expect(await consumePendingReceiptAmount()).toBeNull();
    });

    it("ignores non-integer values", async () => {
        await setPendingReceiptAmount(1.5);
        expect(await consumePendingReceiptAmount()).toBeNull();
    });

    it("ignores negative values", async () => {
        await setPendingReceiptAmount(-10);
        expect(await consumePendingReceiptAmount()).toBeNull();
    });
});
