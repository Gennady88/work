export type toXmlElem<T> = {
    [K in keyof T]: XmlElem<T[K]>
};
