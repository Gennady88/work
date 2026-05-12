type SqlOptional<T> = T | "NULL";

export type StoredProceduresArgs = {
    "prc_example": {
        user_id: number;
        search_fullname: SqlOptional<string>
    };
};

export type PaginationStoredProcedureResult<T> = {
    total: number;
    page: number;
    size: number;
    items: T[];
};

export type StoredProceduresResults = {
    "prc_example": {
        user_id: number
    };
};

export type StoredProceduresResponses = {
    [K in keyof StoredProceduresArgs]: K extends keyof StoredProceduresResults ? StoredProceduresResults[K] : never;
};
