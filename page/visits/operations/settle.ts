import { toPromise } from "@auaust/toolkit/async";

const patience = 3000;

/**
 * What `read` answers as JSON data, or `null` when it fails or takes too long,
 * which is logged as `name`.
 */
export async function settle<Value>(
  name: string,
  read: () => Value | Promise<Value>,
): Promise<Value | null> {
  let timer = 0;

  const late = new Promise<never>((_, reject) => {
    timer = globalThis.setTimeout(() => {
      reject(new Error(`No answer in ${patience} ms`));
    }, patience);
  });

  try {
    const value = await Promise.race([toPromise(undefined).then(read), late]);

    const text = JSON.stringify(value ?? null);

    return JSON.parse(text);
  } catch (error) {
    console.error(`protomatic: ${name} is missing from a comment`, error);

    return null;
  } finally {
    clearTimeout(timer);
  }
}
