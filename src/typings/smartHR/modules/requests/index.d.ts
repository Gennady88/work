export type RequestStatusType = {
    id: XmlElem<string>;
    name: XmElem<string>;
};

export type RequestType = {
    id: XmlElem<number>;
    code: XmElem<string>;
    name: XmElem<string>;
};

export type RequestSettings = {
    request_status_types: RequestStatusType[];
    request_types: RequestType[];
};

export type Request = {
    page: XmlElem<number>;
    total_pages: XmlElem<number>;
    page_size: XmlElem<number>;
    row: XmlElem<number>;
    total_count: XmlElem<number>;
    id: XmlElem<number>;
    code: XmlElem<string | null>;
    name: XmlElem<string>;
    type: XmlElem<string>;
    object_name: XmlElem<string>;
    status_id: XmlElem<string>;
    status: XmlElem<string>;
    person_fullname: XmlElem<string>;
    create_date: XmlElem<Date>;
};

export type RequestResult = {
    page: number;
    page_size: number;
    total_pages: number;
    total_count: number;
    data: RequestData[];
};

export type RequestParams = {
    page: number;
    page_size: number;
    language: string | null;
    person_id: number | null;
    status?: string | null;
    search_query?: string | null;
    request_type?: string | null;
};

export type RequestMetaData = Pick<Request, "page" | "page_size" | "total_pages" | "total_count">;
export type RequestData = Partial<{
    id: number;
    code: string | null;
    name: string;
    type: string;
    object_name: string;
    status_id: string;
    status: string;
    person_fullname: string;
    create_date: Date
}>;