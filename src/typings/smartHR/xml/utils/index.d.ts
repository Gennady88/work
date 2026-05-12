export type toXmlElem<T> = {
    [K in keyof T]: XmlElem<T[K]>
};

export type xqueryResult<T> = XmlElem<toXmlElem<T>>;
