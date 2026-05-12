export type resourceObject = {
  id: number,
  url: string,
  name: string,
  size: number,
  hash: string
};

export interface FileSourceModule extends XmlDocument {
  getFileUrl(url: string): string;
}
