export const formatAmount = (cents: number): string => {
    const euros = cents / 100;
    return `€${euros.toFixed(2).replace(".", ",")}`;
};

export const QUICK_ADD: { label: string; cents: number }[] = [
    { label: "0,01", cents: 1 },
    { label: "0,10", cents: 10 },
    { label: "0,50", cents: 50 },
    { label: "1", cents: 100 },
    { label: "2", cents: 200 },
    { label: "10", cents: 1000 },
    { label: "20", cents: 2000 },
    { label: "50", cents: 5000 },
];
