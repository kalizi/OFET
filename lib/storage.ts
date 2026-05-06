import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppSettings, Expense } from "./types";
import { uniqueCaseInsensitive } from "./validation";

const EXPENSES_KEY = "ofet:expenses";
const SETTINGS_KEY = "ofet:settings";
const PENDING_RECEIPT_TOTAL_KEY = "ofet:pending-receipt-total";

const DEFAULT_SETTINGS: AppSettings = {
    categories: [
        "Alimentari",
        "Trasporti",
        "Salute",
        "Intrattenimento",
        "Casa",
        "Altro",
    ],
    stores: ["Supermercato", "Amazon", "Farmacia", "Altro"],
};

function safeJsonParse<T>(raw: string | null, fallback: T): T {
    if (!raw) return fallback;

    try {
        return JSON.parse(raw) as T;
    } catch {
        return fallback;
    }
}

function sanitizeSettings(input: AppSettings): AppSettings {
    return {
        categories: uniqueCaseInsensitive(input.categories),
        stores: uniqueCaseInsensitive(input.stores),
    };
}

export async function getExpenses(): Promise<Expense[]> {
    const raw = await AsyncStorage.getItem(EXPENSES_KEY);
    const parsed = safeJsonParse<Expense[]>(raw, []);
    return Array.isArray(parsed) ? parsed : [];
}

export async function saveExpense(expense: Expense): Promise<void> {
    const existing = await getExpenses();
    await AsyncStorage.setItem(
        EXPENSES_KEY,
        JSON.stringify([expense, ...existing]),
    );
}

export async function deleteExpense(id: string): Promise<void> {
    const existing = await getExpenses();
    await AsyncStorage.setItem(
        EXPENSES_KEY,
        JSON.stringify(existing.filter((e) => e.id !== id)),
    );
}

export async function getSettings(): Promise<AppSettings> {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    const parsed = safeJsonParse<AppSettings>(raw, DEFAULT_SETTINGS);

    if (
        !parsed ||
        !Array.isArray(parsed.categories) ||
        !Array.isArray(parsed.stores)
    ) {
        return DEFAULT_SETTINGS;
    }

    return sanitizeSettings(parsed);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
    await AsyncStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(sanitizeSettings(settings)),
    );
}

export async function setPendingReceiptAmount(cents: number): Promise<void> {
    if (!Number.isInteger(cents) || cents < 0) return;
    await AsyncStorage.setItem(PENDING_RECEIPT_TOTAL_KEY, String(cents));
}

export async function consumePendingReceiptAmount(): Promise<number | null> {
    const raw = await AsyncStorage.getItem(PENDING_RECEIPT_TOTAL_KEY);
    if (raw === null) return null;

    await AsyncStorage.removeItem(PENDING_RECEIPT_TOTAL_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}
