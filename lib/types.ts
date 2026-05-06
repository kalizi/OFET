export type Expense = {
    id: string;
    amountCents: number;
    category: string;
    store: string;
    name: string;
    createdAt: string; // ISO string
};

export interface ReceiptItem {
    id: string;
    name: string;
    valueCents: number;
}

export type AppSettings = {
    categories: string[];
    stores: string[];
};

export type TimePeriod = "today" | "week" | "month" | "all";
