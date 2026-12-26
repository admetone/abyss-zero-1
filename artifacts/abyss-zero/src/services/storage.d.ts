export declare function versionedStore<T extends object>(
  name: string,
): {
  read(): Partial<T> | null;
  write(data: T): boolean;
};
