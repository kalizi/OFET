export const MAX_TEXT_LENGTH = 80;

export function normalizeText(input: string): string {
    return input.replace(/\s+/g, " ").trim();
}

export function sanitizeOptionalText(input: string): string {
    return normalizeText(input).slice(0, MAX_TEXT_LENGTH);
}

export function isPositiveCents(value: number): boolean {
    return Number.isInteger(value) && value > 0;
}

export function uniqueCaseInsensitive(values: string[]): string[] {
    const seen = new Set<string>();
    const result: string[] = [];

    for (const raw of values) {
        const value = sanitizeOptionalText(raw);
        if (!value) continue;

        const key = value.toLocaleLowerCase();
        if (seen.has(key)) continue;

        seen.add(key);
        result.push(value);
    }

    return result;
}
