import { MiddlewareChain as IMiddlewareChain, MiddlewareContext, MiddlewareFunction, MiddlewareResult } from './types';

export class MiddlewareChain<T = any, R = any> implements IMiddlewareChain<T, R> {
  private middlewares: MiddlewareFunction<T, R>[] = [];

  use(middleware: MiddlewareFunction<T, R>): MiddlewareChain<T, R> {
    this.middlewares.push(middleware);
    return this;
  }

  async execute(context: MiddlewareContext<T>): Promise<MiddlewareResult<R>> {
    let index = 0;

    const next = async (): Promise<MiddlewareResult<R>> => {
      if (index >= this.middlewares.length) {
        // No more middleware, return success
        return {
          success: true,
          data: context.data as any,
          metadata: context.metadata
        };
      }

      const middleware = this.middlewares[index];
      index++;

      try {
        return await middleware(context, next);
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error occurred',
          metadata: context.metadata
        };
      }
    };

    return next();
  }

  // Static factory method for creating middleware chains
  static create<T = any, R = any>(): MiddlewareChain<T, R> {
    return new MiddlewareChain<T, R>();
  }
}
