import { stepLimit } from "#tests/constants.ts";

/**
 * Fails by `name` once `work` hangs.
 */
export async function takeStep<Result>(
  name: string,
  work: Promise<Result>,
): Promise<Result> {
  const { promise: late, reject } = Promise.withResolvers<never>();

  const timer = setTimeout(() => {
    reject(new Error(`Stopped after ${stepLimit / 1000} s at: ${name}`));
  }, stepLimit);

  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
