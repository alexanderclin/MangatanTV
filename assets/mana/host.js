(() => {
  function call(channel, args) {
    return Promise.resolve(sendMessage(channel, JSON.stringify(args)))
      .then(message => {
        const reply = JSON.parse(message);
        if (reply.error != null) throw new Error(reply.error);
        return reply.value;
      });
  }

  Object.assign(globalThis, ManaHTTP);
  ManaHTTP.installAbortController();
  globalThis.__manaHTTPBridge = {
    now: () => Date.now(),
    crypto: [CryptoAlgorithm.AesCbc, CryptoAlgorithm.AesGcm,
      CryptoAlgorithm.EvpBytesToKey, CryptoAlgorithm.Pbkdf2],
    send: request => call('mana.http', request),
  };

  const timers = new Map();
  let nextTimer = 0;
  globalThis.setTimeout = (callback, delay, ...args) => {
    const id = ++nextTimer;
    timers.set(id, () => callback(...args));
    sendMessage('mana.timer', JSON.stringify([id, Number(delay) || 0]));
    return id;
  };
  globalThis.clearTimeout = id => {
    if (timers.delete(id)) sendMessage('mana.timer', JSON.stringify([id]));
  };
  globalThis.mangatanManaTimer = id => {
    const callback = timers.get(id);
    timers.delete(id);
    callback?.();
  };

  function store(namespace) {
    const bridge = (method, key, ...values) => call(
      'mana.store', [namespace, method, String(key), ...values],
    );
    const get = key => bridge('get', key);
    const read = async (key, valid) => {
      const value = await get(key);
      if (value == null || valid(value)) return value;
      throw new TypeError('Unexpected value in Mana storage.');
    };
    return {
      get,
      set: (key, value) => bridge('set', key, value),
      remove: key => bridge('remove', key),
      string: key => read(key, value => typeof value === 'string'),
      boolean: key => read(key, value => typeof value === 'boolean'),
      number: key => read(key, value => typeof value === 'number'),
      stringArray: key => read(key, value => Array.isArray(value) &&
        value.every(item => typeof item === 'string')),
    };
  }

  globalThis.ObjectStore = store('objects');
  globalThis.SecureStore = store('secure');
  // The Dart host owns the native resources for each source invocation.
  globalThis.mangatanStartMana = () => {
    if (typeof Target !== 'function') throw new Error('Mana package has no Target class.');
    const target = new Target();
    if (typeof target.getContent !== 'function') {
      throw new Error('This Mana package is not a reading source.');
    }
    Promise.resolve(target.onEnvironmentLoaded?.()).catch(() => {});

    const chapterList = async (contentId, context) =>
      (await target.getContent(contentId, context))?.chapters ??
      await target.getChapters?.(contentId, context) ?? [];
    const getChapterData = async (contentId, chapterId, context) => {
      const data = await target.getChapterData?.(contentId, chapterId, context) ??
        (await chapterList(contentId, context)).find(item => item.chapterId === chapterId)?.data;
      const document = data?.document;
      if (document && typeof document.base64 === 'function') {
        return {
          ...data,
          document: {
            data: await document.base64(),
            type: document.headers?.get('content-type'),
            url: document.url,
          },
        };
      }
      return data;
    };
    const image = async (url, origin) => {
      const request = { url, origin };
      const method = origin === RequestOrigin.Cover ? 'getCoverTransport' : 'getPageTransport';
      const transport = await target[method]?.(request);
      const client = transport ?? new HttpClient();
      const response = await client[Symbol.for('mana.http.image.v1')](request);
      try {
        response.requireOk();
        return await response.base64();
      } finally {
        response.releaseNative();
      }
    };
    const withoutData = ({ data, ...chapter }) => chapter;
    const methods = {
      getContent: async (...args) => {
        const result = await target.getContent(...args);
        return Array.isArray(result?.chapters)
          ? { ...result, chapters: result.chapters.map(withoutData) }
          : result;
      },
      getChapters: async (...args) => (await target.getChapters?.(...args))?.map(withoutData),
      getChapterData,
      image,
    };
    globalThis.mangatanManaInvoke = async (name, args) => {
      if (name === 'hasMethod') return JSON.stringify(typeof target[args[0]] === 'function');
      const result = name in methods
        ? await methods[name](...args)
        : await target[name]?.(...args);
      return JSON.stringify(result ?? null);
    };
    return JSON.stringify({
      id: target.info?.id,
      hasCoverTransport: typeof target.getCoverTransport === 'function',
      hasPageTransport: typeof target.getPageTransport === 'function',
      hasSearchForm: typeof target.getSearchForm === 'function',
      hasSortOptions: typeof target.getSortOptions === 'function',
    });
  };
})();
