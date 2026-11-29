/** The minimum a data source needs from a document database (easy to fake in tests). */
export interface DatabaseWrapper {
  find(query: object): Promise<Array<Record<string, unknown>>>;
  insertOne(doc: object): Promise<{ acknowledged: boolean }>;
}
