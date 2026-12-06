type Unwrap<T> =
  T extends Promise<infer U> ? U :
  T

type UnwrapListOrObject<Type> = {
  [P in keyof Type]: Unwrap<Type[P]>;
};

declare function forEach<Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<void>): Promise<void>;
declare function forEachParallel<Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<void>): Promise<void>;

declare function map<Result = any, Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<Result>): Promise<Array<Result>>;
declare function mapParallel<Result = any, Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<Result>): Promise<Array<Result>>;

declare function reduce<Input = any>(data: Array<Input>, handler: (previousValue: Input, currentValue: Input, index: number, array: Array<Input>) => Promise<Input>): Promise<Input>;
declare function reduce<Result = any, Input = any>(data: Array<Input>, handler: (previousValue: Result, currentValue: Input, index: number, array: Array<Input>) => Promise<Result>, initialValue: Result): Promise<Result>;

declare function reduceParallel<Result = any, Input = any>(
  data: Array<Input>,
  params: { pool: number, combine?: (acc: Result, partial: any, index: number) => Result },
  handler: (el: Input, index: number) => Promise<any>,
  initialValue: Result
): Promise<Result>;

declare function transform<Result = any, Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<Result> | null | undefined): Promise<Array<NonNullable<Result>>>;
declare function transformParallel<Result = any, Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<Result> | null | undefined): Promise<Array<NonNullable<Result>>>;

declare function filter<Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<unknown>): Promise<Array<Input>>;
declare function filterParallel<Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<unknown>): Promise<Array<Input>>;

declare function find<Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<unknown>): Promise<Input | undefined>;
declare function findParallel<Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<unknown>): Promise<Input | undefined>;

declare function while_(check: () => boolean, handler: () => Promise<void>, params?: { limit: number }): Promise<void>;
declare function while_(handler: () => Promise<boolean> | boolean, params?: { limit: number }): Promise<void>;

declare function retry<T extends (...args: any) => Promise<any>, E extends { new(...arg: any): any }>(fn: T, settings?: { attempt?: number, delay?: { ms: number }, ifError?: E }): (...argv: Parameters<T>) => Promise<Unwrap<ReturnType<T>>>;

declare function all<T>(list: T): Promise<UnwrapListOrObject<T>>;

declare function timeout(ms: number): Promise<void>;
declare function setImmediate(): Promise<void>;

declare const promise_mtd: {
  forEach: typeof forEach;
  forEachParallel: typeof forEachParallel;
  map: typeof map;
  mapParallel: typeof mapParallel;
  reduce: typeof reduce;
  reduceParallel: typeof reduceParallel;
  transform: typeof transform;
  transformParallel: typeof transformParallel;
  filter: typeof filter;
  filterParallel: typeof filterParallel;
  find: typeof find;
  findParallel: typeof findParallel;
  while_: typeof while_;
  retry: typeof retry;
  all: typeof all;
  timeout: typeof timeout;
  setImmediate: typeof setImmediate;
};

export = promise_mtd;
