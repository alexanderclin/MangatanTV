import popupStyle from '@reader/styles/popup.scss';
import wordStyle from '@reader/styles/word.scss';
import toastStyle from '@reader/styles/toast.scss';

// The upstream browser modules see these bindings inside the bundle only.
// Neither the browser's globals nor the EPUB's JavaScript environment are
// given an extension API or the user's Jiten key.
const styles = {
  'css/popup.css': popupStyle,
  'css/word.css': wordStyle,
  'css/toast.css': toastStyle,
};
const storage: Record<string, unknown> = {};
type Message = { type?: string; wordId?: number; readingIndex?: number; voice?: string };
type Reply = (value?: any) => void;
type Listener = (message: Message, sender: object, reply: Reply) => unknown;
const listeners = new Set<Listener>();
const sender = { tab: { id: 1 }, frameId: 0, url: location.href };

export function configure(markIPlusOne: boolean): void {
  Object.assign(storage, {
    'profile:default:jitenApiKey': 'configured-in-mangatan',
    'profile:default:touchscreenSupport': 'true',
    'profile:default:renderCloseButton': 'true',
    'profile:default:hidePopupAutomatically': 'false',
    'profile:default:markIPlus1': String(markIPlusOne),
  });
}

function dispatch(message: Message, callback?: Reply): void {
  let pending = false;
  let replied = false;
  const reply: Reply = (value) => {
    if (replied) return;
    replied = true;
    callback?.(value);
  };
  for (const listener of listeners) {
    pending = listener(message, sender, reply) === true || pending;
  }
  if (!pending) reply();
}

async function nativeRequest(path: string, method: string, body: string | null) {
  const response = await (window as any).flutter_inappwebview.callHandler(
    'jitenReaderRequest', { path, method, body },
  );
  if (!response || !Number.isInteger(response.status)) {
    throw new Error('Jiten Reader connection unavailable');
  }
  return response;
}

export async function jitenFetch(url: URL | string, options: RequestInit = {}): Promise<Response> {
  const request = new URL(url);
  if (request.origin !== 'https://api.jiten.moe' || !request.pathname.startsWith('/api/')) {
    throw new Error('Unexpected Jiten endpoint');
  }
  if (options.signal?.aborted) throw options.signal.reason;
  const response = await nativeRequest(
    request.pathname,
    options.method ?? 'GET',
    typeof options.body === 'string' ? options.body : null,
  );
  if (options.signal?.aborted) throw options.signal.reason;
  return new Response(response.body, { status: response.status, headers: response.headers });
}

let audio: HTMLAudioElement | undefined;
let audioGeneration = 0;

function stopAudio(): void {
  audioGeneration++;
  audio?.pause();
  audio = undefined;
}

async function playAudio(message: Message): Promise<{ ok: boolean }> {
  stopAudio();
  const generation = audioGeneration;
  const voice = message.voice === 'male' ? 'male' : 'female';
  const response = await nativeRequest(
    `/api/tts/word/${message.wordId}/${message.readingIndex}?voice=${voice}`,
    'GET',
    null,
  );
  if (response.status !== 200 || generation !== audioGeneration) return { ok: false };
  audio = new Audio(`data:${response.contentType};base64,${response.body}`);
  await audio.play();
  return { ok: true };
}

export const chrome = {
  runtime: {
    onMessage: {
      addListener: (listener: Listener) => listeners.add(listener),
      removeListener: (listener: Listener) => listeners.delete(listener),
    },
    getURL(path: keyof typeof styles): string {
      return styles[path] ? 'data:text/css;charset=utf-8,' + encodeURIComponent(styles[path]) : '';
    },
    sendMessage(message: Message, reply?: Reply): void {
      if (message.type === 'playTts') {
        void playAudio(message).then(reply, () => reply?.({ ok: false }));
      } else if (message.type === 'stopTts') {
        stopAudio();
        reply?.();
      } else {
        dispatch(message, reply);
      }
    },
  },
  tabs: {
    // The worker and foreground run in one document; broadcasts have already
    // reached their listeners through runtime.sendMessage.
    query: (_query: object, reply: Reply) => reply([]),
    sendMessage: (_tab: number, message: Message, _options: object, reply: Reply) => dispatch(message, reply),
  },
  storage: {
    local: {
      get: async (key: string) => ({ [key]: storage[key] }),
      set: async (values: object) => { Object.assign(storage, values); },
      onChanged: { addListener: () => {} },
    },
  },
};

export const cloneReaderData = globalThis.structuredClone ??
  ((data: unknown) => JSON.parse(JSON.stringify(data)));

export const readerCrypto = {
  randomUUID: () => {
    const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
  },
};
