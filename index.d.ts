type Unwrap<T> =
  T extends Promise<infer U> ? U :
  T extends (...args: any) => Promise<infer U> ? U :
  T extends (...args: any) => infer U ? U :
  T

type UnwrapListOrObject<Type> = {
  [P in keyof Type]: Unwrap<Type[P]>;
};

declare module 'promise_mtd' {
  export function forEach<Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<void>): Promise<void>;
  export function forEachParallel<Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<void>): Promise<void>;

  export function map<Result = any, Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<Result>): Promise<Array<Result>>;
  export function mapParallel<Result = any, Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<Result>): Promise<Array<Result>>;

  export function reduce<Result = any, Input = any>(data: Array<Input>, handler: (previousValue: Result, currentValue: Input, index: number, array: Array<Input>) => Promise<Result>, initialValue: Result): Promise<Result>;

  export function reduceParallel<Result = any, Input = any>(
    data: Array<Input>,
    params: { pool: number, combine?: (acc: Result, partial: any, index: number) => Result },
    handler: (el: Input, index: number) => Promise<any>,
    initialValue: Result
  ): Promise<Result>;

  export function transform<Result = any, Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<Result> | null | undefined): Promise<Array<NonNullable<Result>>>;
  export function transformParallel<Result = any, Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<Result> | null | undefined): Promise<Array<NonNullable<Result>>>;

  export function filter<Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<boolean>): Promise<Array<Input>>;
  export function filterParallel<Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<boolean>): Promise<Array<Input>>;

  export function find<Input = any>(data: Array<Input>, handler: (el: Input, index: number) => Promise<boolean>): Promise<Input | undefined>;
  export function findParallel<Input = any>(data: Array<Input>, params: { pool: number }, handler: (el: Input, index: number) => Promise<boolean>): Promise<Input | undefined>;

  export function while_(check: () => boolean, handler: () => Promise<void> | void, params?: { limit: number }): Promise<void>;
  export function while_(handler: () => Promise<boolean> | boolean, params?: { limit: number }): Promise<void>;

  export function retry<T extends (...args: any) => Promise<any>, E extends { new(...arg: any): any }>(fn: T, settings?: { attempt?: number, attemp?: number, delay?: { ms: number }, ifError?: E }): (...argv: Parameters<T>) => Promise<Unwrap<ReturnType<T>>>;

  export function all<T>(list: T): Promise<UnwrapListOrObject<T>>;
  export function all<T extends Object>(list: T): Promise<UnwrapListOrObject<T>>;

  export function timeout(ms: number): Promise<void>;
  export function setImmediate(): Promise<void>;

  const promise_mtd: {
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
  export default promise_mtd;
}
