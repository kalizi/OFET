import { runWithAlertError } from "@/lib/async";

describe("runWithAlertError", () => {
    it("calls the operation", async () => {
        const op = jest.fn().mockResolvedValue(undefined);
        const showError = jest.fn();
        await runWithAlertError(op, showError);
        expect(op).toHaveBeenCalledTimes(1);
    });

    it("does not call showError on success", async () => {
        const showError = jest.fn();
        await runWithAlertError(async () => {}, showError);
        expect(showError).not.toHaveBeenCalled();
    });

    it("calls showError when operation throws", async () => {
        const showError = jest.fn();
        await runWithAlertError(async () => {
            throw new Error("fail");
        }, showError);
        expect(showError).toHaveBeenCalledTimes(1);
    });

    it("does not rethrow the error", async () => {
        await expect(
            runWithAlertError(async () => {
                throw new Error("fail");
            }, jest.fn()),
        ).resolves.toBeUndefined();
    });
});
