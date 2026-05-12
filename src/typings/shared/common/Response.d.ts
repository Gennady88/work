export type ResponseObject<T = unknown> = {
    status: "success" | "failure",
    error: boolean,
    error_text: string | null,
    code: number,
    result: T,
    message: string
};
