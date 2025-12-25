type AsyncHandler<TArgs extends any[], TResult> = (...args: TArgs) => Promise<TResult>;

function wrapHandler<TArgs extends any[], TResult>(handler: AsyncHandler<TArgs, TResult>): AsyncHandler<TArgs, TResult> {
  return async (...args: TArgs) => handler(...args);
}

const Sentry = {
  AWSLambda: {
    wrapHandler: wrapHandler,
  },
  captureException(error: unknown) {
    console.error('[sentry] captured exception', error);
  },
};

export default Sentry;
