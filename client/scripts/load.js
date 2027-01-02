import net from 'node:net';

// Node gives up on a slow connection after a quarter of a second. That is too short for the internet of a hostel.
net.setDefaultAutoSelectFamilyAttemptTimeout(10_000);

const mustBeThere = (response) => {
  if (!response.ok) throw new Error(`it answered ${response.status}`);
  return response;
};

/** Opens an address and gives what `read` takes from the answer. Three tries, because the internet of a hostel drops. */
async function open(address, read, options) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await read(await fetch(address, { ...options, signal: AbortSignal.timeout(120_000) }));
    } catch (error) {
      if (attempt === 3) throw new Error(`${new URL(address).host} did not open, ${error.cause?.code ?? error.message}`);
    }
  }
}

export const load = (address) => open(address, (response) => mustBeThere(response).text());

/** Whether a file is there, without loading it. */
export const isThere = (address) => open(address, (response) => response.status !== 404 && mustBeThere(response).ok, { method: 'HEAD' });

/** How big a file is, without loading it. 0 when it is not there. */
export const sizeOf = (address) =>
  open(address, async (response) => {
    await response.body?.cancel();
    if (response.status === 404) return 0;
    const size = Number(mustBeThere(response).headers.get('content-length'));
    if (!size) throw new Error('it did not say how big a file is');
    return size;
  });

/** Does `ask(one)` for every one of a long list, a few at the same time, and gives the answers in the order of the list. */
export async function forEvery(list, ask) {
  const answers = [];
  const waiting = [...list.keys()];
  async function worker() {
    for (let i = waiting.shift(); i !== undefined; i = waiting.shift()) answers[i] = await ask(list[i]);
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  return answers;
}

/** Like `load`, for a website that remembers in a cookie what was opened before. */
export function visitor() {
  let cookie = '';
  return (address) =>
    open(
      address,
      (response) => {
        const cookies = mustBeThere(response).headers.getSetCookie();
        if (cookies.length) cookie = cookies.map((one) => one.split(';')[0]).join('; ');
        return response.text();
      },
      { headers: cookie ? { cookie } : {} },
    );
}
