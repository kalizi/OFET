export async function runWithAlertError(
    operation: () => Promise<void>,
    showError: () => void,
): Promise<void> {
    try {
        await operation();
    } catch {
        showError();
    }
}
