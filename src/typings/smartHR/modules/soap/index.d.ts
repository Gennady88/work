export type soapRequest = {
    bode: string,
    headers: string,
    url: string
};

export type soapRequestNameSpaceObject = {
    name: string,
    url: string,
};

export type soapRequestParams = {
    url: string,
    soapAction: string,
    payload: XmlElem<unknown>,
    namespace: soapRequestNameSpaceObject[],
    headers?: string[]
};

export type requestPeriod = {
    start_date: Date,
    end_date: Date,
    start_date_with_extra: Date,
    end_date_with_extra: Date
};

export type prevPeriod = { 
    start_date: Date,
    end_date: Date
};