/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */,
/* 1 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   chrome: () => (/* binding */ chrome),
/* harmony export */   cloneReaderData: () => (/* binding */ cloneReaderData),
/* harmony export */   configure: () => (/* binding */ configure),
/* harmony export */   jitenFetch: () => (/* binding */ jitenFetch),
/* harmony export */   readerCrypto: () => (/* binding */ readerCrypto)
/* harmony export */ });
/* harmony import */ var _reader_styles_popup_scss__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(2);
/* harmony import */ var _reader_styles_word_scss__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(3);
/* harmony import */ var _reader_styles_toast_scss__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(4);



const styles = {
    'css/popup.css': _reader_styles_popup_scss__WEBPACK_IMPORTED_MODULE_0__,
    'css/word.css': _reader_styles_word_scss__WEBPACK_IMPORTED_MODULE_1__,
    'css/toast.css': _reader_styles_toast_scss__WEBPACK_IMPORTED_MODULE_2__,
};
const storage = {};
const listeners = new Set();
const sender = { tab: { id: 1 }, frameId: 0, url: location.href };
function configure(markIPlusOne) {
    Object.assign(storage, {
        'profile:default:jitenApiKey': 'configured-in-mangatan',
        'profile:default:touchscreenSupport': 'true',
        'profile:default:renderCloseButton': 'true',
        'profile:default:hidePopupAutomatically': 'false',
        'profile:default:markIPlus1': String(markIPlusOne),
    });
}
function dispatch(message, callback) {
    let pending = false;
    let replied = false;
    const reply = (value) => {
        if (replied)
            return;
        replied = true;
        callback?.(value);
    };
    for (const listener of listeners) {
        pending = listener(message, sender, reply) === true || pending;
    }
    if (!pending)
        reply();
}
async function nativeRequest(path, method, body) {
    const response = await window.flutter_inappwebview.callHandler('jitenReaderRequest', { path, method, body });
    if (!response || !Number.isInteger(response.status)) {
        throw new Error('Jiten Reader connection unavailable');
    }
    return response;
}
async function jitenFetch(url, options = {}) {
    const request = new URL(url);
    if (request.origin !== 'https://api.jiten.moe' || !request.pathname.startsWith('/api/')) {
        throw new Error('Unexpected Jiten endpoint');
    }
    if (options.signal?.aborted)
        throw options.signal.reason;
    const response = await nativeRequest(request.pathname, options.method ?? 'GET', typeof options.body === 'string' ? options.body : null);
    if (options.signal?.aborted)
        throw options.signal.reason;
    return new Response(response.body, { status: response.status, headers: response.headers });
}
let audio;
let audioGeneration = 0;
function stopAudio() {
    audioGeneration++;
    audio?.pause();
    audio = undefined;
}
async function playAudio(message) {
    stopAudio();
    const generation = audioGeneration;
    const voice = message.voice === 'male' ? 'male' : 'female';
    const response = await nativeRequest(`/api/tts/word/${message.wordId}/${message.readingIndex}?voice=${voice}`, 'GET', null);
    if (response.status !== 200 || generation !== audioGeneration)
        return { ok: false };
    audio = new Audio(`data:${response.contentType};base64,${response.body}`);
    await audio.play();
    return { ok: true };
}
const chrome = {
    runtime: {
        onMessage: {
            addListener: (listener) => listeners.add(listener),
            removeListener: (listener) => listeners.delete(listener),
        },
        getURL(path) {
            return styles[path] ? 'data:text/css;charset=utf-8,' + encodeURIComponent(styles[path]) : '';
        },
        sendMessage(message, reply) {
            if (message.type === 'playTts') {
                void playAudio(message).then(reply, () => reply?.({ ok: false }));
            }
            else if (message.type === 'stopTts') {
                stopAudio();
                reply?.();
            }
            else {
                dispatch(message, reply);
            }
        },
    },
    tabs: {
        query: (_query, reply) => reply([]),
        sendMessage: (_tab, message, _options, reply) => dispatch(message, reply),
    },
    storage: {
        local: {
            get: async (key) => ({ [key]: storage[key] }),
            set: async (values) => { Object.assign(storage, values); },
            onChanged: { addListener: () => { } },
        },
    },
};
const cloneReaderData = globalThis.structuredClone ??
    ((data) => JSON.parse(JSON.stringify(data)));
const readerCrypto = {
    randomUUID: () => {
        const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
        return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
    },
};


/***/ }),
/* 2 */
/***/ ((module) => {

module.exports = "@charset \"UTF-8\";\n@import url(\"https://fonts.googleapis.com/css2?family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&display=swap\");\n@import url(\"https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@100..900&display=swap\");\n@import url(\"https://fonts.googleapis.com/css2?family=Noto+Sans+Symbols+2&display=swap\");\nblockquote,\nbody,\ndd,\ndl,\ndt,\nfieldset,\nfigure,\nh1,\nh2,\nh3,\nh4,\nh5,\nh6,\nhr,\nhtml,\nlegend,\nli,\nol,\np,\npre,\ntextarea,\nul {\n  margin: 0;\n  padding: 0;\n}\n\nli {\n  margin-bottom: 0.3em;\n}\n\nh1,\nh2,\nh3,\nh4,\nh5,\nh6 {\n  font-size: 100%;\n  font-weight: normal;\n  padding-bottom: 0.5em;\n}\n\nh1,\nh2,\nh3,\nh4 {\n  padding-bottom: 0.6em;\n}\n\nbutton,\ninput,\nselect,\ntextarea {\n  margin: 0;\n}\n\nhtml {\n  box-sizing: border-box;\n  line-height: 1.45;\n}\n\n*,\n*:before,\n*:after {\n  box-sizing: inherit;\n}\n\n::details-content {\n  box-sizing: inherit;\n}\n\nbody,\ninput {\n  font-family: \"Nunito Sans\", \"Noto Sans Symbols 2\", \"Segoe UI\", \"Noto Sans JP\", \"Noto Sans CJK JP\", \"Hiragino Sans GB\", \"Meiryo\", sans-serif;\n}\n\ninput[type=text],\ntextarea {\n  font-family: \"Nunito Sans\", \"Segoe UI\", \"Noto Sans JP\", \"Noto Sans CJK JP\", \"Hiragino Sans GB\", \"Meiryo\", sans-serif;\n}\n\n* {\n  scrollbar-width: 1em;\n  scrollbar-color: #3b7def #111;\n}\n\n*::-webkit-scrollbar {\n  width: 1em;\n}\n\n*::-webkit-scrollbar-track {\n  background: #111;\n}\n\n*::-webkit-scrollbar-thumb {\n  background-color: #3b7def;\n  border: 3px solid #111;\n}\n\nhtml,\nbody {\n  background-color: var(--jiten-bg, #181818);\n  min-height: 100vh;\n}\n\nbody {\n  color: #bbb;\n  max-width: 59em;\n  margin: auto;\n  display: flex;\n  flex-direction: column;\n}\n\n[hidden] {\n  display: none !important;\n}\n\na {\n  color: var(--jiten-accent, #D8B9FA);\n  text-decoration: none;\n  border-bottom: 1px solid transparent;\n  outline: none !important;\n}\na:hover, a:focus {\n  border-bottom: 1px solid #555;\n}\na[disbaled] {\n  cursor: default;\n  opacity: 0.5;\n  pointer-events: none;\n}\n\nh1,\nh2,\nh3 {\n  letter-spacing: -0.1em;\n}\n\nh1 {\n  font-size: 3.6em;\n  line-height: 1.25;\n}\n\nh2 {\n  font-size: 3em;\n  line-height: 1.3;\n}\n\nh3 {\n  font-size: 2.38em;\n  line-height: 1.35;\n}\n\nh4 {\n  font-size: 1.78em;\n  line-height: 1.5;\n  letter-spacing: -0.07em;\n}\n\nh5 {\n  font-size: 1.48em;\n  line-height: 1.6;\n  letter-spacing: -0.05em;\n}\n\nh6 {\n  font-size: 1.18em;\n  line-height: 1.7;\n  letter-spacing: 0;\n}\n\n@media (min-width: 35em) {\n  h1,\n  h2,\n  h3,\n  h4 {\n    padding-bottom: 0.8em;\n  }\n}\n.container {\n  margin: 0 auto;\n  padding: 0 1em;\n  position: relative;\n  width: 100%;\n  flex: 1 0 auto;\n}\n.container .container {\n  padding: 0;\n}\n\ncode {\n  border: 1px solid #444;\n  padding: 4px;\n  border-radius: 4px;\n}\n\n.spacer {\n  flex: 1;\n}\n\n.button,\nbutton,\ninput[type=button],\ninput[type=reset],\ninput[type=submit] {\n  background-color: #214177;\n  border: 1px solid #214177;\n  border-radius: 0.7em;\n  color: #ddd;\n  cursor: pointer;\n  display: inline-block;\n  font-size: 1em;\n  height: 2.8em;\n  line-height: 1.4em;\n  padding: 0 2em;\n  text-align: center;\n  text-decoration: none;\n  white-space: nowrap;\n  box-shadow: 0 1px 1px #000;\n  transition: all ease-in-out 0.2s;\n  transform: translatey(-0.01em);\n  -webkit-appearance: none;\n  appearance: none;\n  font-weight: normal;\n}\n.button:focus,\nbutton:focus,\ninput[type=button]:focus,\ninput[type=reset]:focus,\ninput[type=submit]:focus {\n  border: 1px solid var(--jiten-accent, #D8B9FA);\n  box-shadow: 0 1px 1px #000, 0 2px 8px transparent;\n  outline: 0;\n}\n.button:hover,\nbutton:hover,\ninput[type=button]:hover,\ninput[type=reset]:hover,\ninput[type=submit]:hover {\n  transform: translatey(-0.25em);\n  border: 1px solid var(--jiten-accent, #D8B9FA);\n  box-shadow: 0 1px 1px #000, 0 4px 10px transparent;\n}\n.button:active,\nbutton:active,\ninput[type=button]:active,\ninput[type=reset]:active,\ninput[type=submit]:active {\n  transform: scale(0.98);\n}\n.button[disabled],\nbutton[disabled],\ninput[type=button][disabled],\ninput[type=reset][disabled],\ninput[type=submit][disabled] {\n  cursor: default;\n  opacity: 0.5;\n}\n.button[disabled]:hover, .button[disabled]:focus,\nbutton[disabled]:hover,\nbutton[disabled]:focus,\ninput[type=button][disabled]:hover,\ninput[type=button][disabled]:focus,\ninput[type=reset][disabled]:hover,\ninput[type=reset][disabled]:focus,\ninput[type=submit][disabled]:hover,\ninput[type=submit][disabled]:focus {\n  background-color: #214177;\n  border-color: #214177;\n}\n\ninput::-moz-focus-inner {\n  border: 0;\n}\n\ninput[type=text][disabled],\ninput[type=number][disabled],\nlabel[disabled] {\n  cursor: default;\n  opacity: 0.5;\n}\n\ninput[type=number],\ninput[type=password],\ninput[type=search],\ninput[type=text],\ninput[type=url],\ntextarea,\nselect {\n  height: 3em;\n  width: 100%;\n  font-size: 0.95em;\n  padding: 0.6em 1em;\n  color: #aaa;\n  background-color: #191919;\n  border: 1px solid #3a3a3a;\n  border-radius: 0.6em;\n  box-sizing: inherit;\n  box-shadow: inset 0 1px 3px 0 #111;\n  transition: all cubic-bezier(0.39, 0.575, 0.565, 1) 0.2s;\n}\ninput[type=number]:focus,\ninput[type=password]:focus,\ninput[type=search]:focus,\ninput[type=text]:focus,\ninput[type=url]:focus,\ntextarea:focus,\nselect:focus {\n  border-color: var(--jiten-accent, #D8B9FA);\n  outline: 0;\n  box-shadow: inset 0 1px 2px 0 transparent;\n}\n\ninput[type=number] {\n  -moz-appearance: textfield;\n  appearance: textfield;\n}\ninput[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button {\n  -webkit-appearance: none;\n}\n\ntextarea {\n  min-height: 6.5em;\n  resize: vertical;\n  display: block;\n}\n\ninput[type=radio] {\n  border-radius: 16px;\n}\ninput[type=radio]::before {\n  visibility: hidden;\n  display: block;\n  content: \" \";\n  width: 0.6em;\n  height: 0.6em;\n  background-color: var(--jiten-accent, #D8B9FA);\n  border-radius: 16px;\n}\n\ninput[type=checkbox] {\n  flex-shrink: 0;\n}\ninput[type=checkbox]::before {\n  content: \"✔\";\n  visibility: hidden;\n  margin-top: 0.2em;\n}\n\ninput[type=checkbox],\ninput[type=radio] {\n  display: flex;\n  text-align: center;\n  align-items: center;\n  justify-content: center;\n  transition: all ease-in-out 0.2s;\n  margin: 0.5em 0.5em 0.5em 0;\n  width: 1.5em;\n  height: 1.5em;\n  -webkit-appearance: none;\n  appearance: none;\n  border: 2px solid #444;\n  border-radius: 4px;\n  color: var(--jiten-accent, #D8B9FA);\n  background-color: #111;\n  box-shadow: 0 0 3px #000;\n}\ninput[type=checkbox][disabled], input[type=checkbox][disabled] ~ label,\ninput[type=radio][disabled],\ninput[type=radio][disabled] ~ label {\n  opacity: 0.5;\n}\ninput[type=checkbox] ~ *,\ninput[type=radio] ~ * {\n  border-bottom: 1px solid transparent;\n}\ninput[type=checkbox]:focus,\ninput[type=radio]:focus {\n  outline: 0;\n  border: 2px solid var(--jiten-accent, #D8B9FA);\n  box-shadow: 0 0 4px var(--jiten-accent, #D8B9FA);\n}\ninput[type=checkbox]:focus ~ *,\ninput[type=radio]:focus ~ * {\n  border-bottom: 1px solid #aaa;\n}\ninput[type=checkbox]:checked::before,\ninput[type=radio]:checked::before {\n  visibility: visible;\n}\n\nform > .checkbox:first-child {\n  margin-top: 0.5em;\n}\n\n.checkbox {\n  display: flex;\n  flex-direction: row;\n  align-items: baseline;\n}\n.checkbox input {\n  flex-shrink: 0;\n}\n.checkbox + input[type=submit] {\n  margin-top: 1em;\n}\n\nlabel,\nlegend {\n  -webkit-touch-callout: none;\n  -webkit-user-select: none;\n  -khtml-user-select: none;\n  -moz-user-select: none;\n  -ms-user-select: none;\n  user-select: none;\n}\n\nfieldset,\ninput,\nselect,\ntextarea,\n.style-textarea-handle {\n  margin-bottom: 1.5em;\n}\n\n.form-box-parent {\n  display: flex;\n  flex-direction: row;\n  flex-wrap: nowrap;\n  gap: 1em;\n}\n.form-box-parent .form-box {\n  flex: 1;\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n}\n.form-box-parent .form-box > div {\n  display: flex;\n  flex-direction: column;\n  padding-top: 0.5em;\n  padding-bottom: 1em;\n  padding-bottom: 0;\n  gap: 0.5em;\n}\n.form-box-parent .form-box > div > label {\n  padding-top: 1em;\n}\n.form-box-parent .form-box > div > input {\n  margin-bottom: 0;\n}\n.form-box-parent .form-box .inline-group {\n  display: flex;\n  gap: 0.5em;\n}\n.form-box-parent .form-box .inline-group input {\n  margin-bottom: 0;\n}\n.form-box-parent .form-box .inline-group input.button.small {\n  height: 3em;\n  padding-left: 16px;\n  padding-right: 16px;\n}\n\ndetails {\n  border: 1px solid #444;\n  border-radius: 4px;\n  padding: 1em;\n  margin-bottom: 1em;\n}\ndetails > summary {\n  user-select: none;\n  cursor: pointer;\n  opacity: 50%;\n}\ndetails > div {\n  padding-top: 1em;\n}\ndetails select {\n  margin: 0 0 0.5em 0;\n  padding: 0 1em;\n}\ndetails .select {\n  display: flex;\n}\ndetails .controls-list {\n  display: flex;\n  gap: 1em;\n}\ndetails .controls-list input {\n  margin-bottom: 0;\n}\n\ninput.outline, a.outline, label.outline {\n  background-color: #171717;\n  border: 1px solid var(--jiten-accent, #D8B9FA);\n  border-radius: 0.7em;\n  color: var(--jiten-accent, #D8B9FA);\n  cursor: pointer;\n  box-shadow: none;\n  transform: none;\n}\ninput.outline:hover, a.outline:hover, label.outline:hover {\n  transform: none;\n  box-shadow: inset 0 0 3px var(--jiten-accent, #D8B9FA);\n}\ninput.outline:focus, a.outline:focus, label.outline:focus {\n  box-shadow: none;\n  text-decoration: underline;\n  text-decoration-color: var(--jiten-accent, #D8B9FA);\n  text-underline-offset: 0.4em;\n}\ninput.outline[disabled]:hover, a.outline[disabled]:hover, label.outline[disabled]:hover {\n  background-color: #171717;\n  border: 1px solid var(--jiten-accent, #D8B9FA);\n  box-shadow: none;\n}\n\na.outline, label.outline {\n  border: 1px solid #214177;\n  padding: 0.6em 2.25em;\n  text-align: center;\n  transition: border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out;\n}\na.outline:focus, label.outline:focus {\n  border: 1px solid var(--jiten-accent, #D8B9FA);\n  box-shadow: 0 1px 1px #000, 0 2px 8px transparent;\n}\n\nlabel.outline {\n  cursor: pointer;\n  display: inline-block;\n  margin-bottom: 1.5em;\n}\nlabel.outline[disabled] {\n  cursor: default;\n  opacity: 0.5;\n  pointer-events: none;\n}\n\n.outline.v1 {\n  color: #ff3b3b;\n  border-color: #ff3b3b;\n}\n.outline.v1:hover {\n  border: 1px solid #ff3b3b;\n  box-shadow: inset 0 0 3px #ff3b3b;\n}\n.outline.v1[disabled]:hover {\n  box-shadow: none;\n}\n.outline.v1:focus {\n  text-decoration-color: #ff3b3b;\n}\n.outline.v2 {\n  color: #a0a0a0;\n  border-color: #a0a0a0;\n}\n.outline.v2:hover {\n  border: 1px solid #a0a0a0;\n  box-shadow: inset 0 0 3px #a0a0a0;\n}\n.outline.v2[disabled]:hover {\n  box-shadow: none;\n}\n.outline.v2:focus {\n  text-decoration-color: #a0a0a0;\n}\n.outline.v3 {\n  color: #df6d2b;\n  border-color: #df6d2b;\n}\n.outline.v3:hover {\n  border: 1px solid #df6d2b;\n  box-shadow: inset 0 0 3px #df6d2b;\n}\n.outline.v3[disabled]:hover {\n  box-shadow: none;\n}\n.outline.v3:focus {\n  text-decoration-color: #df6d2b;\n}\n.outline.v4 {\n  color: #4fa825;\n  border-color: #4fa825;\n}\n.outline.v4:hover {\n  border: 1px solid #4fa825;\n  box-shadow: inset 0 0 3px #4fa825;\n}\n.outline.v4[disabled]:hover {\n  box-shadow: none;\n}\n.outline.v4:focus {\n  text-decoration-color: #4fa825;\n}\n\n.popup {\n  width: var(--popup-width, 350px);\n  max-height: var(--popup-height, 250px);\n  display: flex;\n  flex-direction: column;\n  gap: 0.5em;\n  margin: 0;\n  padding: 0.5em;\n  border-radius: 0.5em;\n  position: relative;\n  color: #bbb;\n  background-color: var(--jiten-bg, #181818);\n  box-shadow: 5px 5px 15px 0px rgba(0, 0, 0, 0.5);\n}\n.popup section.controls {\n  display: flex;\n  flex-direction: row;\n  flex-wrap: wrap;\n  gap: 0.4em;\n}\n.popup section.controls a {\n  font-size: 0.7em;\n  line-height: 1;\n  padding: 0.35em 0.6em;\n  border-radius: 4px;\n  font-weight: 500;\n  transition: background-color 0.15s ease, border-color 0.15s ease;\n}\n.popup section.controls a:hover {\n  filter: none;\n}\n.popup section.controls a:active {\n  filter: none;\n  transform: scale(0.97);\n}\n.popup section.controls a.disabled {\n  opacity: 0.45;\n  cursor: default;\n  pointer-events: none;\n}\n.popup section.controls#mining .mining, .popup section.controls#rotation .mining {\n  color: var(--jiten-accent, #D8B9FA);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 35%, #171717);\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#mining .mining:hover, .popup section.controls#rotation .mining:hover {\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 22%, #171717);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 55%, #171717);\n}\n.popup section.controls#mining .never-forget, .popup section.controls#rotation .never-forget {\n  color: #70c000;\n  border-color: color-mix(in srgb, #70c000 35%, #171717);\n  background-color: color-mix(in srgb, #70c000 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#mining .never-forget:hover, .popup section.controls#rotation .never-forget:hover {\n  background-color: color-mix(in srgb, #70c000 22%, #171717);\n  border-color: color-mix(in srgb, #70c000 55%, #171717);\n}\n.popup section.controls#mining .blacklist, .popup section.controls#rotation .blacklist {\n  color: #777;\n  border-color: color-mix(in srgb, #777 35%, #171717);\n  background-color: color-mix(in srgb, #777 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#mining .blacklist:hover, .popup section.controls#rotation .blacklist:hover {\n  background-color: color-mix(in srgb, #777 22%, #171717);\n  border-color: color-mix(in srgb, #777 55%, #171717);\n}\n.popup section.controls#mining .suspend, .popup section.controls#rotation .suspend {\n  color: #aaa;\n  border-color: color-mix(in srgb, #aaa 35%, #171717);\n  background-color: color-mix(in srgb, #aaa 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#mining .suspend:hover, .popup section.controls#rotation .suspend:hover {\n  background-color: color-mix(in srgb, #aaa 22%, #171717);\n  border-color: color-mix(in srgb, #aaa 55%, #171717);\n}\n.popup section.controls#mining .forget, .popup section.controls#rotation .forget {\n  color: #ff3b3b;\n  border-color: color-mix(in srgb, #ff3b3b 35%, #171717);\n  background-color: color-mix(in srgb, #ff3b3b 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#mining .forget:hover, .popup section.controls#rotation .forget:hover {\n  background-color: color-mix(in srgb, #ff3b3b 22%, #171717);\n  border-color: color-mix(in srgb, #ff3b3b 55%, #171717);\n}\n.popup section.controls#grading .again {\n  color: #ff3b3b;\n  border-color: color-mix(in srgb, #ff3b3b 35%, #171717);\n  background-color: color-mix(in srgb, #ff3b3b 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#grading .again:hover {\n  background-color: color-mix(in srgb, #ff3b3b 22%, #171717);\n  border-color: color-mix(in srgb, #ff3b3b 55%, #171717);\n}\n.popup section.controls#grading .something {\n  color: #ff3b3b;\n  border-color: color-mix(in srgb, #ff3b3b 35%, #171717);\n  background-color: color-mix(in srgb, #ff3b3b 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#grading .something:hover {\n  background-color: color-mix(in srgb, #ff3b3b 22%, #171717);\n  border-color: color-mix(in srgb, #ff3b3b 55%, #171717);\n}\n.popup section.controls#grading .hard {\n  color: #df6d2b;\n  border-color: color-mix(in srgb, #df6d2b 35%, #171717);\n  background-color: color-mix(in srgb, #df6d2b 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#grading .hard:hover {\n  background-color: color-mix(in srgb, #df6d2b 22%, #171717);\n  border-color: color-mix(in srgb, #df6d2b 55%, #171717);\n}\n.popup section.controls#grading .good {\n  color: var(--jiten-accent, #D8B9FA);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 35%, #171717);\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#grading .good:hover {\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 22%, #171717);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 55%, #171717);\n}\n.popup section.controls#grading .easy {\n  color: #4fa825;\n  border-color: color-mix(in srgb, #4fa825 35%, #171717);\n  background-color: color-mix(in srgb, #4fa825 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#grading .easy:hover {\n  background-color: color-mix(in srgb, #4fa825 22%, #171717);\n  border-color: color-mix(in srgb, #4fa825 55%, #171717);\n}\n.popup section.controls#grading .fail {\n  color: #ff3b3b;\n  border-color: color-mix(in srgb, #ff3b3b 35%, #171717);\n  background-color: color-mix(in srgb, #ff3b3b 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#grading .fail:hover {\n  background-color: color-mix(in srgb, #ff3b3b 22%, #171717);\n  border-color: color-mix(in srgb, #ff3b3b 55%, #171717);\n}\n.popup section.controls#grading .pass {\n  color: #4fa825;\n  border-color: color-mix(in srgb, #4fa825 35%, #171717);\n  background-color: color-mix(in srgb, #4fa825 12%, #171717);\n  box-shadow: none;\n}\n.popup section.controls#grading .pass:hover {\n  background-color: color-mix(in srgb, #4fa825 22%, #171717);\n  border-color: color-mix(in srgb, #4fa825 55%, #171717);\n}\n.popup section.controls#close {\n  position: absolute;\n  top: 0.5em;\n  right: 0.5em;\n}\n.popup section.controls#close.bottom-left {\n  top: auto;\n  right: auto;\n  bottom: 0.5em;\n  left: 0.5em;\n}\n.popup section.controls#close a {\n  background-color: rgba(255, 255, 255, 0.1);\n  border: 0 solid currentColor;\n  border-radius: 4px;\n  color: #bbb;\n  opacity: 0.8;\n  transition: all 0.2s ease;\n  text-decoration: none;\n  user-select: none;\n  width: 32px;\n  height: 32px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0;\n}\n.popup section.controls#close a::before {\n  content: \"❌\";\n  font-size: 22px;\n}\n.popup section.controls#close a:hover {\n  opacity: 1;\n  background-color: rgba(255, 0, 0, 0.1);\n  border-color: rgba(255, 0, 0, 0.8);\n  color: rgba(255, 0, 0, 0.8);\n}\n.popup section.controls#close a:active {\n  background-color: rgba(255, 0, 0, 0.2);\n}\n.popup section#context {\n  display: flex;\n  flex-direction: column;\n  gap: 0.5em;\n}\n.popup section#context .subsection {\n  display: flex;\n  flex-direction: row;\n  justify-content: space-between;\n}\n.popup section#context .subsection #headword {\n  display: flex;\n  align-items: center;\n  gap: 0.3em;\n  min-width: 0;\n}\n.popup section#context .subsection #headword #link {\n  font-size: 150%;\n  color: var(--jiten-accent, #D8B9FA);\n  border-bottom: 1px dashed #555;\n}\n.popup section#context .subsection #headword #link:hover {\n  border-bottom-style: solid;\n}\n.popup section#context .subsection #headword #tts-btn {\n  cursor: pointer;\n  opacity: 0.5;\n  transition: opacity 0.15s ease;\n  user-select: none;\n  flex-shrink: 0;\n  display: flex;\n  align-items: center;\n}\n.popup section#context .subsection #headword #tts-btn svg {\n  width: 16px;\n  height: 16px;\n  fill: currentColor;\n}\n.popup section#context .subsection #headword #tts-btn:hover {\n  opacity: 1;\n}\n.popup section#context .subsection #headword #tts-btn.playing {\n  opacity: 1;\n}\n.popup section#context .subsection #state {\n  display: flex;\n  flex-direction: row;\n  gap: 0.5em;\n  align-items: flex-end;\n}\n.popup section#context .subsection #state span {\n  font-size: 0.7em;\n  line-height: 0.7em;\n  text-decoration: underline;\n  padding: 0.5em;\n}\n.popup section#context .subsection #state span.new {\n  color: var(--jiten-accent, #D8B9FA);\n}\n.popup section#context .subsection #state span.not-in-deck {\n  color: var(--jiten-accent, #D8B9FA);\n}\n.popup section#context .subsection #state span.blacklisted {\n  color: #777;\n}\n.popup section#context .subsection #state span.locked {\n  color: #777;\n}\n.popup section#context .subsection #state span.suspended {\n  color: #aaa;\n}\n.popup section#context .subsection #state span.redundant {\n  color: #4b9fff;\n}\n.popup section#context .subsection #state span.known {\n  color: #70c000;\n}\n.popup section#context .subsection #state span.never-forget {\n  color: #70c000;\n}\n.popup section#context .subsection #state span.due {\n  color: orangered;\n}\n.popup section#context .subsection #state span.failed {\n  color: red;\n}\n.popup section#context .subsection #state span.learning {\n  color: #5ea780;\n}\n.popup section#context .subsection#meta {\n  font-size: 12px;\n  white-space: nowrap;\n}\n.popup section#context .subsection#meta #pitch-accent {\n  display: flex;\n  flex-direction: row;\n  align-items: center;\n  gap: 0.25em;\n  overflow-x: auto;\n  min-width: 0;\n}\n.popup section#details {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow: auto;\n  margin-top: 0.5em;\n}\n.popup section#details #conjugations {\n  font-size: 0.9em;\n  margin-bottom: 0.75em;\n  padding: 0.4em;\n  background-color: rgba(128, 128, 128, 0.1);\n  border-radius: 0.3em;\n}\n.popup section#details #conjugations .label {\n  font-weight: 600;\n  color: #bbb;\n}\n.popup section#details .pos {\n  display: flex;\n  flex-direction: row;\n  gap: 0.5em;\n}\n.popup section#details .pos span {\n  font-size: 0.7em;\n  line-height: 0.7em;\n  text-decoration: underline;\n  padding: 0.5em 0;\n}\n.popup section#details ol {\n  margin: 0;\n  padding: 0 0 0 1.5em;\n}\n\n.resize-handle {\n  position: absolute;\n  bottom: 0;\n  right: 0;\n  width: 18px;\n  height: 18px;\n  cursor: nwse-resize;\n  z-index: 10;\n  opacity: 0;\n  transition: opacity 0.15s ease;\n  overflow: hidden;\n}\n.resize-handle::before {\n  content: \"\";\n  position: absolute;\n  bottom: 0;\n  right: 0;\n  width: 0;\n  height: 0;\n  border-style: solid;\n  border-width: 0 0 14px 14px;\n  border-color: transparent transparent rgba(255, 255, 255, 0.35) transparent;\n}\n.popup:hover .resize-handle {\n  opacity: 1;\n}\n\n#confirm-overlay {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 100vw;\n  height: 100vh;\n  background-color: rgba(0, 0, 0, 0.5);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 2147483647;\n}\n#confirm-overlay #confirm-dialog {\n  background-color: var(--jiten-bg, #181818);\n  border-radius: 0.5em;\n  padding: 1em;\n  max-width: 300px;\n  box-shadow: 5px 5px 15px 0px rgba(0, 0, 0, 0.5);\n}\n#confirm-overlay #confirm-dialog #confirm-message {\n  color: #bbb;\n  margin: 0 0 1em 0;\n  font-size: 0.9em;\n  line-height: 1.4;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons {\n  display: flex;\n  gap: 0.5em;\n  justify-content: flex-end;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline {\n  font-size: 0.8em;\n  padding: 0.4em 1em;\n  border-radius: 4px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background-color 0.15s ease, border-color 0.15s ease;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.mining {\n  color: var(--jiten-accent, #D8B9FA);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 35%, #171717);\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 12%, #171717);\n  box-shadow: none;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.mining:hover {\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 22%, #171717);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 55%, #171717);\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.never-forget {\n  color: #70c000;\n  border-color: color-mix(in srgb, #70c000 35%, #171717);\n  background-color: color-mix(in srgb, #70c000 12%, #171717);\n  box-shadow: none;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.never-forget:hover {\n  background-color: color-mix(in srgb, #70c000 22%, #171717);\n  border-color: color-mix(in srgb, #70c000 55%, #171717);\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.blacklist {\n  color: #777;\n  border-color: color-mix(in srgb, #777 35%, #171717);\n  background-color: color-mix(in srgb, #777 12%, #171717);\n  box-shadow: none;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.blacklist:hover {\n  background-color: color-mix(in srgb, #777 22%, #171717);\n  border-color: color-mix(in srgb, #777 55%, #171717);\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.suspend {\n  color: #aaa;\n  border-color: color-mix(in srgb, #aaa 35%, #171717);\n  background-color: color-mix(in srgb, #aaa 12%, #171717);\n  box-shadow: none;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.suspend:hover {\n  background-color: color-mix(in srgb, #aaa 22%, #171717);\n  border-color: color-mix(in srgb, #aaa 55%, #171717);\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.forget {\n  color: #ff3b3b;\n  border-color: color-mix(in srgb, #ff3b3b 35%, #171717);\n  background-color: color-mix(in srgb, #ff3b3b 12%, #171717);\n  box-shadow: none;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline.forget:hover {\n  background-color: color-mix(in srgb, #ff3b3b 22%, #171717);\n  border-color: color-mix(in srgb, #ff3b3b 55%, #171717);\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline:hover {\n  filter: none;\n}\n#confirm-overlay #confirm-dialog #confirm-buttons a.outline:active {\n  filter: none;\n  transform: scale(0.97);\n}\n\n#deck-picker-overlay {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 100vw;\n  height: 100vh;\n  background-color: rgba(0, 0, 0, 0.5);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 2147483647;\n}\n#deck-picker-overlay #deck-picker-dialog {\n  background-color: var(--jiten-bg, #181818);\n  border-radius: 0.5em;\n  padding: 1em;\n  min-width: 200px;\n  max-width: 300px;\n  box-shadow: 5px 5px 15px 0px rgba(0, 0, 0, 0.5);\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-title {\n  color: #bbb;\n  margin: 0 0 0.75em 0;\n  font-size: 0.9em;\n  font-weight: 500;\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-list {\n  display: flex;\n  flex-direction: column;\n  gap: 0.4em;\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-list a.outline {\n  font-size: 0.8em;\n  padding: 0.5em 0.8em;\n  border-radius: 4px;\n  font-weight: 500;\n  cursor: pointer;\n  text-align: left;\n  transition: background-color 0.15s ease, border-color 0.15s ease;\n  color: var(--jiten-accent, #D8B9FA);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 35%, #171717);\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 12%, #171717);\n  box-shadow: none;\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-list a.outline:hover {\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 22%, #171717);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 55%, #171717);\n  filter: none;\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-list a.outline:active {\n  filter: none;\n  transform: scale(0.97);\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-list a.outline.already-in {\n  opacity: 0.6;\n  cursor: default;\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-list a.outline.already-in:hover {\n  background-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 12%, #171717);\n  border-color: color-mix(in srgb, var(--jiten-accent, #D8B9FA) 35%, #171717);\n}\n#deck-picker-overlay #deck-picker-dialog #deck-picker-list a.outline.already-in:active {\n  transform: none;\n}\n\n#deck-membership {\n  font-size: 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 0.15em;\n  margin-top: 0.4em;\n  opacity: 0.85;\n}\n#deck-membership .deck-membership-row {\n  display: flex;\n  align-items: center;\n  gap: 0.4em;\n  min-width: 0;\n}\n#deck-membership .deck-membership-label {\n  flex: 0 0 auto;\n  font-weight: 600;\n  white-space: nowrap;\n  opacity: 0.8;\n}\n#deck-membership .deck-membership-names {\n  flex: 1 1 auto;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n#add-to-deck.in-list {\n  color: rgba(80, 200, 120, 0.9);\n  border-color: color-mix(in srgb, rgba(80, 200, 120, 0.9) 45%, #171717);\n  background-color: color-mix(in srgb, rgba(80, 200, 120, 0.9) 14%, #171717);\n}\n\n.deck-dot {\n  width: 0.5em;\n  height: 0.5em;\n  border-radius: 50%;\n  flex: 0 0 auto;\n}\n.deck-dot.in-word-list {\n  background-color: rgba(80, 200, 120, 0.9);\n}\n.deck-dot.in-media-deck {\n  background-color: rgba(90, 160, 255, 0.9);\n}\n.deck-dot.in-frequency-deck {\n  background-color: rgba(190, 130, 255, 0.9);\n}";

/***/ }),
/* 3 */
/***/ ((module) => {

module.exports = ".jiten-word {\n  margin-inline: 0.5px;\n}\n\n.ttsu-parser .jiten-word {\n  margin-inline: 0;\n}\n\n.mokuro-parser .jiten-word,\n.mokuro-legacy-parser .jiten-word {\n  margin-inline: 0;\n}\n\n.ttsu-parser .jiten-word > ruby[data-furi] {\n  display: inline-block;\n  position: relative;\n  vertical-align: baseline;\n  text-align: center;\n  line-height: 1;\n}\n\n.ttsu-parser .jiten-word > ruby[data-furi] > rt {\n  position: absolute;\n  inset-block-end: 100%;\n  inset-inline: 0;\n  text-align: center;\n  line-height: 1;\n  white-space: nowrap;\n}\n\n.jiten-word ruby,\n.jiten-word rt {\n  color: inherit !important;\n  font-size: inherit;\n}\n\n.jiten-word rt {\n  user-select: none;\n  pointer-events: none;\n  font-size: 60%;\n}\n\na .jiten-word:not(.unparsed):last-child::after,\na.jiten-word:not(.unparsed)::after {\n  content: \"\";\n  display: inline-block;\n  width: 0.65em;\n  height: 0.65em;\n  margin-left: 2px;\n  vertical-align: baseline;\n  opacity: 0.7;\n  background: currentColor;\n  -webkit-mask-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/%3E%3Cpath d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/%3E%3C/svg%3E\");\n  -webkit-mask-size: contain;\n  -webkit-mask-repeat: no-repeat;\n  mask-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/%3E%3Cpath d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/%3E%3C/svg%3E\");\n  mask-size: contain;\n  mask-repeat: no-repeat;\n}\n\n.jiten-word:not(.unparsed):hover,\n.jiten-word:not(.unparsed).hovered {\n  text-decoration: underline;\n  text-underline-position: under left;\n}\n\n.ttsu-parser .jiten-word[ajb] {\n  text-decoration: none !important;\n  background-image: repeating-linear-gradient(to right, var(--jiten-underline-colour, transparent) 0 var(--jiten-underline-on, 0px), transparent var(--jiten-underline-on, 0px) calc(var(--jiten-underline-on, 0px) + var(--jiten-underline-off, 0px)));\n  background-repeat: no-repeat;\n  background-position: left 100%;\n  background-size: 100% var(--jiten-underline-thickness, 0);\n  padding-block-end: 0.1em;\n}\n\n.ttsu-parser .book-content--writing-vertical-rl .jiten-word[ajb] {\n  background-image: repeating-linear-gradient(to bottom, var(--jiten-underline-colour, transparent) 0 var(--jiten-underline-on, 0px), transparent var(--jiten-underline-on, 0px) calc(var(--jiten-underline-on, 0px) + var(--jiten-underline-off, 0px)));\n  background-position: left top;\n  background-size: var(--jiten-underline-thickness, 0) 100%;\n}\n\n.ttsu-parser .jiten-word:not(.unparsed):hover,\n.ttsu-parser .jiten-word:not(.unparsed).hovered {\n  text-decoration: none;\n  background-image: linear-gradient(currentColor, currentColor);\n  background-position: left 100%;\n  background-repeat: no-repeat;\n  background-size: 100% max(1px, 0.07em);\n  padding-block-end: 0.1em;\n}\n\n.ttsu-parser .book-content--writing-vertical-rl .jiten-word:not(.unparsed):hover,\n.ttsu-parser .book-content--writing-vertical-rl .jiten-word:not(.unparsed).hovered {\n  background-position: left top;\n  background-size: max(1px, 0.07em) 100%;\n}\n\n.jiten-word.in-word-list {\n  border-bottom: 2px dotted rgba(80, 200, 120, 0.9);\n}\n\n.jiten-word.in-media-deck {\n  border-bottom: 2px dotted rgba(90, 160, 255, 0.9);\n}\n\n.jiten-word.in-frequency-deck {\n  border-bottom: 2px dotted rgba(190, 130, 255, 0.9);\n}\n\n@keyframes jiten-flash-good {\n  0% {\n    background-color: rgba(76, 175, 80, 0);\n  }\n  20% {\n    background-color: rgba(76, 175, 80, 0.6);\n  }\n  100% {\n    background-color: rgba(76, 175, 80, 0);\n  }\n}\n@keyframes jiten-flash-fail {\n  0% {\n    background-color: rgba(244, 67, 54, 0);\n  }\n  20% {\n    background-color: rgba(244, 67, 54, 0.6);\n  }\n  100% {\n    background-color: rgba(244, 67, 54, 0);\n  }\n}\n.jiten-word.jiten-flash-good {\n  border-radius: 3px;\n  animation: jiten-flash-good 0.6s ease-out;\n}\n\n.jiten-word.jiten-flash-fail {\n  border-radius: 3px;\n  animation: jiten-flash-fail 0.6s ease-out;\n}\n\n@keyframes jiten-fade-in-pending {\n  from {\n    background-color: rgba(255, 193, 7, 0);\n  }\n  to {\n    background-color: rgba(255, 193, 7, 0.45);\n  }\n}\n.jiten-word.jiten-review-pending {\n  border-radius: 3px;\n  background-color: rgba(255, 193, 7, 0.45);\n  animation: jiten-fade-in-pending 0.25s ease-out;\n}";

/***/ }),
/* 4 */
/***/ ((module) => {

module.exports = ":host {\n  all: initial;\n  position: fixed;\n  top: 1.25em;\n  right: 1.25em;\n  z-index: 2147483647;\n  font-family: system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n}\n\n.notifications {\n  position: fixed;\n  top: 3px;\n  right: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 0.625em;\n  margin: 0;\n  padding: 0;\n}\n\n.notifications .toast {\n  position: relative;\n  display: flex;\n  align-items: center;\n  gap: 0.625em;\n  list-style: none;\n  width: 22em;\n  max-width: calc(100vw - 2.5em);\n  box-sizing: border-box;\n  padding: 0.75em 0.875em;\n  border: 1px solid;\n  border-radius: 0.625em;\n  cursor: pointer;\n  font-size: 0.95em;\n  line-height: 1.4;\n  color: #fff;\n  background-color: rgba(28, 28, 30, 0.78);\n  backdrop-filter: blur(10px);\n  -webkit-backdrop-filter: blur(10px);\n  box-shadow: 0 0.5em 1.5em rgba(0, 0, 0, 0.35);\n  transition: opacity ease 0.2s;\n  animation: show_toast 0.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;\n}\n.notifications .toast .icon {\n  flex: 0 0 auto;\n  width: 1.25em;\n  height: 1.25em;\n  mask-repeat: no-repeat;\n  mask-position: center;\n  mask-size: contain;\n  -webkit-mask-repeat: no-repeat;\n  -webkit-mask-position: center;\n  -webkit-mask-size: contain;\n}\n.notifications .toast .content {\n  flex: 1 1 auto;\n  min-width: 0;\n}\n.notifications .toast .message {\n  display: block;\n  font-weight: 500;\n  word-break: break-word;\n}\n.notifications .toast .action {\n  flex: 0 0 auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 1.75em;\n  height: 1.75em;\n  padding: 0;\n  margin: 0;\n  border: none;\n  border-radius: 50%;\n  background: transparent;\n  color: inherit;\n  font-size: 1em;\n  line-height: 1;\n  cursor: pointer;\n  transition: background-color ease 0.15s;\n}\n.notifications .toast .action:hover {\n  background-color: rgba(255, 255, 255, 0.12);\n}\n.notifications .toast.success {\n  border-color: rgba(34, 197, 94, 0.45);\n}\n.notifications .toast.success .icon {\n  background-color: #4ade80;\n  mask-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.3 14.4-4-4 1.5-1.5 2.5 2.6 5.6-5.7L17.8 9l-7.1 7.4Z'/%3E%3C/svg%3E\");\n  -webkit-mask-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.3 14.4-4-4 1.5-1.5 2.5 2.6 5.6-5.7L17.8 9l-7.1 7.4Z'/%3E%3C/svg%3E\");\n}\n.notifications .toast.error {\n  border-color: rgba(239, 68, 68, 0.45);\n}\n.notifications .toast.error .icon {\n  background-color: #f87171;\n  mask-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z'/%3E%3C/svg%3E\");\n  -webkit-mask-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z'/%3E%3C/svg%3E\");\n}\n\n.notifications .toast.hide {\n  animation: hide_toast 0.3s cubic-bezier(0.4, 0, 1, 1) forwards;\n}\n\n@keyframes show_toast {\n  0% {\n    transform: translateX(calc(100% + 1.5em));\n    opacity: 0;\n  }\n  100% {\n    transform: translateX(0);\n    opacity: 1;\n  }\n}\n@keyframes hide_toast {\n  0% {\n    transform: translateX(0);\n    opacity: 1;\n  }\n  100% {\n    transform: translateX(calc(100% + 1.5em));\n    opacity: 0;\n  }\n}\n@media screen and (max-width: 530px) {\n  .notifications {\n    left: 0;\n    right: 0;\n    padding: 0 0.75em;\n    box-sizing: border-box;\n  }\n  .notifications .toast {\n    width: 100%;\n    max-width: none;\n  }\n}";

/***/ }),
/* 5 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ParagraphReader: () => (/* binding */ ParagraphReader)
/* harmony export */ });
/* harmony import */ var _base_paragraph_reader__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(6);

class ParagraphReader extends _base_paragraph_reader__WEBPACK_IMPORTED_MODULE_0__.BaseParagraphReader {
    constructor() {
        super(...arguments);
        this._styleCache = new Map();
    }
    read() {
        this._styleCache = new Map();
        if (this.collapseWhitespace) {
            this.splitTextNodesAtWhitespace(this.node);
        }
        const fragments = [];
        const paragraphs = [];
        this.recurse(paragraphs, fragments, 0, this.node, false, null, this.filter);
        if (!paragraphs.length && fragments.length) {
            paragraphs.push(fragments);
        }
        return paragraphs;
    }
    recurse(paragraphs, fragments, offset, node, hasRuby, currentRubyElement, filter) {
        if (node instanceof Element && node.hasAttribute('ajb')) {
            return offset;
        }
        const display = this.displayCategory(node);
        const breakIfBlock = () => {
            if (display === 'block') {
                offset = this.breakParagraph(paragraphs, fragments);
                fragments = [];
            }
        };
        breakIfBlock();
        if (display === 'none' || display === 'ruby-text' || filter?.(node) === false) {
            return offset;
        }
        if (display === 'text') {
            return this.pushText(fragments, offset, node, hasRuby, currentRubyElement);
        }
        if (display === 'ruby') {
            hasRuby = true;
            currentRubyElement = node;
        }
        for (const child of node.childNodes) {
            offset = this.recurse(paragraphs, fragments, offset, child, hasRuby, currentRubyElement, filter);
        }
        if (display === 'block') {
            breakIfBlock();
        }
        return offset;
    }
    breakParagraph(paragraphs, fragments) {
        let end = fragments.length - 1;
        for (; end >= 0; end--) {
            if (fragments[end].node.data.trim().length > 0) {
                break;
            }
        }
        const trimmedFragments = fragments.slice(0, end + 1);
        if (trimmedFragments.length) {
            paragraphs.push(trimmedFragments);
        }
        return 0;
    }
    pushText(fragments, offset, text, hasRuby, rubyElement) {
        if (text.data.length > 0 && !(fragments.length === 0 && text.data.trim().length === 0)) {
            fragments.push({
                start: offset,
                length: text.length,
                end: (offset += text.length),
                node: text,
                hasRuby,
                rubyElement: rubyElement ?? undefined,
            });
        }
        return offset;
    }
    displayCategory(node) {
        if (node instanceof Text || node instanceof CDATASection) {
            return 'text';
        }
        if (node instanceof Element) {
            const { tagName } = node;
            if (tagName === 'RUBY') {
                return 'ruby';
            }
            if (tagName === 'RP') {
                return 'none';
            }
            if (tagName === 'RT') {
                return 'ruby-text';
            }
            if (tagName === 'RB') {
                return 'inline';
            }
            if (ParagraphReader._skipTags.has(tagName)) {
                return 'none';
            }
            let style = this._styleCache.get(node);
            if (!style) {
                style = getComputedStyle(node);
                this._styleCache.set(node, style);
            }
            const display = style.display.split(/\s/g);
            const [first] = display;
            if (first === 'none') {
                return 'none';
            }
            if (display.some((x) => x.startsWith('block'))) {
                return 'block';
            }
            if (display.some((x) => x.startsWith('inline'))) {
                return 'inline';
            }
            if (first === 'flex') {
                return 'block';
            }
            if (first === '-webkit-box') {
                return 'block';
            }
            if (first === 'grid') {
                return 'block';
            }
            if (first.startsWith('table')) {
                return 'block';
            }
            if (first.startsWith('flow')) {
                return 'block';
            }
            if (first === 'ruby') {
                return 'ruby';
            }
            if (first.startsWith('ruby-text')) {
                return 'ruby-text';
            }
            if (first.startsWith('ruby-base')) {
                return 'inline';
            }
            if (first.startsWith('math')) {
                return 'inline';
            }
            if (display.includes('list-item')) {
                return 'block';
            }
            if (first === 'contents') {
                return 'inline';
            }
            if (first === 'run-in') {
                return 'block';
            }
        }
        return 'none';
    }
    splitTextNodesAtWhitespace(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        while (walker.nextNode()) {
            textNodes.push(walker.currentNode);
        }
        for (const text of textNodes) {
            if (!/[\n\r\t]/.test(text.data)) {
                continue;
            }
            const parent = text.parentNode;
            if (!parent) {
                continue;
            }
            const normalised = text.data.replace(/\r\n/g, '\n').replace(/[\r\t]/g, '');
            const parts = normalised.split('\n');
            const fragment = document.createDocumentFragment();
            parts.forEach((part, i) => {
                if (i > 0) {
                    fragment.appendChild(document.createElement('br'));
                }
                if (part.length > 0) {
                    fragment.appendChild(document.createTextNode(part));
                }
            });
            parent.replaceChild(fragment, text);
        }
    }
}
ParagraphReader._skipTags = new Set([
    'SCRIPT',
    'STYLE',
    'NOSCRIPT',
    'TEMPLATE',
    'SVG',
    'CANVAS',
    'VIDEO',
    'AUDIO',
    'IMG',
    'IFRAME',
    'OBJECT',
    'EMBED',
    'BR',
    'HR',
    'INPUT',
    'TEXTAREA',
    'SELECT',
    'BUTTON',
]);


/***/ }),
/* 6 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BaseParagraphReader: () => (/* binding */ BaseParagraphReader)
/* harmony export */ });
class BaseParagraphReader {
    constructor(node, filter, collapseWhitespace) {
        this.node = node;
        this.filter = filter;
        this.collapseWhitespace = collapseWhitespace;
    }
}


/***/ }),
/* 7 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Registry: () => (/* binding */ Registry)
/* harmony export */ });
/* harmony import */ var _shared_jiten_types__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8);
/* harmony import */ var _batches_batch_controller__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(9);
/* harmony import */ var _sequence_sequence_manager__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(38);
/* harmony import */ var _event_collection__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(41);
/* harmony import */ var _host_evaluator__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(42);
/* harmony import */ var _sentence_manager__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(47);
/* harmony import */ var _word_event_delegator__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(48);







class Registry {
    static markSessionTouched(wordId, readingIndex) {
        this.sessionTouchedCards.add(`${wordId}/${readingIndex}`);
    }
    static isSessionTouched(wordId, readingIndex) {
        return this.sessionTouchedCards.has(`${wordId}/${readingIndex}`);
    }
    static setStudyDecks(decks) {
        this.studyDecks.clear();
        for (const deck of decks) {
            this.studyDecks.set(deck.userStudyDeckId, deck);
        }
    }
    static getStudyDecks() {
        return Array.from(this.studyDecks.values());
    }
    static getStudyDeck(deckId) {
        return this.studyDecks.get(deckId);
    }
    static getDeckMembershipClasses(deckIds) {
        const classes = new Set();
        for (const id of deckIds) {
            const deck = this.studyDecks.get(id);
            if (deck) {
                classes.add(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_0__.STUDY_DECK_CLASS[deck.deckType]);
            }
        }
        if (classes.size > 0) {
            classes.add(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_0__.IN_ANY_DECK_CLASS);
        }
        return Array.from(classes);
    }
    static refreshDeckMembership() {
        const { markWordsInDeck } = this.textHighlighterOptions;
        document
            .querySelectorAll('.jiten-word[wordId][readingIndex]')
            .forEach((element) => {
            element.classList.remove(..._shared_jiten_types__WEBPACK_IMPORTED_MODULE_0__.DECK_MEMBERSHIP_CLASSES);
            if (!markWordsInDeck) {
                return;
            }
            const card = this.getCardFromElement(element);
            const deckClasses = card ? this.getDeckMembershipClasses(card.deckIds) : [];
            if (deckClasses.length > 0) {
                element.classList.add(...deckClasses);
            }
        });
    }
    static addCard(card, element, conjugations) {
        const key = `${card.wordId}/${card.readingIndex}`;
        this.cards.set(key, card);
        if (conjugations && conjugations.length > 0) {
            conjugations = conjugations
                .filter((conj) => !conj.startsWith('('))
                .filter((conj) => conj != '');
            conjugations.reverse();
            this.conjugations.set(element, conjugations);
        }
    }
    static updateCard(wordId, readingIndex, state, deckIds) {
        const card = this.getCard(wordId, readingIndex);
        const managedStates = Object.values(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_0__.JitenCardState);
        const { markFrequency, markAll, newStates, markWordsInDeck } = this.textHighlighterOptions;
        if (!card) {
            return;
        }
        card.cardState = state;
        if (deckIds) {
            card.deckIds = deckIds;
        }
        const deckClasses = markWordsInDeck ? this.getDeckMembershipClasses(card.deckIds) : [];
        const isNew = state.some((s) => newStates.includes(s));
        const isFrequent = markFrequency !== false &&
            card.frequencyRank > 0 &&
            card.frequencyRank <= markFrequency &&
            (markAll || isNew);
        document
            .querySelectorAll(`[wordId="${wordId}"][readingIndex="${readingIndex}"]`)
            .forEach((element) => {
            const classes = Array.from(element.classList).filter((x) => x !== 'frequent' &&
                !managedStates.includes(x) &&
                !_shared_jiten_types__WEBPACK_IMPORTED_MODULE_0__.DECK_MEMBERSHIP_CLASSES.includes(x));
            classes.push(...state, ...deckClasses);
            if (isFrequent) {
                classes.push('frequent');
            }
            element.classList.value = classes.join(' ');
        });
        this.sentenceManager.updateCardState(wordId, readingIndex, state);
    }
    static getCard(wordId, readingIndex) {
        return this.cards.get(`${wordId}/${readingIndex}`);
    }
    static getConjugations(element) {
        return this.conjugations.get(element);
    }
    static getCardFromElement(element) {
        const wordId = element.getAttribute('wordId');
        const readingIndex = element.getAttribute('readingIndex');
        if (!wordId || !readingIndex) {
            return;
        }
        return this.getCard(parseInt(wordId, 10), parseInt(readingIndex, 10));
    }
    static getAllCards() {
        return this.cards;
    }
    static clearCards() {
        this.cards.clear();
        this.sessionTouchedCards.clear();
    }
}
Registry.isMainFrame = window === window.top;
Registry.events = new _event_collection__WEBPACK_IMPORTED_MODULE_3__.EventCollection();
Registry.hostEvaluator = new _host_evaluator__WEBPACK_IMPORTED_MODULE_4__.HostEvaluator();
Registry.wordEventDelegator = _word_event_delegator__WEBPACK_IMPORTED_MODULE_6__.WordEventDelegator.getInstance();
Registry.parsers = [];
Registry.batchController = new _batches_batch_controller__WEBPACK_IMPORTED_MODULE_1__.BatchController();
Registry.sequenceManager = new _sequence_sequence_manager__WEBPACK_IMPORTED_MODULE_2__.SequenceManager();
Registry.sentenceManager = new _sentence_manager__WEBPACK_IMPORTED_MODULE_5__.SentenceManager();
Registry.textHighlighterOptions = {
    skipFurigana: false,
    furiganaOnlyOnNew: false,
    generatePitch: false,
    markFrequency: false,
    markAll: false,
    markIPlus1: false,
    minSentenceLength: 3,
    iPlusOneMaxFrequency: false,
    newStates: [],
    markWordsInDeck: false,
};
Registry.skipTouchEvents = false;
Registry.cards = new Map();
Registry.conjugations = new WeakMap();
Registry.studyDecks = new Map();
Registry.sessionTouchedCards = new Set();


/***/ }),
/* 8 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DECK_MEMBERSHIP_CLASSES: () => (/* binding */ DECK_MEMBERSHIP_CLASSES),
/* harmony export */   IN_ANY_DECK_CLASS: () => (/* binding */ IN_ANY_DECK_CLASS),
/* harmony export */   JitenCardState: () => (/* binding */ JitenCardState),
/* harmony export */   JitenRatingMap: () => (/* binding */ JitenRatingMap),
/* harmony export */   STUDY_DECK_CLASS: () => (/* binding */ STUDY_DECK_CLASS),
/* harmony export */   StudyDeckType: () => (/* binding */ StudyDeckType)
/* harmony export */ });
const JitenRatingMap = {
    unknown: 0,
    again: 1,
    hard: 2,
    good: 3,
    easy: 4,
};
var JitenCardState;
(function (JitenCardState) {
    JitenCardState["NEW"] = "new";
    JitenCardState["YOUNG"] = "young";
    JitenCardState["MATURE"] = "mature";
    JitenCardState["MASTERED"] = "mastered";
    JitenCardState["BLACKLISTED"] = "blacklisted";
    JitenCardState["DUE"] = "due";
    JitenCardState["REDUNDANT"] = "redundant";
    JitenCardState["SUSPENDED"] = "suspended";
})(JitenCardState || (JitenCardState = {}));
var StudyDeckType;
(function (StudyDeckType) {
    StudyDeckType[StudyDeckType["MEDIA_DECK"] = 0] = "MEDIA_DECK";
    StudyDeckType[StudyDeckType["GLOBAL_DYNAMIC"] = 1] = "GLOBAL_DYNAMIC";
    StudyDeckType[StudyDeckType["STATIC_WORD_LIST"] = 2] = "STATIC_WORD_LIST";
})(StudyDeckType || (StudyDeckType = {}));
const STUDY_DECK_CLASS = {
    [StudyDeckType.MEDIA_DECK]: 'in-media-deck',
    [StudyDeckType.GLOBAL_DYNAMIC]: 'in-frequency-deck',
    [StudyDeckType.STATIC_WORD_LIST]: 'in-word-list',
};
const IN_ANY_DECK_CLASS = 'in-any-deck';
const DECK_MEMBERSHIP_CLASSES = [...Object.values(STUDY_DECK_CLASS), IN_ANY_DECK_CLASS];


/***/ }),
/* 9 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BatchController: () => (/* binding */ BatchController)
/* harmony export */ });
/* harmony import */ var _shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(10);
/* harmony import */ var _shared_jiten_connection_errors__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(17);
/* harmony import */ var _shared_messages_background_parse_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(18);
/* harmony import */ var _integration_page_events__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(23);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(7);
/* harmony import */ var _sequence_canceled__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(33);
/* harmony import */ var _apply_tokens__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(34);
/* harmony import */ var _get_paragraphs__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(37);








class BatchController {
    constructor() {
        this._pendingBatches = new Map();
    }
    registerNodes(nodes, options = {}) {
        nodes.forEach((node) => this.registerNode(node, options));
    }
    registerNode(node, options = {}) {
        const { filter, onEmpty, getParagraphsFn = _get_paragraphs__WEBPACK_IMPORTED_MODULE_7__.getParagraphs, applyFn = _apply_tokens__WEBPACK_IMPORTED_MODULE_6__.applyTokens, collapseWhitespace, onComplete, } = options;
        if (this._pendingBatches.has(node)) {
            return;
        }
        const paragraphs = getParagraphsFn(node, filter, collapseWhitespace);
        if (!paragraphs.length) {
            return onEmpty?.(node);
        }
        this.prepareNode(node, paragraphs, applyFn, onComplete);
    }
    dismissNode(node) {
        this._pendingBatches.get(node)?.forEach((batch) => batch.abort());
        this._pendingBatches.delete(node);
    }
    abortAll() {
        this._pendingBatches.forEach((batches) => batches.forEach((batch) => batch.abort()));
        this._pendingBatches.clear();
    }
    parseBatches(afterSend) {
        const batches = Array.from(this._pendingBatches.values());
        const sequences = batches.flatMap((b) => b);
        const sequenceData = sequences.map((s) => [s.sequenceId, s.data.map((f) => f.node.data).join('')]);
        new _shared_messages_background_parse_command__WEBPACK_IMPORTED_MODULE_2__.ParseCommand(sequenceData).send(afterSend);
        this._pendingBatches.clear();
    }
    prepareNode(node, paragraphs, applyFn, onComplete) {
        const batches = paragraphs.map((paragraph) => _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.sequenceManager.getAbortableSequence(paragraph));
        this._pendingBatches.set(node, batches);
        this.prepareBatches(node, applyFn, onComplete);
    }
    prepareBatches(node, applyFn, onComplete) {
        const batches = this._pendingBatches.get(node);
        void batches
            .reduce((previousPromise, batch) => previousPromise.then(async () => {
            try {
                const value = await batch.promise;
                applyFn(batch.data, value);
            }
            catch (error) {
                if (error instanceof _sequence_canceled__WEBPACK_IMPORTED_MODULE_5__.Canceled) {
                    return;
                }
                if (_shared_jiten_connection_errors__WEBPACK_IMPORTED_MODULE_1__.CONNECTION_ERROR_MESSAGES.includes(error.message)) {
                    (0,_shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_0__.displayToast)('error', error.message);
                    return;
                }
                console.error(error);
                (0,_shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_0__.displayToast)('error', 'An error occurred while parsing the text', error.message);
            }
        }), Promise.resolve())
            .then(() => {
            _integration_page_events__WEBPACK_IMPORTED_MODULE_3__.pageEvents.pageParsed();
            onComplete?.();
        });
    }
}


/***/ }),
/* 10 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   displayToast: () => (/* binding */ displayToast)
/* harmony export */ });
/* harmony import */ var _extension_get_style_url__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(11);
/* harmony import */ var _create_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(13);
/* harmony import */ var _find_element__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(16);



const toasts = new Map();
function startMessageTimeout(message) {
    const timeout = setTimeout(() => {
        toasts.delete(message);
    }, 5000);
    toasts.set(message, timeout);
}
function restartMessageTimeout(message) {
    const timeout = toasts.get(message);
    if (timeout) {
        clearTimeout(timeout);
        startMessageTimeout(message);
    }
}
function getOrCreateToastContainer() {
    let shadowRoot = (0,_find_element__WEBPACK_IMPORTED_MODULE_2__.findElement)('#ajb-toast-container')?.shadowRoot;
    if (!shadowRoot) {
        const toastContainer = (0,_create_element__WEBPACK_IMPORTED_MODULE_1__.createElement)('div', {
            id: 'ajb-toast-container',
        });
        shadowRoot = toastContainer.attachShadow({ mode: 'open' });
        shadowRoot.append((0,_create_element__WEBPACK_IMPORTED_MODULE_1__.createElement)('link', {
            attributes: { rel: 'stylesheet', href: (0,_extension_get_style_url__WEBPACK_IMPORTED_MODULE_0__.getStyleUrl)('toast') },
        }), (0,_create_element__WEBPACK_IMPORTED_MODULE_1__.createElement)('ul', { id: 'ajb-toast-item-container', class: 'notifications' }));
        document.body.appendChild(toastContainer);
    }
    return shadowRoot.getElementById('ajb-toast-item-container');
}
function displayToast(type, message, error, skipMessageTimeout) {
    if (typeof document === 'undefined') {
        return;
    }
    const timeoutDuration = 5000;
    if (!skipMessageTimeout) {
        if (toasts.has(message)) {
            restartMessageTimeout(message);
            return;
        }
        startMessageTimeout(message);
    }
    const container = getOrCreateToastContainer();
    const toast = (0,_create_element__WEBPACK_IMPORTED_MODULE_1__.createElement)('li', {
        class: ['toast', type],
        handler: () => toast.classList.add('hide'),
        children: [
            {
                tag: 'span',
                class: ['icon'],
            },
            {
                tag: 'div',
                class: ['content'],
                children: [
                    {
                        tag: 'span',
                        class: ['message'],
                        innerText: message,
                    },
                ],
            },
            type === 'error'
                ? {
                    tag: 'button',
                    class: ['action'],
                    attributes: { 'aria-label': 'Copy error details' },
                    innerText: '⎘',
                    handler(ev) {
                        ev?.stopPropagation();
                        void navigator.clipboard.writeText(error ?? message);
                    },
                }
                : false,
        ],
    });
    container.appendChild(toast);
    let timeout;
    const startTimeout = (t = timeoutDuration) => {
        if (timeout) {
            return;
        }
        timeout = setTimeout(() => {
            toast.classList.add('hide');
            stopTimeout();
            setTimeout(() => toast.remove(), 500);
        }, t);
    };
    const stopTimeout = () => {
        if (timeout) {
            clearTimeout(timeout);
            timeout = undefined;
        }
    };
    startTimeout();
    toast.addEventListener('mouseover', () => stopTimeout());
    toast.addEventListener('mouseout', () => startTimeout(500));
}


/***/ }),
/* 11 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getStyleUrl: () => (/* binding */ getStyleUrl)
/* harmony export */ });
/* harmony import */ var _get_url__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(12);

const getStyleUrl = (url) => (0,_get_url__WEBPACK_IMPORTED_MODULE_0__.getURL)(`css/${url}.css`);


/***/ }),
/* 12 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getURL: () => (/* binding */ getURL)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const getURL = (url) => chrome.runtime.getURL(url);


/***/ }),
/* 13 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createElement: () => (/* binding */ createElement)
/* harmony export */ });
/* harmony import */ var _append_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(14);

function createElement(p0, p1) {
    const tag = typeof p0 === 'string' ? p0 : p0.tag;
    const options = (p1 ?? p0 ?? {});
    const e = document.createElement(tag);
    const id = options.id;
    if (options.id) {
        e.setAttribute('id', id);
    }
    if (options.innerText !== undefined) {
        e.innerText = String(options.innerText);
    }
    if (options.handler) {
        e.onclick = options.handler;
        e.style.touchAction = 'manipulation';
    }
    if (options.events) {
        for (const key of Object.keys(options.events)) {
            e[key] = options.events[key];
        }
    }
    if (options.attributes) {
        for (const key of Object.keys(options.attributes)) {
            const value = options.attributes[key];
            if (value !== false) {
                e.setAttribute(key, value);
            }
        }
    }
    if (options.style) {
        for (const key of Object.keys(options.style)) {
            const style = options.style[key];
            e.style[key] = style;
        }
    }
    if (options.class) {
        options.class = Array.isArray(options.class) ? options.class : [options.class];
        e.classList.add(...options.class.filter(Boolean));
    }
    (options.children ?? [])
        .filter((ch) => ch)
        .forEach((ch) => (0,_append_element__WEBPACK_IMPORTED_MODULE_0__.appendElement)(e, ch instanceof HTMLElement ? ch : createElement(ch)));
    return e;
}


/***/ }),
/* 14 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   appendElement: () => (/* binding */ appendElement)
/* harmony export */ });
/* harmony import */ var _create_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(13);
/* harmony import */ var _resolve_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(15);


function appendElement(parent, child) {
    const e = child instanceof HTMLElement ? child : (0,_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)(child);
    (0,_resolve_element__WEBPACK_IMPORTED_MODULE_1__.resolveElement)(parent)?.append(e);
    return e;
}


/***/ }),
/* 15 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   resolveElement: () => (/* binding */ resolveElement)
/* harmony export */ });
function resolveElement(element) {
    return typeof element === 'string' ? document.querySelector(element) : element;
}


/***/ }),
/* 16 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   findElement: () => (/* binding */ findElement)
/* harmony export */ });
function findElement(p0, p1, _) {
    const root = typeof p0 === 'string' ? document : p0;
    const selector = typeof p0 === 'string' ? p0 : p1;
    return root.querySelector(selector);
}


/***/ }),
/* 17 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CONNECTION_ERROR_MESSAGES: () => (/* binding */ CONNECTION_ERROR_MESSAGES),
/* harmony export */   JITEN_TIMEOUT_MESSAGE: () => (/* binding */ JITEN_TIMEOUT_MESSAGE),
/* harmony export */   JITEN_UNREACHABLE_MESSAGE: () => (/* binding */ JITEN_UNREACHABLE_MESSAGE),
/* harmony export */   toConnectionError: () => (/* binding */ toConnectionError)
/* harmony export */ });
const JITEN_TIMEOUT_MESSAGE = 'jiten.moe did not respond in time';
const JITEN_UNREACHABLE_MESSAGE = 'jiten.moe is unreachable';
const CONNECTION_ERROR_MESSAGES = [
    JITEN_TIMEOUT_MESSAGE,
    JITEN_UNREACHABLE_MESSAGE,
];
const toConnectionError = (error) => error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')
    ? new Error(JITEN_TIMEOUT_MESSAGE)
    : new Error(JITEN_UNREACHABLE_MESSAGE);


/***/ }),
/* 18 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ParseCommand: () => (/* binding */ ParseCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class ParseCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'parse';
    }
}


/***/ }),
/* 19 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BackgroundCommand: () => (/* binding */ BackgroundCommand)
/* harmony export */ });
/* harmony import */ var _extension_get_last_error__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(20);
/* harmony import */ var _extension_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(21);
/* harmony import */ var _lib_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(22);



class BackgroundCommand extends _lib_command__WEBPACK_IMPORTED_MODULE_2__.Command {
    send(afterCall) {
        this.call(afterCall).catch((error) => {
            console.error(`[BackgroundCommand] ${this.constructor.name} failed:`, error);
        });
    }
    call(afterCall) {
        const promise = new Promise((resolve, reject) => {
            _extension_runtime__WEBPACK_IMPORTED_MODULE_1__.runtime.sendMessage({
                event: this.key,
                command: this.constructor.name,
                isBroadcast: false,
                args: this.arguments,
            }, (response) => {
                const lastError = (0,_extension_get_last_error__WEBPACK_IMPORTED_MODULE_0__.getLastError)();
                if (lastError) {
                    return reject(lastError);
                }
                if (!response?.success) {
                    return reject(new Error('Command failed or received invalid response'));
                }
                resolve(response.result);
            });
        });
        return afterCall
            ? promise.then(async (r) => {
                await afterCall(r);
                return r;
            })
            : promise;
    }
}


/***/ }),
/* 20 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getLastError: () => (/* binding */ getLastError)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const getLastError = () => chrome.runtime.lastError;


/***/ }),
/* 21 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   runtime: () => (/* binding */ runtime)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const runtime = chrome.runtime;


/***/ }),
/* 22 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Command: () => (/* binding */ Command)
/* harmony export */ });
class Command {
    constructor(...args) {
        this.arguments = args;
    }
}


/***/ }),
/* 23 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   pageEvents: () => (/* binding */ pageEvents)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(32);


const MESSAGE_SOURCE = 'jiten-reader';
const MESSAGE_VERSION = 1;
class PageEvents {
    constructor() {
        this._enabled = false;
    }
    get enabled() {
        return this._enabled;
    }
    initialise() {
        (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__.onBroadcastMessage)('configurationUpdated', async () => {
            this._enabled = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('exposePageEvents');
        }, true);
    }
    activeWordChanged(card, trigger, surfaceForm, sentence) {
        const key = `${card.wordId}/${card.readingIndex}/${sentence ?? ''}`;
        if (key === this._lastActiveWordKey) {
            return;
        }
        this._lastActiveWordKey = key;
        this.post('active-word-changed', {
            ...this.cardPayload(card),
            trigger,
            surfaceForm,
            sentence,
        });
    }
    clearActiveWord() {
        this._lastActiveWordKey = undefined;
    }
    cardMined(card, deckId, sentence, sourceTitle) {
        this.post('card-mined', { ...this.cardPayload(card), deckId, sentence, sourceTitle });
    }
    reviewGraded(card, rating) {
        this.post('review-graded', { ...this.cardPayload(card), rating });
    }
    cardStateChanged(wordId, readingIndex, cardState, deckIds, card) {
        this.post('card-state-changed', {
            wordId,
            readingIndex,
            cardState,
            deckIds,
            spelling: card?.spelling,
            reading: card?.reading,
        });
    }
    pageParsed() {
        this.post('page-parsed', {});
    }
    cardPayload(card) {
        return {
            wordId: card.wordId,
            readingIndex: card.readingIndex,
            spelling: card.spelling,
            reading: card.reading,
            cardState: card.cardState,
            frequencyRank: card.frequencyRank,
            partsOfSpeech: card.partsOfSpeech,
            pitchAccents: card.pitchAccents,
            deckIds: card.deckIds,
        };
    }
    post(type, payload) {
        if (!this._enabled) {
            return;
        }
        const message = {
            source: MESSAGE_SOURCE,
            version: MESSAGE_VERSION,
            type,
        };
        for (const [key, value] of Object.entries(payload)) {
            if (value !== undefined && !(key in message)) {
                message[key] = value;
            }
        }
        window.postMessage(message);
    }
}
const pageEvents = new PageEvents();


/***/ }),
/* 24 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getConfiguration: () => (/* binding */ getConfiguration),
/* harmony export */   invalidateProfileCache: () => (/* binding */ invalidateProfileCache)
/* harmony export */ });
/* harmony import */ var _extension_read_storage__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(25);
/* harmony import */ var _default_configuration__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(26);
/* harmony import */ var _profile_constants__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(29);
/* harmony import */ var _profiles_state__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(30);




const NUMBER_KEYS = Object.keys(_default_configuration__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_CONFIGURATION).filter((key) => typeof _default_configuration__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_CONFIGURATION[key] === 'number');
const BOOLEAN_KEYS = Object.keys(_default_configuration__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_CONFIGURATION).filter((key) => typeof _default_configuration__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_CONFIGURATION[key] === 'boolean');
const OBJECT_KEYS = Object.keys(_default_configuration__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_CONFIGURATION).filter((key) => typeof _default_configuration__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_CONFIGURATION[key] === 'object');
let cachedProfileId = null;
const invalidateProfileCache = () => {
    cachedProfileId = null;
};
const getConfiguration = async (key) => {
    if (!cachedProfileId) {
        cachedProfileId = await (0,_profiles_state__WEBPACK_IMPORTED_MODULE_3__.getActiveProfileId)();
    }
    const profileKey = (0,_profile_constants__WEBPACK_IMPORTED_MODULE_2__.getProfileKey)(cachedProfileId, key);
    const defaultValue = _default_configuration__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_CONFIGURATION[key];
    const stringDefault = typeof defaultValue === 'object' ? JSON.stringify(defaultValue) : defaultValue?.toString();
    const value = await (0,_extension_read_storage__WEBPACK_IMPORTED_MODULE_0__.readStorage)(profileKey, stringDefault);
    if (NUMBER_KEYS.includes(key)) {
        return parseInt(value, 10);
    }
    if (BOOLEAN_KEYS.includes(key)) {
        return (value === 'true');
    }
    if (OBJECT_KEYS.includes(key)) {
        try {
            return JSON.parse(value);
        }
        catch {
            return defaultValue;
        }
    }
    return value;
};


/***/ }),
/* 25 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   readStorage: () => (/* binding */ readStorage)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const readStorage = async (key, defaultValue) => {
    const result = await chrome.storage.local.get(key);
    return (result?.[key] ?? defaultValue) ?? undefined;
};


/***/ }),
/* 26 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DEFAULT_CONFIGURATION: () => (/* binding */ DEFAULT_CONFIGURATION)
/* harmony export */ });
/* harmony import */ var _jiten_types__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(8);
/* harmony import */ var _reader_mode_themes__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(27);
/* harmony import */ var _word_style_themes__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(28);
/* provided dependency */ var structuredClone = __webpack_require__(1)["cloneReaderData"];



const DEFAULT_CONFIGURATION = Object.freeze({
    schemaVersion: 1,
    themeBgColour: '#181818',
    themeAccentColour: '#D8B9FA',
    jitenApiKey: '',
    jitenApiEndpoint: 'https://api.jiten.moe/api',
    jitenAddToForq: false,
    setSentences: true,
    jitenDisableReviews: false,
    jitenUseTwoGrades: false,
    massReviewNew: true,
    massReviewDue: true,
    massReviewYoung: false,
    massReviewMature: false,
    massReviewCooldownHours: 20,
    massReviewRequireConfirm: true,
    autoFailOnDwell: false,
    autoFailDwellDuration: 500,
    jitenMineToStudyDeck: false,
    jitenStudyDeckId: '',
    jitenAutoMineOnReview: false,
    jitenRotateFlags: false,
    jitenRotateCycle: false,
    jitenCycleNeverForget: true,
    jitenCycleBlacklist: true,
    jitenCycleSuspended: false,
    hideInactiveTabs: true,
    showCurrentOnTop: true,
    showParseButton: true,
    enabledFeatures: ['reader-mode'],
    disabledParsers: [],
    additionalHosts: '',
    additionalMeta: '[]',
    readerModeTheme: _reader_mode_themes__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_READER_THEME,
    readerModeFont: _reader_mode_themes__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_READER_FONT,
    readerModeFontSize: _reader_mode_themes__WEBPACK_IMPORTED_MODULE_1__.READER_FONT_SIZE.default,
    readerModeBold: _reader_mode_themes__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_READER_BOLD,
    readerModeWidth: _reader_mode_themes__WEBPACK_IMPORTED_MODULE_1__.READER_WIDTH.default,
    readerModeLineHeight: _reader_mode_themes__WEBPACK_IMPORTED_MODULE_1__.READER_LINE_HEIGHT.default,
    pdfReaderMode: 'faithful',
    clipboardReaderAutoPaste: false,
    clipboardReaderReplaceLine: false,
    clipboardReaderTimestamps: false,
    newStates: [_jiten_types__WEBPACK_IMPORTED_MODULE_0__.JitenCardState.NEW],
    markTopX: false,
    markAllTypes: false,
    markTopXCount: 10_000,
    markIPlus1: false,
    minSentenceLength: 3,
    iPlusOneMaxFrequency: false,
    iPlusOneMaxFrequencyCount: 15_000,
    skipFurigana: false,
    furiganaOnlyOnNew: false,
    generatePitch: true,
    markWordsInDeck: false,
    wordStyleConfig: structuredClone(_word_style_themes__WEBPACK_IMPORTED_MODULE_2__.DEFAULT_WORD_STYLE_CONFIG),
    customWordCSS: '',
    showPopupOnHover: false,
    renderCloseButton: true,
    closeButtonBottomLeft: false,
    touchscreenSupport: false,
    touchscreenDoubleTap: false,
    touchscreenLongPress: false,
    touchscreenLongPressDuration: 250,
    disableFadeAnimation: false,
    leftAlignPopupToWord: false,
    hideAfterAction: true,
    hidePopupAutomatically: true,
    hidePopupDelay: 500,
    showMiningActions: true,
    moveMiningActions: false,
    showDeckButton: true,
    showGradingActions: true,
    moveGradingActions: false,
    showRotateActions: false,
    moveRotateActions: false,
    showConjugations: true,
    showPitchDiagrams: true,
    showDeckMembership: true,
    disableHeadWordLink: false,
    ttsVoice: 'female',
    ttsAutoPlay: false,
    popupWidth: 350,
    popupHeight: 250,
    customPopupCSS: '',
    parseKey: [{ key: 'P', code: 'KeyP', modifiers: ['Alt'] }],
    showPopupKey: [{ key: 'Shift', code: 'ShiftLeft', modifiers: [] }],
    showAdvancedDialogKey: [],
    lookupSelectionKey: [{ key: 'L', code: 'KeyL', modifiers: ['Alt'] }],
    readerModeKey: [{ key: 'H', code: 'KeyH', modifiers: ['Alt'] }],
    clipboardReaderKey: [],
    addToStudyDeckKey: [],
    addToMiningKey: [],
    addToBlacklistKey: [],
    addToNeverForgetKey: [],
    addToSuspendedKey: [],
    cycleMasterBlacklistKey: [],
    jitenReviewNothing: [],
    jitenReviewSomething: [],
    jitenReviewHard: [],
    jitenReviewOkay: [],
    jitenReviewEasy: [],
    jitenReviewFail: [],
    jitenReviewPass: [],
    massReviewKey: [],
    jitenRotateForward: [],
    jitenRotateBackward: [],
    enableAnkiIntegration: false,
    ankiUrl: 'http://localhost:8765',
    ankiProxyUrl: '',
    ankiMiningConfig: {
        deck: '',
        model: '',
        proxy: false,
        wordField: '',
        readingField: '',
        templateTargets: [],
    },
    ankiBlacklistConfig: {
        deck: '',
        model: '',
        proxy: false,
        wordField: '',
        readingField: '',
        templateTargets: [],
    },
    ankiNeverForgetConfig: {
        deck: '',
        model: '',
        proxy: false,
        wordField: '',
        readingField: '',
        templateTargets: [],
    },
    ankiReadonlyConfigs: [],
    statusBarEnabled: true,
    statusBarAutoHide: true,
    statusBarHideIcon: false,
    statusBarShowBadge: true,
    statusBarShowReviewButton: true,
    statusBarPosition: 'bottom',
    toggleStatusBarKey: [{ key: 'S', code: 'KeyS', modifiers: ['Alt'] }],
    skipReleaseNotes: true,
    enableDebugMode: false,
    exposePageEvents: true,
});


/***/ }),
/* 27 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DEFAULT_READER_BOLD: () => (/* binding */ DEFAULT_READER_BOLD),
/* harmony export */   DEFAULT_READER_FONT: () => (/* binding */ DEFAULT_READER_FONT),
/* harmony export */   DEFAULT_READER_THEME: () => (/* binding */ DEFAULT_READER_THEME),
/* harmony export */   READER_FONTS: () => (/* binding */ READER_FONTS),
/* harmony export */   READER_FONT_SIZE: () => (/* binding */ READER_FONT_SIZE),
/* harmony export */   READER_FONT_STACKS: () => (/* binding */ READER_FONT_STACKS),
/* harmony export */   READER_LINE_HEIGHT: () => (/* binding */ READER_LINE_HEIGHT),
/* harmony export */   READER_THEMES: () => (/* binding */ READER_THEMES),
/* harmony export */   READER_WIDTH: () => (/* binding */ READER_WIDTH),
/* harmony export */   resolveReaderFont: () => (/* binding */ resolveReaderFont)
/* harmony export */ });
const READER_THEMES = [
    { id: 'light', label: 'Light', bg: '#ffffff', fg: '#1a1a1a' },
    { id: 'sepia', label: 'Sepia', bg: '#f4ecd8', fg: '#5b4636' },
    { id: 'gray', label: 'Gray', bg: '#5c5c5c', fg: '#e8e8e8' },
    { id: 'dark', label: 'Dark', bg: '#1a1a1a', fg: '#dcdcdc' },
    { id: 'black', label: 'Black', bg: '#000000', fg: '#c8c8c8' },
    { id: 'solarized', label: 'Solarized', bg: '#002b36', fg: '#93a1a1' },
];
const DEFAULT_READER_THEME = 'dark';
const READER_FONTS = [
    { id: 'sans', label: 'Gothic' },
    { id: 'serif', label: 'Mincho' },
    { id: 'rounded', label: 'Rounded' },
];
const READER_FONT_STACKS = {
    sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', Meiryo, sans-serif",
    serif: "'Hiragino Mincho ProN', 'Yu Mincho', YuMincho, 'MS PMincho', serif",
    rounded: "'Hiragino Maru Gothic ProN', 'Hiragino Maru Gothic Pro', 'Yu Gothic UI', 'Segoe UI Rounded', 'Quicksand', sans-serif",
};
const DEFAULT_READER_FONT = 'sans';
const resolveReaderFont = (value) => {
    if (value in READER_FONT_STACKS) {
        return READER_FONT_STACKS[value];
    }
    return `"${value.replace(/["\\]/g, '')}", sans-serif`;
};
const READER_FONT_SIZE = { min: 14, max: 32, step: 1, default: 18 };
const READER_WIDTH = { min: 28, max: 64, step: 1, default: 42 };
const READER_LINE_HEIGHT = { min: 1.4, max: 2.4, step: 0.1, default: 1.9 };
const DEFAULT_READER_BOLD = false;


/***/ }),
/* 28 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DEFAULT_WORD_STYLE_CONFIG: () => (/* binding */ DEFAULT_WORD_STYLE_CONFIG),
/* harmony export */   PRESET_THEMES: () => (/* binding */ PRESET_THEMES)
/* harmony export */ });
/* provided dependency */ var structuredClone = __webpack_require__(1)["cloneReaderData"];
const PRESETS = [
    [
        'default',
        {
            label: 'Default',
            config: {
                v: 1,
                theme: 'default',
                states: {
                    new: { effects: [{ type: 'text-colour', colour: '#a566ef' }] },
                    young: {
                        effects: [{ type: 'underline', colour: '#d08700', style: 'solid', thickness: 2 }],
                    },
                    mature: { effects: [] },
                    mastered: { effects: [] },
                    due: { effects: [{ type: 'text-colour', colour: '#ff4500' }] },
                    blacklisted: { effects: [{ type: 'opacity', value: 0.5, hoverOnly: false }] },
                    suspended: { effects: [{ type: 'opacity', value: 0.5, hoverOnly: false }] },
                    redundant: { effects: [{ type: 'background', colour: '#4b9fff', opacity: 0.14 }] },
                    frequent: {
                        effects: [{ type: 'underline', colour: '#4b8d7f', style: 'dotted', thickness: 2 }],
                    },
                    'i-plus-one': {
                        effects: [
                            { type: 'shadow', colour: '#359eff', blur: 6, offsetX: 0, offsetY: 2 },
                            { type: 'shadow', colour: '#359eff', blur: 12, offsetX: 0, offsetY: 4 },
                        ],
                    },
                    unparsed: { effects: [] },
                    heiban: { effects: [] },
                    atamadaka: { effects: [] },
                    nakadaka: { effects: [] },
                    odaka: { effects: [] },
                    kifuku: { effects: [] },
                },
            },
        },
    ],
    [
        'toyBox',
        {
            label: 'Toy Box',
            config: {
                v: 1,
                theme: 'toyBox',
                states: {
                    new: { effects: [{ type: 'text-colour', colour: '#4b8dff' }] },
                    young: { effects: [{ type: 'text-colour', colour: '#4ac34a' }] },
                    mature: { effects: [] },
                    mastered: { effects: [] },
                    due: { effects: [{ type: 'text-colour', colour: '#e8a735' }] },
                    blacklisted: { effects: [{ type: 'text-colour', colour: '#777777' }] },
                    suspended: { effects: [{ type: 'text-colour', colour: '#777777' }] },
                    redundant: { effects: [{ type: 'background', colour: '#4b8dff', opacity: 0.16 }] },
                    frequent: {
                        effects: [{ type: 'underline', colour: '#4b8dff', style: 'solid', thickness: 2 }],
                    },
                    'i-plus-one': {
                        effects: [{ type: 'shadow', colour: '#4b8dff', blur: 6, offsetX: 0, offsetY: 2 }],
                    },
                    unparsed: { effects: [] },
                    heiban: { effects: [] },
                    atamadaka: { effects: [] },
                    nakadaka: { effects: [] },
                    odaka: { effects: [] },
                    kifuku: { effects: [] },
                },
            },
        },
    ],
    [
        'monochrome',
        {
            label: 'Monochrome',
            config: {
                v: 1,
                theme: 'monochrome',
                states: {
                    new: { effects: [{ type: 'text-colour', colour: '#cccccc' }] },
                    young: { effects: [{ type: 'text-colour', colour: '#999999' }] },
                    mature: { effects: [{ type: 'text-colour', colour: '#666666' }] },
                    mastered: { effects: [] },
                    due: {
                        effects: [
                            { type: 'text-colour', colour: '#ffffff' },
                            { type: 'underline', colour: '#ffffff', style: 'solid', thickness: 1 },
                        ],
                    },
                    blacklisted: { effects: [{ type: 'opacity', value: 0.4, hoverOnly: false }] },
                    suspended: { effects: [{ type: 'opacity', value: 0.4, hoverOnly: false }] },
                    redundant: { effects: [{ type: 'background', colour: '#aaaaaa', opacity: 0.18 }] },
                    frequent: {
                        effects: [{ type: 'underline', colour: '#999999', style: 'dotted', thickness: 1 }],
                    },
                    'i-plus-one': { effects: [{ type: 'background', colour: '#cccccc', opacity: 0.1 }] },
                    unparsed: { effects: [] },
                    heiban: { effects: [] },
                    atamadaka: { effects: [] },
                    nakadaka: { effects: [] },
                    odaka: { effects: [] },
                    kifuku: { effects: [] },
                },
            },
        },
    ],
    [
        'high-contrast',
        {
            label: 'High Contrast',
            config: {
                v: 1,
                theme: 'high-contrast',
                states: {
                    new: {
                        effects: [
                            { type: 'text-colour', colour: '#ff00ff' },
                            { type: 'background', colour: '#ff00ff', opacity: 0.1 },
                        ],
                    },
                    young: {
                        effects: [
                            { type: 'text-colour', colour: '#ffaa00' },
                            { type: 'background', colour: '#ffaa00', opacity: 0.1 },
                        ],
                    },
                    mature: { effects: [{ type: 'text-colour', colour: '#00ff00' }] },
                    mastered: { effects: [] },
                    due: {
                        effects: [
                            { type: 'text-colour', colour: '#ff0000' },
                            { type: 'underline', colour: '#ff0000', style: 'wavy', thickness: 2 },
                        ],
                    },
                    blacklisted: { effects: [{ type: 'text-colour', colour: '#555555' }] },
                    suspended: { effects: [] },
                    redundant: { effects: [{ type: 'background', colour: '#00aaff', opacity: 0.45 }] },
                    frequent: {
                        effects: [{ type: 'underline', colour: '#00ffff', style: 'solid', thickness: 2 }],
                    },
                    'i-plus-one': { effects: [{ type: 'background', colour: '#4444ff', opacity: 0.5 }] },
                    unparsed: { effects: [] },
                    heiban: { effects: [] },
                    atamadaka: { effects: [] },
                    nakadaka: { effects: [] },
                    odaka: { effects: [] },
                    kifuku: { effects: [] },
                },
            },
        },
    ],
    [
        'subtle',
        {
            label: 'Subtle',
            config: {
                v: 1,
                theme: 'subtle',
                states: {
                    new: { effects: [{ type: 'background', colour: '#a566ef', opacity: 0.15 }] },
                    young: { effects: [{ type: 'background', colour: '#d08700', opacity: 0.12 }] },
                    mature: { effects: [] },
                    mastered: { effects: [] },
                    due: { effects: [{ type: 'background', colour: '#ff4500', opacity: 0.15 }] },
                    blacklisted: { effects: [{ type: 'opacity', value: 0.5, hoverOnly: false }] },
                    suspended: { effects: [] },
                    redundant: { effects: [{ type: 'background', colour: '#4b9fff', opacity: 0.12 }] },
                    frequent: { effects: [{ type: 'background', colour: '#4b8d7f', opacity: 0.1 }] },
                    'i-plus-one': { effects: [{ type: 'background', colour: '#359eff', opacity: 0.1 }] },
                    unparsed: { effects: [] },
                    heiban: { effects: [] },
                    atamadaka: { effects: [] },
                    nakadaka: { effects: [] },
                    odaka: { effects: [] },
                    kifuku: { effects: [] },
                },
            },
        },
    ],
    [
        'underline',
        {
            label: 'Underline',
            config: {
                v: 1,
                theme: 'underline',
                states: {
                    new: {
                        effects: [{ type: 'underline', colour: '#a566ef', style: 'solid', thickness: 3 }],
                    },
                    young: {
                        effects: [{ type: 'underline', colour: '#e8a020', style: 'solid', thickness: 3 }],
                    },
                    mature: { effects: [] },
                    mastered: { effects: [] },
                    due: {
                        effects: [{ type: 'underline', colour: '#e03030', style: 'solid', thickness: 3 }],
                    },
                    blacklisted: { effects: [] },
                    suspended: { effects: [] },
                    redundant: {
                        effects: [{ type: 'underline', colour: '#4b9fff', style: 'dotted', thickness: 3 }],
                    },
                    frequent: {
                        effects: [{ type: 'underline', colour: '#40a840', style: 'dashed', thickness: 3 }],
                    },
                    'i-plus-one': {
                        effects: [{ type: 'underline', colour: '#40a840', style: 'solid', thickness: 3 }],
                    },
                    unparsed: { effects: [] },
                    heiban: { effects: [] },
                    atamadaka: { effects: [] },
                    nakadaka: { effects: [] },
                    odaka: { effects: [] },
                    kifuku: { effects: [] },
                },
            },
        },
    ],
];
const PRESET_THEMES = new Map(PRESETS);
const DEFAULT_WORD_STYLE_CONFIG = structuredClone(PRESETS[0][1].config);


/***/ }),
/* 29 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PROFILES_STATE_KEY: () => (/* binding */ PROFILES_STATE_KEY),
/* harmony export */   PROFILE_PREFIX: () => (/* binding */ PROFILE_PREFIX),
/* harmony export */   generateProfileId: () => (/* binding */ generateProfileId),
/* harmony export */   getProfileKey: () => (/* binding */ getProfileKey),
/* harmony export */   parseProfileKey: () => (/* binding */ parseProfileKey)
/* harmony export */ });
/* provided dependency */ var crypto = __webpack_require__(1)["readerCrypto"];
const PROFILES_STATE_KEY = '__profiles__';
const PROFILE_PREFIX = 'profile:';
const getProfileKey = (profileId, settingKey) => `${PROFILE_PREFIX}${profileId}:${settingKey}`;
const parseProfileKey = (key) => {
    if (!key.startsWith(PROFILE_PREFIX)) {
        return null;
    }
    const withoutPrefix = key.slice(PROFILE_PREFIX.length);
    const colonIndex = withoutPrefix.indexOf(':');
    if (colonIndex === -1) {
        return null;
    }
    return {
        profileId: withoutPrefix.slice(0, colonIndex),
        settingKey: withoutPrefix.slice(colonIndex + 1),
    };
};
const generateProfileId = () => {
    return crypto.randomUUID();
};


/***/ }),
/* 30 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getActiveProfileId: () => (/* binding */ getActiveProfileId),
/* harmony export */   getProfilesState: () => (/* binding */ getProfilesState),
/* harmony export */   setProfilesState: () => (/* binding */ setProfilesState)
/* harmony export */ });
/* harmony import */ var _profile_constants__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(29);
/* harmony import */ var _profile_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(31);
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];


const createDefaultProfilesState = () => ({
    activeProfileId: _profile_types__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_PROFILE_ID,
    profiles: [
        {
            id: _profile_types__WEBPACK_IMPORTED_MODULE_1__.DEFAULT_PROFILE_ID,
            name: 'Default',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        },
    ],
});
const getProfilesState = async () => {
    const result = await chrome.storage.local.get(_profile_constants__WEBPACK_IMPORTED_MODULE_0__.PROFILES_STATE_KEY);
    const stored = result[_profile_constants__WEBPACK_IMPORTED_MODULE_0__.PROFILES_STATE_KEY];
    if (!stored) {
        const defaultState = createDefaultProfilesState();
        await setProfilesState(defaultState);
        return defaultState;
    }
    try {
        const parsed = JSON.parse(stored);
        if (!parsed.profiles || parsed.profiles.length === 0) {
            const defaultState = createDefaultProfilesState();
            await setProfilesState(defaultState);
            return defaultState;
        }
        return parsed;
    }
    catch {
        const defaultState = createDefaultProfilesState();
        await setProfilesState(defaultState);
        return defaultState;
    }
};
const setProfilesState = async (state) => {
    await chrome.storage.local.set({
        [_profile_constants__WEBPACK_IMPORTED_MODULE_0__.PROFILES_STATE_KEY]: JSON.stringify(state),
    });
};
const getActiveProfileId = async () => {
    const state = await getProfilesState();
    return state.activeProfileId;
};


/***/ }),
/* 31 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DEFAULT_PROFILES_STATE: () => (/* binding */ DEFAULT_PROFILES_STATE),
/* harmony export */   DEFAULT_PROFILE_ID: () => (/* binding */ DEFAULT_PROFILE_ID),
/* harmony export */   MAX_PROFILES: () => (/* binding */ MAX_PROFILES)
/* harmony export */ });
const DEFAULT_PROFILE_ID = 'default';
const MAX_PROFILES = 10;
const DEFAULT_PROFILES_STATE = {
    activeProfileId: DEFAULT_PROFILE_ID,
    profiles: [
        {
            id: DEFAULT_PROFILE_ID,
            name: 'Default',
            createdAt: Date.now(),
            updatedAt: Date.now(),
        },
    ],
};


/***/ }),
/* 32 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   onBroadcastMessage: () => (/* binding */ onBroadcastMessage)
/* harmony export */ });
/* harmony import */ var _extension_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(21);

const onBroadcastMessage = (event, handler, runNow = false) => {
    const listener = (message) => {
        if (message.event !== event) {
            return;
        }
        void handler(...message.args);
    };
    _extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.onMessage.addListener(listener);
    if (runNow) {
        handler();
    }
    return () => _extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.onMessage.removeListener(listener);
};


/***/ }),
/* 33 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Canceled: () => (/* binding */ Canceled)
/* harmony export */ });
class Canceled extends Error {
}


/***/ }),
/* 34 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   applyTokens: () => (/* binding */ applyTokens)
/* harmony export */ });
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(7);
/* harmony import */ var _text_highlighter_text_highlighter__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(35);


let statsUpdateTimeout;
const applyTokens = (fragments, tokens) => {
    new _text_highlighter_text_highlighter__WEBPACK_IMPORTED_MODULE_1__.TextHighlighter(fragments, tokens).apply();
    if (statsUpdateTimeout) {
        clearTimeout(statsUpdateTimeout);
    }
    statsUpdateTimeout = window.setTimeout(() => {
        _integration_registry__WEBPACK_IMPORTED_MODULE_0__.Registry.statusBar?.recalculateStats();
        statsUpdateTimeout = undefined;
    }, 100);
};


/***/ }),
/* 35 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   TextHighlighter: () => (/* binding */ TextHighlighter)
/* harmony export */ });
/* harmony import */ var _shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(13);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(7);
/* harmony import */ var _base_text_highlighter__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(36);



class TextHighlighter extends _base_text_highlighter__WEBPACK_IMPORTED_MODULE_2__.BaseTextHighlighter {
    constructor() {
        super(...arguments);
        this._fragments = new Set(this.fragments);
        this._tokens = new Set(this.tokens);
        this._tokenToFragmentsMap = new Map();
        this._fragmentToTokensMap = new Map();
    }
    apply() {
        void this.applyAsync();
    }
    async preprocess() {
        this.buildMaps();
        await this.splitMultiTokenFragmentsChunked();
        await this.adjustUnmatchedFragmentsChunked();
        this.rebuildMaps();
        await this.splitMultiTokenFragmentsChunked();
    }
    rebuildMaps() {
        this._fragments = new Set([...this._fragments].sort((a, b) => a.start - b.start));
        this._tokens = new Set([...this._tokens].sort((a, b) => a.start - b.start));
        this._fragmentToTokensMap.clear();
        this._tokenToFragmentsMap.clear();
        this.buildMaps();
    }
    buildMaps() {
        const sortedTokens = [...this._tokens].sort((a, b) => a.start - b.start);
        const sortedFragments = [...this._fragments].sort((a, b) => a.start - b.start);
        for (const fragment of sortedFragments) {
            this._fragmentToTokensMap.set(fragment, []);
        }
        let fragIndex = 0;
        for (const token of sortedTokens) {
            const matchingFragments = [];
            while (fragIndex < sortedFragments.length && sortedFragments[fragIndex].end <= token.start) {
                fragIndex++;
            }
            let scanIndex = fragIndex;
            while (scanIndex < sortedFragments.length && sortedFragments[scanIndex].start < token.end) {
                const fragment = sortedFragments[scanIndex];
                if (this.isFragmentWithinToken(fragment, token)) {
                    matchingFragments.push(fragment);
                    this._fragmentToTokensMap.get(fragment).push(token);
                }
                scanIndex++;
            }
            this._tokenToFragmentsMap.set(token, matchingFragments);
        }
    }
    splitMultiTokenFragments() {
        this.filterMap(this._fragmentToTokensMap, (tokens, _fragment) => tokens.length > 1).forEach((tokens, fragment) => {
            let token;
            while ((token = tokens.pop())) {
                this.cutoffTokenEnd(token, fragment);
                if (token.start < fragment.start) {
                    this._fragmentToTokensMap.get(fragment)?.push(token);
                    this._tokenToFragmentsMap.get(token)?.push(fragment);
                    break;
                }
                const newFragmentNode = this.splitFragmentsNode(fragment, token.start);
                const newFragment = this.insertNewFragment(newFragmentNode, token.start, fragment.rubyElement);
                this._fragmentToTokensMap.set(newFragment, [token]);
                this._tokenToFragmentsMap.set(token, [newFragment]);
                this.fixFragmentParameters(fragment);
            }
            if (fragment.length && !this._fragmentToTokensMap.get(fragment)?.length) {
                this.patchOrWrap(fragment);
            }
            this.dismissElements(fragment);
        });
    }
    cutoffTokenEnd(token, fragment) {
        if (token.end < fragment.end) {
            this.patchOrWrap(this.splitFragmentsNode(fragment, token.end));
            this.fixFragmentParameters(fragment);
        }
    }
    adjustUnmatchedFragments() {
        this.filterMap(this._tokenToFragmentsMap, (fragments, tokens) => !this.areBoundariesExactMatch(tokens, fragments)).forEach((fragments, token) => {
            this.adjustFragmentEnds(fragments, token);
            this.adjustFragmentStarts(fragments, token);
        });
    }
    adjustFragmentEnds(fragments, token) {
        fragments
            .filter((fragment) => this.isFragmentWithinToken(fragment, token))
            .forEach((fragment) => {
            if (fragment.end > token.end) {
                const overlap = this.splitFragmentsNode(fragment, token.end);
                this.fixFragmentParameters(fragment);
                this.insertNewFragment(overlap, token.end, fragment.rubyElement);
            }
        });
    }
    adjustFragmentStarts(fragments, token) {
        fragments
            .filter((fragment) => this.isFragmentWithinToken(fragment, token))
            .forEach((fragment) => {
            if (fragment.start < token.start) {
                const correctedFragmentTextNode = this.splitFragmentsNode(fragment, token.start);
                fragment.node = correctedFragmentTextNode;
                fragment.start = token.start;
                this.fixFragmentParameters(fragment);
            }
        });
    }
    patchUnparsedFragments() {
        this.filterMap(this._fragmentToTokensMap, (tokens) => !tokens.length).forEach((_, fragment) => this.patchOrWrap(fragment));
    }
    patchNonRubyTokens() {
        this.filterMap(this._tokenToFragmentsMap, (fragments, token) => !token.rubies.length && this.areBoundariesExactMatch(token, fragments)).forEach((fragments, token) => fragments.forEach((fragment) => this.patchOrWrap(fragment, token)));
    }
    patchContainedRubyElements() {
        this.filterMap(this._tokenToFragmentsMap, (fragments, token) => !!token.rubies.length &&
            this.areBoundariesExactMatch(token, fragments) &&
            this.fragmentsShareSingleRuby(fragments)).forEach((fragments, token) => {
            const rubyElement = this.getSharedRubyElement(fragments);
            fragments.forEach((fragment) => this.dismissElements(fragment, token));
            if (!rubyElement) {
                return this.applyRubiesToFragment(fragments[0], token);
            }
            if (this.isMisparsedRuby(rubyElement, token)) {
                return this.markElementAsMisparsed(rubyElement);
            }
            this.patchElement(rubyElement, token);
        });
    }
    applyRubiesToFragment(fragment, token, rubies = token.rubies) {
        const newRuby = this.wrapElement(fragment.node, token);
        if (this.shouldSkipFurigana(token)) {
            return;
        }
        const docFrag = this.createRubyNodesForFragment(fragment, rubies);
        newRuby.textContent = '';
        newRuby.append(docFrag);
    }
    shouldSkipFurigana(token) {
        const { skipFurigana, furiganaOnlyOnNew, newStates } = _integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.textHighlighterOptions;
        if (skipFurigana) {
            return true;
        }
        return furiganaOnlyOnNew && !token.card.cardState.some((state) => newStates.includes(state));
    }
    createRubyNodesForFragment(fragment, rubies) {
        const nodeText = fragment.node.textContent;
        let lastIndex = 0;
        const docFrag = document.createDocumentFragment();
        const sortedRubies = [...rubies].sort((a, b) => a.start - b.start);
        for (const ruby of sortedRubies) {
            const rubyStart = ruby.start - fragment.start;
            const rubyEnd = ruby.end - fragment.start;
            if (rubyStart > lastIndex) {
                docFrag.append(document.createTextNode(nodeText.slice(lastIndex, rubyStart)));
            }
            const rubyElem = document.createElement('ruby');
            const rt = document.createElement('rt');
            rubyElem.append(document.createTextNode(nodeText.slice(rubyStart, rubyEnd)));
            rt.className = 'jiten-furi';
            rt.textContent = ruby.text;
            rubyElem.append(rt);
            docFrag.append(rubyElem);
            lastIndex = rubyEnd;
        }
        if (lastIndex < nodeText.length) {
            docFrag.append(document.createTextNode(nodeText.slice(lastIndex)));
        }
        return docFrag;
    }
    patchFragmentedRubyTokens() {
        this.filterMap(this._tokenToFragmentsMap, (fragments, token) => this.areBoundariesExactMatch(token, fragments)).forEach((fragments, token) => {
            if (this.applyOnSharedParent(fragments, token)) {
                return;
            }
            fragments.forEach((fragment) => {
                const fragmentsRuby = this.findParent(fragment.node, 'RUBY');
                if (fragmentsRuby) {
                    this.patchElement(fragmentsRuby, token);
                    this.dismissElements(fragment, token);
                    return;
                }
                const fragmentRubies = token.rubies.filter((ruby) => ruby.start >= fragment.start && ruby.end <= fragment.end);
                if (fragmentRubies?.length) {
                    return this.applyRubiesToFragment(fragment, token, fragmentRubies);
                }
                this.patchOrWrap(fragment, token);
            });
        });
    }
    applyOnSharedParent(fragments, token) {
        const anyHasRuby = fragments.some((fragment) => this.findParent(fragment.node, 'RUBY'));
        const sharedParentNode = this.findSharedParent(fragments[0].node, fragments[fragments.length - 1].node);
        if (sharedParentNode && anyHasRuby) {
            const clone = sharedParentNode.cloneNode(true);
            if (!_integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.textHighlighterOptions.skipFurigana) {
                clone.querySelectorAll('rt').forEach((rt) => rt.remove());
            }
            const cloneText = clone.textContent;
            const fragmentText = fragments.map((fragment) => fragment.node.textContent).join('');
            if (cloneText === fragmentText) {
                this.patchElement(sharedParentNode, token);
                fragments.forEach((fragment) => {
                    this.dismissElements(fragment, token);
                });
                return true;
            }
        }
        return false;
    }
    findSharedParent(nodeA, NodeB) {
        let parent = nodeA.parentElement;
        while (parent) {
            if (parent.contains(NodeB)) {
                return parent;
            }
            parent = parent.parentElement;
        }
        return null;
    }
    patchRemainingMisparses() {
        this._tokenToFragmentsMap.forEach((fragments, token) => {
            if (this.checkUnmatchedFragmentMisparse(token, fragments)) {
                fragments.forEach((fragment) => this.dismissElements(fragment, token));
            }
        });
    }
    checkUnmatchedFragmentMisparse(token, fragments) {
        let isMisparse = false;
        if (token.rubies.length && fragments.some((fragment) => fragment.hasRuby)) {
            fragments.forEach((fragment) => {
                if (!fragment.hasRuby) {
                    return;
                }
                const parentRuby = this.findParent(fragment.node, 'RUBY');
                isMisparse = isMisparse || (parentRuby ? this.isMisparsedRuby(parentRuby, token) : false);
            });
            if (isMisparse) {
                fragments.forEach((fragment) => {
                    const rubyParent = this.findParent(fragment.node, 'RUBY');
                    if (rubyParent) {
                        this.markElementAsMisparsed(rubyParent);
                    }
                    this.markNodeAsMisparsed(fragment.node);
                });
            }
        }
        return isMisparse;
    }
    markNodeAsMisparsed(node) {
        const parent = node.parentElement;
        if (!parent) {
            return;
        }
        const wrapper = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)('span', {
            class: ['jiten-word', 'misparsed'],
            attributes: { ajb: 'true' },
        });
        parent.replaceChild(wrapper, node);
        wrapper.appendChild(node);
    }
    isFragmentWithinToken(fragment, token) {
        return fragment.end > token.start && fragment.start < token.end;
    }
    splitFragmentsNode(fragment, start) {
        const node = fragment.node;
        const offset = start - fragment.start;
        if (offset >= node.data.length) {
            const empty = document.createTextNode('');
            node.after(empty);
            return empty;
        }
        return node.splitText(offset);
    }
    fixFragmentParameters(fragment) {
        fragment.length = fragment.node.data.length;
        fragment.end = fragment.start + fragment.length;
    }
    insertNewFragment(node, start, rubyElement) {
        const length = node.data.length;
        const newFragment = {
            node,
            start: start,
            end: start + length,
            length: length,
            hasRuby: !!rubyElement,
            rubyElement,
        };
        this._fragments.add(newFragment);
        return newFragment;
    }
    filterMap(map, filter) {
        const result = new Map();
        map.forEach((values, key) => {
            if (filter(values, key)) {
                result.set(key, values);
            }
        });
        return result;
    }
    patchOrWrap(fragment, token) {
        const isFragment = this.isFragment(fragment);
        const node = isFragment ? fragment.node : fragment;
        const fragmentsParent = isFragment ? node.parentElement : node.parentElement;
        if (!fragmentsParent) {
            return null;
        }
        if (isFragment) {
            this.dismissElements(fragment, token);
        }
        const rubyParent = this.findParent(node, 'RUBY');
        if (rubyParent && !rubyParent.hasAttribute('ajb')) {
            this.patchElement(rubyParent, token);
            if (!_integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.textHighlighterOptions.skipFurigana) {
                rubyParent.querySelectorAll('rt').forEach((rt) => rt.classList.add('jiten-furi'));
            }
            return rubyParent;
        }
        if (fragmentsParent.childNodes.length > 1) {
            const element = this.wrapElement(node, token);
            if (!_integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.textHighlighterOptions.skipFurigana) {
                element.querySelectorAll('rt').forEach((rt) => rt.classList.add('jiten-furi'));
            }
            return element;
        }
        this.patchElement(fragmentsParent, token);
        return fragmentsParent;
    }
    isFragment(element) {
        return 'node' in element;
    }
    dismissElements(fragment, token) {
        if (fragment) {
            this._fragments.delete(fragment);
            this._fragmentToTokensMap.delete(fragment);
        }
        if (token) {
            this._tokens.delete(token);
            this._tokenToFragmentsMap.delete(token);
        }
    }
    wrapElement(node, token) {
        const element = document.createElement('span');
        this.patchElement(element, token);
        node.parentElement?.replaceChild(element, node);
        element.appendChild(node);
        return element;
    }
    patchElement(element, token) {
        const { skipFurigana, markFrequency, markAll, generatePitch, markIPlus1, newStates, markWordsInDeck, } = _integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.textHighlighterOptions;
        const { card, pitchClass, sentence, conjugations } = token ?? {};
        if (element.hasAttribute('ajb')) {
            return;
        }
        element.setAttribute('ajb', 'true');
        if (markIPlus1) {
            _integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.sentenceManager.addElement(element, token);
        }
        if (!skipFurigana) {
            element.querySelectorAll('rt').forEach((rt) => rt.classList.add('jiten-furi'));
        }
        if (card) {
            _integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.addCard(card, element, conjugations);
            element.classList.add('jiten-word', ...card.cardState);
            if (markWordsInDeck && card.deckIds.length > 0) {
                const deckClasses = _integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.getDeckMembershipClasses(card.deckIds);
                if (deckClasses.length > 0) {
                    element.classList.add(...deckClasses);
                }
            }
            if (markFrequency && card.frequencyRank > 0 && card.frequencyRank <= markFrequency) {
                const states = card.cardState;
                const isNew = states.some((s) => newStates.includes(s));
                if (markAll || isNew) {
                    element.classList.add('frequent');
                }
            }
            if (pitchClass && generatePitch) {
                element.classList.add(pitchClass);
            }
            element.setAttribute('wordId', card.wordId.toString());
            element.setAttribute('readingIndex', card.readingIndex.toString());
            _integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.wordEventDelegator.setSentence(element, sentence);
            return;
        }
        element.classList.add('jiten-word', 'unparsed');
    }
    areBoundariesExactMatch(reference, targets) {
        if (!targets.length) {
            return false;
        }
        return (reference.start === targets[0].start && reference.end === targets[targets.length - 1].end);
    }
    findParent(node, tag) {
        let parent = node.parentElement;
        while (parent && parent.tagName !== tag) {
            parent = parent.parentElement;
        }
        return parent;
    }
    fragmentsShareSingleRuby(fragments) {
        if (fragments.length === 0) {
            return false;
        }
        const rubyElements = fragments
            .map((f) => f.rubyElement ?? this.findParent(f.node, 'RUBY'))
            .filter((el) => el !== null);
        if (rubyElements.length !== fragments.length) {
            return false;
        }
        const firstRuby = rubyElements[0];
        return rubyElements.every((ruby) => ruby === firstRuby);
    }
    getSharedRubyElement(fragments) {
        if (fragments.length === 0) {
            return null;
        }
        const first = fragments[0];
        return first.rubyElement ?? this.findParent(first.node, 'RUBY');
    }
    isMisparsedRuby(_rubyElement, _token) {
        return false;
    }
    splitSharedRubyElements() {
        const rubyToTokens = new Map();
        for (const [token, fragments] of this._tokenToFragmentsMap) {
            for (const fragment of fragments) {
                if (!fragment.hasRuby) {
                    continue;
                }
                const rubyEl = (fragment.rubyElement ?? this.findParent(fragment.node, 'RUBY'));
                if (!rubyEl) {
                    continue;
                }
                let tokenSet = rubyToTokens.get(rubyEl);
                if (!tokenSet) {
                    tokenSet = new Set();
                    rubyToTokens.set(rubyEl, tokenSet);
                }
                tokenSet.add(token);
            }
        }
        for (const [rubyEl, tokens] of rubyToTokens) {
            if (tokens.size <= 1) {
                continue;
            }
            this.splitRubyForTokens(rubyEl, tokens);
        }
    }
    markElementAsMisparsed(element) {
        if (element.hasAttribute('ajb')) {
            return;
        }
        element.classList.add('jiten-word', 'misparsed');
        element.setAttribute('ajb', 'true');
    }
    async applyAsync() {
        await this.preprocess();
        this.splitSharedRubyElements();
        this.patchUnparsedFragments();
        await this.yieldToMainThread();
        await this.patchNonRubyTokensChunked();
        await this.patchContainedRubyElementsChunked();
        await this.patchFragmentedRubyTokensChunked();
        this.patchRemainingMisparses();
        if (_integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.textHighlighterOptions.markIPlus1) {
            _integration_registry__WEBPACK_IMPORTED_MODULE_1__.Registry.sentenceManager.calculateTargetSentences();
        }
    }
    yieldToMainThread() {
        return new Promise((resolve) => requestAnimationFrame(() => resolve()));
    }
    async processInChunks(items, processor) {
        const entries = [...items.entries()];
        let processed = 0;
        for (const [item, fragments] of entries) {
            processor(item, fragments);
            processed++;
            if (processed % TextHighlighter.CHUNK_SIZE === 0 && processed < entries.length) {
                await this.yieldToMainThread();
            }
        }
    }
    async splitMultiTokenFragmentsChunked() {
        const filtered = this.filterMap(this._fragmentToTokensMap, (tokens, _fragment) => tokens.length > 1);
        const entries = [...filtered.entries()];
        let processed = 0;
        for (const [fragment, tokens] of entries) {
            let token;
            while ((token = tokens.pop())) {
                this.cutoffTokenEnd(token, fragment);
                if (token.start < fragment.start) {
                    tokens.push(token);
                    this._tokenToFragmentsMap.get(token)?.push(fragment);
                    break;
                }
                const newFragmentNode = this.splitFragmentsNode(fragment, token.start);
                const newFragment = this.insertNewFragment(newFragmentNode, token.start, fragment.rubyElement);
                this._fragmentToTokensMap.set(newFragment, [token]);
                this._tokenToFragmentsMap.set(token, [newFragment]);
                this.fixFragmentParameters(fragment);
            }
            if (fragment.length && !this._fragmentToTokensMap.get(fragment)?.length) {
                this.patchOrWrap(fragment);
                this.dismissElements(fragment);
            }
            processed++;
            if (processed % TextHighlighter.CHUNK_SIZE === 0 && processed < entries.length) {
                await this.yieldToMainThread();
            }
        }
    }
    async adjustUnmatchedFragmentsChunked() {
        const filtered = this.filterMap(this._tokenToFragmentsMap, (fragments, token) => !this.areBoundariesExactMatch(token, fragments));
        const entries = [...filtered.entries()];
        let processed = 0;
        for (const [token, fragments] of entries) {
            this.adjustFragmentEnds(fragments, token);
            this.adjustFragmentStarts(fragments, token);
            processed++;
            if (processed % TextHighlighter.CHUNK_SIZE === 0 && processed < entries.length) {
                await this.yieldToMainThread();
            }
        }
    }
    async patchNonRubyTokensChunked() {
        const filtered = this.filterMap(this._tokenToFragmentsMap, (fragments, token) => !token.rubies.length && this.areBoundariesExactMatch(token, fragments));
        await this.processInChunks(filtered, (token, fragments) => {
            fragments.forEach((fragment) => this.patchOrWrap(fragment, token));
        });
    }
    async patchContainedRubyElementsChunked() {
        const filtered = this.filterMap(this._tokenToFragmentsMap, (fragments, token) => !!token.rubies.length &&
            this.areBoundariesExactMatch(token, fragments) &&
            this.fragmentsShareSingleRuby(fragments));
        await this.processInChunks(filtered, (token, fragments) => {
            const rubyElement = this.getSharedRubyElement(fragments);
            fragments.forEach((fragment) => this.dismissElements(fragment, token));
            if (!rubyElement) {
                return this.applyRubiesToFragment(fragments[0], token);
            }
            if (this.isMisparsedRuby(rubyElement, token)) {
                return this.markElementAsMisparsed(rubyElement);
            }
            this.patchElement(rubyElement, token);
        });
    }
    async patchFragmentedRubyTokensChunked() {
        const filtered = this.filterMap(this._tokenToFragmentsMap, (fragments) => fragments.length > 0);
        await this.processInChunks(filtered, (token, fragments) => {
            if (this.applyOnSharedParent(fragments, token)) {
                return;
            }
            fragments.forEach((fragment) => {
                const fragmentsRuby = this.findParent(fragment.node, 'RUBY');
                if (fragmentsRuby) {
                    this.patchElement(fragmentsRuby, token);
                    this.dismissElements(fragment, token);
                    return;
                }
                const fragmentRubies = token.rubies.filter((ruby) => ruby.start >= fragment.start && ruby.end <= fragment.end);
                if (fragmentRubies?.length) {
                    return this.applyRubiesToFragment(fragment, token, fragmentRubies);
                }
                this.patchOrWrap(fragment, token);
            });
        });
    }
    splitRubyForTokens(rubyEl, tokens) {
        const parent = rubyEl.parentNode;
        if (!parent) {
            return;
        }
        const nodeToToken = new Map();
        for (const token of tokens) {
            const fragments = this._tokenToFragmentsMap.get(token) ?? [];
            for (const fragment of fragments) {
                const fragRuby = fragment.rubyElement ?? this.findParent(fragment.node, 'RUBY');
                if (fragRuby === rubyEl) {
                    nodeToToken.set(fragment.node, token);
                }
            }
        }
        const groups = [];
        let current = null;
        for (const child of Array.from(rubyEl.childNodes)) {
            if (child instanceof Text || child instanceof CDATASection) {
                const token = nodeToToken.get(child) ?? null;
                if (current?.token !== token) {
                    current = { token, nodes: [] };
                    groups.push(current);
                }
                current.nodes.push(child);
            }
            else if (child instanceof Element && (child.tagName === 'RT' || child.tagName === 'RP')) {
                current?.nodes.push(child);
            }
            else {
                current?.nodes.push(child);
            }
        }
        if (groups.length <= 1) {
            return;
        }
        for (const group of groups) {
            const newRuby = document.createElement('ruby');
            for (const node of group.nodes) {
                newRuby.appendChild(node);
            }
            parent.insertBefore(newRuby, rubyEl);
        }
        rubyEl.remove();
        for (const fragment of this._fragments) {
            if (fragment.rubyElement !== rubyEl) {
                continue;
            }
            fragment.rubyElement = this.findParent(fragment.node, 'RUBY') ?? undefined;
        }
    }
}
TextHighlighter.CHUNK_SIZE = 40;


/***/ }),
/* 36 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BaseTextHighlighter: () => (/* binding */ BaseTextHighlighter)
/* harmony export */ });
class BaseTextHighlighter {
    constructor(fragments, tokens) {
        this.fragments = fragments;
        this.tokens = tokens;
    }
}


/***/ }),
/* 37 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getParagraphs: () => (/* binding */ getParagraphs)
/* harmony export */ });
/* harmony import */ var _paragraph_reader_paragraph_reader__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(5);

const getParagraphs = (node, filter, collapseWhitespace) => {
    return new _paragraph_reader_paragraph_reader__WEBPACK_IMPORTED_MODULE_0__.ParagraphReader(node, filter, collapseWhitespace).read();
};


/***/ }),
/* 38 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SequenceManager: () => (/* binding */ SequenceManager)
/* harmony export */ });
/* harmony import */ var _shared_messages_background_abort_request_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(39);
/* harmony import */ var _shared_messages_receiving_receive_background_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(40);
/* harmony import */ var _canceled__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(33);



class SequenceManager {
    get sequenceId() {
        return ++this._nextSequenceId;
    }
    constructor() {
        this._nextSequenceId = 0;
        this._requests = new Map();
        (0,_shared_messages_receiving_receive_background_message__WEBPACK_IMPORTED_MODULE_1__.receiveBackgroundMessage)('sequenceAborted', (sequenceId) => this.handleBackgroundMessage(sequenceId, (request) => request.reject(new _canceled__WEBPACK_IMPORTED_MODULE_2__.Canceled())));
        (0,_shared_messages_receiving_receive_background_message__WEBPACK_IMPORTED_MODULE_1__.receiveBackgroundMessage)('sequenceError', (sequenceId, error) => this.handleBackgroundMessage(sequenceId, (request) => request.reject(new Error(error))));
        (0,_shared_messages_receiving_receive_background_message__WEBPACK_IMPORTED_MODULE_1__.receiveBackgroundMessage)('sequenceSuccess', (sequenceId, data) => this.handleBackgroundMessage(sequenceId, (request) => request.resolve(data)));
    }
    getSequence(data) {
        const { sequenceId } = this;
        const promise = new Promise((resolve, reject) => {
            this._requests.set(sequenceId, { resolve, reject });
        });
        return {
            sequenceId,
            promise,
            data,
        };
    }
    getAbortableSequence(data) {
        const { sequenceId } = this;
        const abortController = new AbortController();
        const promise = new Promise((resolve, reject) => {
            abortController.signal.addEventListener('abort', () => new _shared_messages_background_abort_request_command__WEBPACK_IMPORTED_MODULE_0__.AbortRequestCommand(sequenceId).send(), { once: true });
            this._requests.set(sequenceId, { resolve, reject });
        });
        return {
            abort: () => abortController.abort(),
            sequenceId,
            promise,
            data,
        };
    }
    handleBackgroundMessage(sequenceId, fn) {
        const request = this._requests.get(sequenceId);
        if (!request) {
            return;
        }
        fn(request);
        this._requests.delete(sequenceId);
    }
}


/***/ }),
/* 39 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AbortRequestCommand: () => (/* binding */ AbortRequestCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class AbortRequestCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'abortRequest';
    }
}


/***/ }),
/* 40 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   receiveBackgroundMessage: () => (/* binding */ receiveBackgroundMessage)
/* harmony export */ });
/* harmony import */ var _extension_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(21);

const receiveBackgroundMessage = (event, handler) => {
    const listener = (request, _, sendResponse) => {
        const args = request.args;
        if (request.event !== event) {
            return false;
        }
        const handlerResult = handler(...args);
        const promise = Promise.resolve(handlerResult);
        promise
            .then((result) => {
            sendResponse({ success: true, result });
        })
            .catch((error) => {
            sendResponse({ success: false, error });
        });
        return true;
    };
    _extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.onMessage.addListener(listener);
    return () => _extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.onMessage.removeListener(listener);
};


/***/ }),
/* 41 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   EventCollection: () => (/* binding */ EventCollection)
/* harmony export */ });
class EventCollection {
    constructor() {
        this._map = new Map();
    }
    on(event, listener) {
        const listeners = this._map.get(event) ?? new Set();
        listeners.add(listener);
        this._map.set(event, listeners);
    }
    off(event, listener) {
        this._map.get(event)?.delete(listener);
    }
    emit(event, ...args) {
        const listeners = this._map.get(event);
        if (!listeners?.size) {
            return;
        }
        for (const listener of listeners) {
            void listener(...args);
        }
    }
}


/***/ }),
/* 42 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   HostEvaluator: () => (/* binding */ HostEvaluator)
/* harmony export */ });
/* harmony import */ var _shared_host_meta_get_host_meta__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(43);

class HostEvaluator {
    get metaKey() {
        return this.relevantMeta
            .map((meta) => ('id' in meta && meta.id) || JSON.stringify(meta))
            .sort()
            .join(',');
    }
    get relevantMeta() {
        const result = [];
        if (this._targetedTriggerMeta) {
            result.push(this._targetedTriggerMeta);
        }
        if (this._targetedAutomaticMeta.length) {
            result.push(...this._targetedAutomaticMeta);
        }
        if (!result.length && this._defaultTriggerMeta) {
            result.push(this._defaultTriggerMeta);
        }
        result.push(...this._defaultAutomaticMeta);
        const seen = new Set();
        return result.filter((meta) => {
            const id = ('id' in meta && meta.id) || JSON.stringify(meta);
            if (seen.has(id)) {
                return false;
            }
            seen.add(id);
            return true;
        });
    }
    get canBeTriggered() {
        if (this._targetedTriggerMeta?.disabled || this._targetedAutomaticMeta.length) {
            return false;
        }
        return !!this.relevantMeta.length;
    }
    get rejectionReason() {
        return this._targetedTriggerMeta;
    }
    constructor() {
        this._isMainFrame = window === window.top;
        this._host = window.location.href;
        if (this._host === 'about:srcdoc' || this._host === 'about:blank') {
            try {
                this._host = window.parent.location.href;
            }
            catch {
            }
        }
    }
    updateUrl(url) {
        this._host = url;
    }
    async load() {
        const enabledHosts = await (0,_shared_host_meta_get_host_meta__WEBPACK_IMPORTED_MODULE_0__.resolveMatchingHosts)(this._host);
        this._targetedTriggerMeta = (0,_shared_host_meta_get_host_meta__WEBPACK_IMPORTED_MODULE_0__.filterHostMeta)(enabledHosts, ({ auto, host, allFrames }) => !auto && host !== '<all_urls>' && (allFrames || this._isMainFrame));
        this._targetedAutomaticMeta = (0,_shared_host_meta_get_host_meta__WEBPACK_IMPORTED_MODULE_0__.filterHostMeta)(enabledHosts, ({ auto, host, allFrames }) => auto && host !== '<all_urls>' && (allFrames || this._isMainFrame), true);
        this._defaultTriggerMeta = (0,_shared_host_meta_get_host_meta__WEBPACK_IMPORTED_MODULE_0__.filterHostMeta)(enabledHosts, ({ auto, host, allFrames }) => auto === false && host === '<all_urls>' && (allFrames || this._isMainFrame));
        this._defaultAutomaticMeta = (0,_shared_host_meta_get_host_meta__WEBPACK_IMPORTED_MODULE_0__.filterHostMeta)(enabledHosts, ({ auto, host, allFrames }) => auto && host === '<all_urls>' && (allFrames || this._isMainFrame), true);
        return this;
    }
}


/***/ }),
/* 43 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   filterHostMeta: () => (/* binding */ filterHostMeta),
/* harmony export */   resolveMatchingHosts: () => (/* binding */ resolveMatchingHosts)
/* harmony export */ });
/* harmony import */ var _configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _dom_display_toast__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(10);
/* harmony import */ var _match_url__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(44);
/* harmony import */ var _default_hosts__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(45);




const isPredefined = (meta) => 'id' in meta;
const normaliseHostPattern = (entry) => {
    if (entry === '<all_urls>' || entry.includes('://')) {
        return entry;
    }
    const pattern = `*://${entry}`;
    const afterScheme = pattern.split('://', 2)[1] ?? '';
    return afterScheme.includes('/') ? pattern : `${pattern}/*`;
};
async function resolveMatchingHosts(host) {
    if (!host?.length) {
        return [];
    }
    const [disabledHosts, additionalHosts, additionalMeta] = await Promise.all([
        (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('disabledParsers'),
        (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('additionalHosts'),
        (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('additionalMeta'),
    ]);
    const hostsMeta = [..._default_hosts__WEBPACK_IMPORTED_MODULE_3__.DEFAULT_HOSTS];
    try {
        const meta = JSON.parse(additionalMeta?.length ? additionalMeta : '[]');
        hostsMeta.push(...meta.map(({ host, auto = true, allFrames = false, disabled, parse, filter, css, parseVisibleObserver, addedObserver, parserClass, collapseWhitespace, }) => ({
            host: Array.isArray(host) ? host.map(normaliseHostPattern) : normaliseHostPattern(host),
            auto,
            allFrames,
            disabled,
            parse,
            filter,
            css,
            parseVisibleObserver,
            addedObserver,
            parserClass,
            collapseWhitespace,
        })));
    }
    catch (e) {
        console.error('Failed to parse additional meta:', e);
        (0,_dom_display_toast__WEBPACK_IMPORTED_MODULE_1__.displayToast)('error', 'Failed to parse additional meta. Please check your configuration.', e.message);
    }
    additionalHosts
        .trim()
        .replace(/\r\n?/g, ' ')
        .split(/[\s;,]/)
        .filter(Boolean)
        .forEach((h) => {
        hostsMeta.push({
            host: normaliseHostPattern(h),
            auto: true,
            allFrames: true,
            parse: 'body',
            parserClass: 'custom-parser',
        });
    });
    const hostFilter = (meta) => {
        const isMatch = (matchPattern) => {
            if (isPredefined(meta) && meta.optOut && disabledHosts.includes(meta.id)) {
                return false;
            }
            return (0,_match_url__WEBPACK_IMPORTED_MODULE_2__.matchUrl)(matchPattern, host);
        };
        return Array.isArray(meta.host) ? meta.host.some(isMatch) : isMatch(meta.host);
    };
    return hostsMeta.filter(hostFilter);
}
function filterHostMeta(enabledHosts, filter, multiple) {
    return multiple ? enabledHosts.filter(filter) : enabledHosts.find(filter);
}


/***/ }),
/* 44 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   matchUrl: () => (/* binding */ matchUrl)
/* harmony export */ });
const matchUrl = (matchPattern, host) => {
    if (matchPattern === '<all_urls>') {
        return true;
    }
    const parts = matchPattern.split('://', 2);
    if (parts.length < 2) {
        return false;
    }
    let patternSchema = parts[0];
    const patternUrl = parts[1];
    const [patternHost, patternPath] = patternUrl.split(/\/(.*)/, 2);
    const [hostSchema, hostUrl] = host.split('://', 2);
    const [hostHost, hostPath] = hostUrl.split(/\/(.*)/, 2);
    if (patternSchema === '') {
        patternSchema = '*';
    }
    if (patternSchema === '*' && !['http', 'https'].includes(hostSchema)) {
        return false;
    }
    if (patternSchema !== '*' && patternSchema !== hostSchema) {
        return false;
    }
    const hostRegex = new RegExp(`^${patternHost.replace(/\./g, '\\.').replace(/\*/g, '.*')}$`);
    const pathRegex = new RegExp(`^${patternPath.replace(/\./g, '\\.').replace(/\*/g, '.*')}$`);
    if (!hostHost.match(hostRegex)) {
        return false;
    }
    if (!hostPath.match(pathRegex)) {
        return false;
    }
    return true;
};


/***/ }),
/* 45 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DEFAULT_HOSTS: () => (/* binding */ DEFAULT_HOSTS)
/* harmony export */ });
/* harmony import */ var _optional_definitions__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(46);

const DEFAULT_HOSTS = [
    {
        id: 'disable-apps',
        name: '_disable_apps',
        description: 'Disable certain Apps',
        host: ['*://*.crunchyroll.com/*', '*://music.youtube.com/*'],
        auto: false,
        allFrames: false,
        disabled: true,
    },
    {
        id: 'trigger-parser',
        name: '_trigger_parser_',
        description: 'Trigger Parser',
        host: '<all_urls>',
        auto: false,
        allFrames: false,
        parse: 'body',
    },
    {
        id: 'ttsu-parser',
        name: 'Ttsu Parser',
        description: 'Parses the ebook reader Ttsu',
        host: '*://reader.ttsu.app/*',
        auto: true,
        optOut: true,
        allFrames: false,
        custom: 'TtsuParser',
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: 'div.book-content',
        },
    },
    {
        id: 'asbplayer-parser',
        name: 'asbplayer Parser',
        description: 'Parses asbplayer subtitles',
        host: '<all_urls>',
        auto: true,
        optOut: true,
        allFrames: true,
        css: '.asbplayer-subtitles-container-bottom { z-index: 2147483646 }',
        parserClass: 'asb-player-parser',
        addedObserver: {
            notifyFor: '.asbplayer-offscreen > div',
            lazy: true,
        },
    },
    {
        id: 'mokuro-parser',
        name: 'Mokuro Parser',
        description: 'Parses manga on Mokuro',
        host: '*://reader.mokuro.app/*',
        auto: true,
        optOut: true,
        allFrames: true,
        custom: 'MokuroParser',
    },
    {
        id: 'nhk-parser',
        name: 'NHK Parser',
        description: 'Parses NHK articles and content',
        host: [
            '*://*.nhk.or.jp/news/html/*',
            '*://*.nhk.or.jp/news/easy/*',
            '*://news.web.nhk/news/easy/*',
            '*://news.web.nhk/news/html/*',
            '*://news.web.nhk/newsweb/*',
        ],
        auto: true,
        optOut: true,
        allFrames: false,
        parserClass: 'nhk-parser',
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: '#main, #js-article-body, #js-article-date, .article-title, ' +
                'main:not(#main) > div:not(:has(#main, #js-article-body, #js-article-date, .article-title))',
        },
    },
    {
        id: 'wikipedia-parser',
        name: 'Wikipedia Parser',
        description: 'Parses Japanese Wikipedia',
        host: ['*://ja.wikipedia.org/*', '*://ja.m.wikipedia.org/*'],
        auto: true,
        optOut: true,
        allFrames: false,
        parserClass: 'wikipedia-parser',
        parseVisibleObserver: true,
        filter: '.p-lang-btn, .vector-menu-heading-label, .vector-toc-toggle, .vector-page-toolbar, .mw-editsection, sup.reference',
        addedObserver: {
            notifyFor: '#firstHeading, #mw-content-text .mw-parser-output > *, .mwe-popups-extract > *',
        },
    },
    {
        id: 'kizuna-parser',
        name: 'Kizuna',
        description: 'Parses the text hooking page Kizuna.',
        host: ['*://kizuna-texthooker-ui.app/rooms/*'],
        auto: true,
        optOut: true,
        allFrames: false,
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: '.text-line',
            observeFrom: ['#text-container', 'body'],
        },
    },
    {
        id: 'aozora-parser',
        name: 'Aozora Bunko Parser',
        description: 'Parses Aozora Bunko literature',
        host: '*://*.aozora.gr.jp/*',
        auto: true,
        optOut: true,
        allFrames: false,
        parserClass: 'aozora-parser',
        custom: 'AozoraParser',
    },
    {
        id: 'manatan-manga',
        name: 'Manatan parser (manga)',
        description: 'Parses locally hosted Manatan mangas.',
        host: ['*://localhost:4568/manga/*'],
        auto: true,
        optOut: true,
        allFrames: true,
        parseVisibleObserver: true,
        collapseWhitespace: true,
        custom: 'ManatanMangaParser',
        css: [
            '.gemini-ocr-text-box[data-jiten-parsed] {',
            '  color: transparent !important;',
            '  -webkit-text-fill-color: transparent !important;',
            '  text-shadow: none !important;',
            '  opacity: 0 !important;',
            '}',
            '.gemini-ocr-text-box[data-jiten-parsed]:hover {',
            '  opacity: 1 !important;',
            '}',
            '.jiten-manatan-overlay {',
            '  position: absolute;',
            '  inset: 0;',
            '  pointer-events: none;',
            '  overflow: visible;',
            '  color: var(--ocr-text-color, #333);',
            '  -webkit-text-fill-color: initial;',
            '}',
            '.jiten-manatan-overlay .jiten-word { margin-inline: 0; }',
            '.jiten-manatan-overlay .jiten-word[wordId] { pointer-events: auto; }',
            '.jiten-manatan-pass-through .jiten-manatan-overlay .jiten-word[wordId] { pointer-events: none; }',
            '.jiten-manatan-overlay .jiten-word::before {',
            '  content: attr(data-text);',
            '  text-shadow: inherit;',
            '}',
        ].join('\n'),
        addedObserver: {
            notifyFor: '.gemini-ocr-text-box',
        },
    },
    {
        id: 'manatan-ln',
        name: 'Manatan parser (LNs)',
        description: 'Parses locally hosted Manatan light novels.',
        host: ['*://localhost:4568/ln/*'],
        auto: true,
        optOut: true,
        allFrames: true,
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: 'p',
            checkNested: 'div',
        },
    },
    {
        id: 'manatan-anime',
        name: 'Manatan parser (anime)',
        description: 'Parses locally hosted Manatan anime.',
        host: ['*://localhost:4568/anime/*'],
        auto: true,
        optOut: true,
        allFrames: true,
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: 'p',
            checkNested: 'div',
        },
    },
    {
        id: 'yatsu-parser',
        name: 'Yatsu Parser',
        description: 'Parses the ebook reader Yatsu',
        host: '*://app.yatsu.moe/b*',
        auto: true,
        optOut: true,
        allFrames: false,
        custom: 'YatsuParser',
        parserClass: 'ttsu-parser',
        parseVisibleObserver: true,
        filter: '.book-content-page-measure, [aria-hidden="true"], [data-yatsu-current-position-marker], [data-yatsu-bookmark-marker]',
        addedObserver: {
            notifyFor: 'div.book-content:not(.book-content-page-measure)',
            checkNested: 'div',
        },
    },
    {
        id: 'luna-translator-parser',
        name: 'Luna Translator Parser',
        description: 'Parse lunatranslator span content from local HTML file',
        host: ['file:///*LunaTranslator*mainui.html', 'file:///*LunaTranslator*transhist.html'],
        auto: true,
        optOut: true,
        allFrames: false,
        parseVisibleObserver: true,
        parserClass: 'luna-translator-parser',
        addedObserver: {
            notifyFor: '.lunatranslator_clickword, .lunatranslator_text_all, .origin',
            observeFrom: 'body',
            config: {
                childList: true,
                subtree: true,
            },
        },
    },
    {
        id: 'texthooker-parser',
        name: 'Texthooker Parser',
        description: 'Parse hooked texts (anacreondjt, renji-xd and learnjapanese.moe)',
        host: [
            '*://anacreondjt.gitlab.io/texthooker.html',
            '*://learnjapanese.moe/texthooker.html',
            '*://renji-xd.github.io/texthooker-ui/',
            '*://*/texthooker$',
            '*://*/textfeed$',
            '*://*/textlog$',
        ],
        auto: true,
        optOut: true,
        allFrames: false,
        parseVisibleObserver: true,
        parserClass: 'texthooker-parser',
        addedObserver: {
            notifyFor: '.textline, .line_box, .my-2.cursor-pointer, p',
            observeFrom: ['#textlog, main', 'body'],
        },
    },
    {
        id: 'exstatic-parser',
        name: 'ExStatic Parser',
        description: 'Enables parsing for ExStatic',
        host: '*://kamwithk.github.io/exSTATic/tracker.html',
        auto: true,
        optOut: true,
        allFrames: false,
        parseVisibleObserver: true,
        custom: 'ExStaticParser',
        addedObserver: {
            notifyFor: '.sentence-entry',
            observeFrom: '#entry_holder',
        },
    },
    {
        id: 'readwok-parser',
        name: 'Readwok Parser',
        description: 'Parses Readwok books',
        host: '*://app.readwok.com/*',
        auto: true,
        optOut: true,
        allFrames: false,
        parseVisibleObserver: true,
        custom: 'ReadwokParser',
        addedObserver: {
            notifyFor: 'div[class*="styles_paragraph_"], div[class*="styles_reader_"]',
        },
    },
    {
        id: 'mokuro-legacy-parser',
        name: 'Mokuro Legacy Parser',
        description: 'Parses manga on Mokuro (legacy)',
        host: 'file:///*mokuro*.html',
        auto: true,
        optOut: true,
        allFrames: true,
        custom: 'MokuroLegacyParser',
        parseVisibleObserver: true,
    },
    {
        id: 'satori-reader-parser',
        name: 'Satori Reader Parser',
        description: 'Parses Satori Reader articles',
        host: '*://*.satorireader.com/articles/*',
        auto: true,
        optOut: true,
        allFrames: false,
        parserClass: 'satori-reader-parser',
        parse: '#article-content',
        filter: '.play-button-container, .notes-button-container, .fg, .wpr',
        custom: 'SatoriReaderParser',
    },
    {
        id: 'bunpro-parser',
        name: 'Bunpro Parser',
        description: 'Parses Bunpro graded reader sections',
        host: '*://bunpro.jp/*',
        auto: true,
        optOut: true,
        allFrames: false,
        parserClass: 'bunpro-parser',
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: 'div.mx-auto',
        },
    },
    {
        id: 'bunpro-stories-parser',
        name: 'Bunpro Stories Parser',
        description: 'Parses Bunpro story chapters',
        host: '*://bunpro.jp/stories/*',
        auto: true,
        optOut: true,
        allFrames: false,
        custom: 'BunproStoriesParser',
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: "[id^='story-block-'] p",
            checkNested: 'div, section, main',
        },
    },
    {
        id: 'readest-parser',
        name: 'Readest Parser',
        description: 'Parses Readest web',
        host: ['*://web.readest.com/reader/*'],
        auto: true,
        optOut: true,
        allFrames: true,
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: 'p',
            observeFrom: ['main', 'div'],
        },
    },
    {
        id: 'nihongotracker-parser',
        name: 'Nihongo Tracker',
        description: 'Parses the text hooking page Nihongo Tracker.',
        host: ['*://nihongotracker.app/texthooker/*', '*://www.nihongotracker.app/texthooker/*'],
        auto: true,
        optOut: true,
        allFrames: false,
        parseVisibleObserver: true,
        addedObserver: {
            notifyFor: "p, span[lang='ja']",
            checkNested: '.group',
            observeFrom: 'body',
            config: {
                childList: true,
                subtree: true,
            },
        },
        filter: "button, .btn, svg, [aria-label='Delete line']",
    },
    {
        id: 'kochounoyume-cde-parser',
        name: 'CDE Parser',
        description: 'Parses dictionary entries for the JPDB CDE user script',
        host: [
            '*://jpdb.io/vocabulary/*',
            '*://jpdb.io/review*',
            '*://jpdb.io/deck*',
            '*://jpdb.io/search*',
        ],
        auto: true,
        optOut: true,
        allFrames: false,
        parserClass: 'kochounoyume-parser',
        filter: '.meaning-subsection-label',
        addedObserver: {
            notifyFor: '.custom-dictionary-entry',
            checkNested: '.result.vocabulary',
        },
    },
    ..._optional_definitions__WEBPACK_IMPORTED_MODULE_0__.optionalHosts,
];


/***/ }),
/* 46 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   optionalFeatures: () => (/* binding */ optionalFeatures),
/* harmony export */   optionalHosts: () => (/* binding */ optionalHosts)
/* harmony export */ });
const definitions = {
    optionalFeatures: [],
    optionalHosts: [],
};
const { optionalFeatures, optionalHosts } = definitions;


/***/ }),
/* 47 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SentenceManager: () => (/* binding */ SentenceManager)
/* harmony export */ });
/* harmony import */ var _registry__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(7);

class SentenceManager {
    constructor() {
        this._sentenceToCards = new Map();
        this._sentenceToElements = new Map();
        this._cardToState = new Map();
        this._cardToSentence = new Map();
        this._cardToElements = new Map();
        this._cardToFrequency = new Map();
        this._elementToCard = new Map();
        this._elementsToSentence = new Map();
        this._processedSentences = new Set();
        this._disabled = false;
    }
    disable() {
        this._disabled = true;
    }
    updateCardState(wordId, readingIndex, state) {
        if (this._disabled) {
            return;
        }
        const key = `${wordId}/${readingIndex}`;
        this._cardToState.set(key, state);
        this.calculateTargetSentencesByKey(key);
    }
    addElement(element, token) {
        if (this._disabled) {
            return;
        }
        if (!token?.sentence?.length) {
            return;
        }
        const { sentence, card } = token;
        const { wordId, readingIndex, cardState, frequencyRank } = card;
        const cardKey = `${wordId}/${readingIndex}`;
        if (!this._sentenceToCards.get(sentence)?.includes(cardKey)) {
            this.addToMap(this._sentenceToCards, sentence, cardKey);
        }
        this.addToMap(this._sentenceToElements, sentence, element);
        this.addToMap(this._cardToSentence, cardKey, sentence);
        this.addToMap(this._cardToElements, cardKey, element);
        this._elementToCard.set(element, cardKey);
        this._elementsToSentence.set(element, sentence);
        this._cardToState.set(cardKey, cardState);
        this._cardToFrequency.set(cardKey, frequencyRank);
    }
    calculateTargetSentences() {
        if (this._disabled) {
            return;
        }
        for (const sentence of this._sentenceToCards.keys()) {
            if (this._processedSentences.has(sentence)) {
                continue;
            }
            this.calculateSentence(sentence);
        }
    }
    reprocess() {
        if (this._disabled) {
            return;
        }
        this._processedSentences.clear();
        this.calculateTargetSentences();
    }
    reset() {
        this._sentenceToCards.clear();
        this._sentenceToElements.clear();
        this._cardToState.clear();
        this._cardToSentence.clear();
        this._cardToElements.clear();
        this._cardToFrequency.clear();
        this._elementToCard.clear();
        this._elementsToSentence.clear();
        this._processedSentences.clear();
        document.querySelectorAll('.i-plus-one').forEach((element) => {
            element.classList.remove('i-plus-one');
        });
    }
    resetProcessedSentences() {
        this._processedSentences.clear();
    }
    dismissNode(element) {
        const sentence = this._elementsToSentence.get(element);
        if (!sentence) {
            return;
        }
        this.filterMap(this._sentenceToElements, sentence, element);
        const card = this._elementToCard.get(element);
        if (card) {
            this.filterMap(this._cardToElements, card, element);
            this._elementToCard.delete(element);
        }
        this._elementsToSentence.delete(element);
        element.classList.remove('i-plus-one');
        if (!this._sentenceToElements.get(sentence)?.length) {
            this._sentenceToElements.delete(sentence);
            this._sentenceToCards.delete(sentence);
            this._processedSentences.delete(sentence);
        }
        if (card && !this._cardToElements.get(card)?.length) {
            this._cardToElements.delete(card);
            this._cardToSentence.delete(card);
            this._cardToState.delete(card);
            this._cardToFrequency.delete(card);
        }
    }
    dismissContainer(container) {
        if (this._disabled) {
            return;
        }
        const elements = Array.from(container.querySelectorAll('[ajb]'));
        elements.forEach((element) => {
            this.dismissNode(element);
        });
    }
    removeFromMap(map, key, withElement) {
        const elements = map.get(key);
        if (!elements) {
            return;
        }
        elements.forEach(withElement);
        map.delete(key);
    }
    filterMap(map, key, value) {
        const values = map.get(key);
        if (!values) {
            return;
        }
        const filteredValues = values.filter((v) => v !== value);
        if (filteredValues.length === 0) {
            map.delete(key);
        }
        else {
            map.set(key, filteredValues);
        }
    }
    addToMap(map, key, value) {
        if (!map.has(key)) {
            map.set(key, []);
        }
        map.get(key)?.push(value);
    }
    calculateTargetSentencesByKey(key) {
        const sentences = this._cardToSentence.get(key) ?? [];
        sentences.forEach((sentence) => this.calculateSentence(sentence));
    }
    calculateSentence(sentence) {
        const { iPlusOneMaxFrequency, minSentenceLength, newStates } = _registry__WEBPACK_IMPORTED_MODULE_0__.Registry.textHighlighterOptions;
        this._processedSentences.add(sentence);
        const cards = this._sentenceToCards.get(sentence) ?? [];
        const unknownCards = cards.filter((card) => {
            const states = this._cardToState.get(card);
            return states.some((s) => newStates.includes(s));
        });
        let notIPlusOne = unknownCards.length === 0 || unknownCards.length > 1 || cards.length < minSentenceLength;
        if (iPlusOneMaxFrequency && !notIPlusOne) {
            const relevantFrequency = this._cardToFrequency.get(unknownCards[0]);
            if (relevantFrequency <= 0 || relevantFrequency > iPlusOneMaxFrequency) {
                notIPlusOne = true;
            }
        }
        if (notIPlusOne) {
            this._sentenceToElements.get(sentence)?.forEach((element) => {
                element.classList.remove('i-plus-one');
            });
            return;
        }
        const [wordId, readingIndex] = unknownCards[0].split('/');
        this._sentenceToElements.get(sentence)?.forEach((element) => {
            const e = element;
            if (e.getAttribute('wordId') === wordId && e.getAttribute('readingIndex') === readingIndex) {
                e.classList.add('i-plus-one');
            }
        });
    }
}


/***/ }),
/* 48 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   WordEventDelegator: () => (/* binding */ WordEventDelegator)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(32);
/* harmony import */ var _registry__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7);
/* harmony import */ var _word_surface_form__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(49);




const GHOST_MOUSE_WINDOW = 700;
class WordEventDelegator {
    constructor() {
        this._initialised = false;
        this._sentenceMap = new WeakMap();
        this._lastTouchTime = 0;
        this._touchscreenLongPress = false;
        this._touchscreenLongPressDuration = 250;
        this._longPressTimer = null;
        this._longPressTarget = null;
        this._touchStartX = 0;
        this._touchStartY = 0;
        this.handleMouseEnter = (event) => {
            if (this.isGhostMouseEvent()) {
                return;
            }
            const target = this.findWordElement(event);
            if (target) {
                const sentence = this._sentenceMap.get(target);
                _registry__WEBPACK_IMPORTED_MODULE_2__.Registry.popupManager?.enter(target, sentence);
                (0,_word_surface_form__WEBPACK_IMPORTED_MODULE_3__.getAdjacentWordElements)(target).forEach((el) => el.classList.add('hovered'));
            }
        };
        this.handleMouseLeave = (event) => {
            if (this.isGhostMouseEvent()) {
                return;
            }
            const target = this.findWordElement(event);
            if (target) {
                _registry__WEBPACK_IMPORTED_MODULE_2__.Registry.popupManager?.leave();
                (0,_word_surface_form__WEBPACK_IMPORTED_MODULE_3__.getAdjacentWordElements)(target).forEach((el) => el.classList.remove('hovered'));
            }
        };
        this.handleClick = (event) => {
            const target = this.findWordElement(event);
            if (target) {
                const sentence = this._sentenceMap.get(target);
                _registry__WEBPACK_IMPORTED_MODULE_2__.Registry.popupManager?.touch(target, event, sentence);
            }
        };
        this.handleTouchStart = (event) => {
            this._lastTouchTime = Date.now();
            if (!this._touchscreenLongPress) {
                return;
            }
            const target = this.findWordElement(event);
            if (!target) {
                this.clearLongPress();
                return;
            }
            const touch = event.touches[0];
            this._touchStartX = touch.clientX;
            this._touchStartY = touch.clientY;
            this._longPressTarget = target;
            this._longPressTimer = setTimeout(() => {
                if (!this._longPressTarget) {
                    return;
                }
                const sentence = this._sentenceMap.get(this._longPressTarget);
                _registry__WEBPACK_IMPORTED_MODULE_2__.Registry.popupManager?.longPress(this._longPressTarget, sentence);
                this.clearLongPress();
            }, this._touchscreenLongPressDuration);
        };
        this.handleTouchEnd = () => {
            this._lastTouchTime = Date.now();
            this.clearLongPress();
        };
        this.handleTouchMove = (event) => {
            this._lastTouchTime = Date.now();
            if (!this._longPressTimer) {
                return;
            }
            const touch = event.touches[0];
            const dx = touch.clientX - this._touchStartX;
            const dy = touch.clientY - this._touchStartY;
            if (dx * dx + dy * dy > 100) {
                this.clearLongPress();
            }
        };
    }
    static getInstance() {
        if (!this._instance) {
            this._instance = new WordEventDelegator();
        }
        return this._instance;
    }
    initialise() {
        if (this._initialised) {
            return;
        }
        this._initialised = true;
        this._broadcastDisposer = (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__.onBroadcastMessage)('configurationUpdated', async () => {
            this._touchscreenLongPress = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('touchscreenLongPress');
            this._touchscreenLongPressDuration = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('touchscreenLongPressDuration');
        }, true);
        document.addEventListener('mouseenter', this.handleMouseEnter, true);
        document.addEventListener('mouseleave', this.handleMouseLeave, true);
        document.addEventListener('click', this.handleClick, true);
        document.addEventListener('touchstart', this.handleTouchStart, true);
        document.addEventListener('touchend', this.handleTouchEnd, true);
        document.addEventListener('touchcancel', this.handleTouchEnd, true);
        document.addEventListener('touchmove', this.handleTouchMove, true);
    }
    destroy() {
        if (!this._initialised) {
            return;
        }
        this._broadcastDisposer?.();
        this._broadcastDisposer = undefined;
        document.removeEventListener('mouseenter', this.handleMouseEnter, true);
        document.removeEventListener('mouseleave', this.handleMouseLeave, true);
        document.removeEventListener('click', this.handleClick, true);
        document.removeEventListener('touchstart', this.handleTouchStart, true);
        document.removeEventListener('touchend', this.handleTouchEnd, true);
        document.removeEventListener('touchcancel', this.handleTouchEnd, true);
        document.removeEventListener('touchmove', this.handleTouchMove, true);
        this._initialised = false;
    }
    setSentence(element, sentence) {
        this._sentenceMap.set(element, sentence);
    }
    getSentence(element) {
        return this._sentenceMap.get(element);
    }
    findWordElement(event) {
        const target = event.target;
        return target.closest?.('.jiten-word[wordId]');
    }
    isGhostMouseEvent() {
        return Date.now() - this._lastTouchTime < GHOST_MOUSE_WINDOW;
    }
    clearLongPress() {
        if (this._longPressTimer) {
            clearTimeout(this._longPressTimer);
            this._longPressTimer = null;
        }
        this._longPressTarget = null;
    }
}
WordEventDelegator._instance = null;


/***/ }),
/* 49 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getAdjacentWordElements: () => (/* binding */ getAdjacentWordElements),
/* harmony export */   getTextWithoutFurigana: () => (/* binding */ getTextWithoutFurigana),
/* harmony export */   getWordSurfaceForm: () => (/* binding */ getWordSurfaceForm)
/* harmony export */ });
const getAdjacentWordElements = (element) => {
    const wordId = element.getAttribute('wordId');
    const readingIndex = element.getAttribute('readingIndex');
    if (!wordId) {
        return [element];
    }
    const isSameWord = (candidate) => candidate.getAttribute('wordId') === wordId &&
        candidate.getAttribute('readingIndex') === readingIndex;
    const elements = [element];
    let prev = element.previousElementSibling;
    while (prev) {
        if (isSameWord(prev)) {
            elements.unshift(prev);
            prev = prev.previousElementSibling;
        }
        else if (!prev.hasAttribute('wordId')) {
            prev = prev.previousElementSibling;
        }
        else {
            break;
        }
    }
    let next = element.nextElementSibling;
    while (next) {
        if (isSameWord(next)) {
            elements.push(next);
            next = next.nextElementSibling;
        }
        else if (!next.hasAttribute('wordId')) {
            next = next.nextElementSibling;
        }
        else {
            break;
        }
    }
    return elements;
};
const getTextWithoutFurigana = (element) => {
    let text = '';
    for (const node of element.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
            text += node.textContent;
        }
        else if (node instanceof HTMLElement && node.tagName !== 'RT') {
            text += getTextWithoutFurigana(node);
        }
    }
    return text;
};
const surfaceFormCache = new WeakMap();
const getWordSurfaceForm = (element) => {
    const cached = surfaceFormCache.get(element);
    if (cached !== undefined) {
        return cached;
    }
    const surfaceForm = getAdjacentWordElements(element).map(getTextWithoutFurigana).join('');
    surfaceFormCache.set(element, surfaceForm);
    return surfaceForm;
};


/***/ }),
/* 50 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AutomaticParser: () => (/* binding */ AutomaticParser)
/* harmony export */ });
/* harmony import */ var _shared_debug__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(51);
/* harmony import */ var _shared_extension_get_parsing_paused__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(52);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(32);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(7);
/* harmony import */ var _base_parser__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(53);





class AutomaticParser extends _base_parser__WEBPACK_IMPORTED_MODULE_4__.BaseParser {
    constructor(meta) {
        super(meta);
        this._disposers.push((0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_2__.onBroadcastMessage)('parsingPaused', (paused) => {
            if (paused) {
                this.disconnectObservers();
            }
            else {
                this.reconnectObservers();
            }
        }));
        setTimeout(() => {
            void (0,_shared_extension_get_parsing_paused__WEBPACK_IMPORTED_MODULE_1__.getParsingPaused)().then((paused) => {
                if (paused) {
                    (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('AutomaticParser: Parsing is paused, skipping setup');
                    return;
                }
                this.startParsing();
            });
        }, 1);
    }
    destroy() {
        this.disconnectObservers();
        super.destroy();
    }
    startParsing() {
        if (this._destroyed) {
            return;
        }
        if (this._meta.parseVisibleObserver) {
            (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('AutomaticParser: Setting up visible observer', this._meta.parseVisibleObserver);
            this.setupVisibleObserver();
        }
        if (this._meta.addedObserver) {
            (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('AutomaticParser: Setting up added observer', this._meta.addedObserver);
            this.setupAddedObserver();
        }
        if (this._meta.parse) {
            (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('AutomaticParser: Parsing page with parse function', this._meta.parse);
            this.parsePage();
        }
        this.init();
    }
    disconnectObservers() {
        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('AutomaticParser: Disconnecting observers due to pause');
        this._visibleObserver?.disconnect();
        this._addedObserver?.disconnect();
        if (this._lazyDetectTimer !== undefined) {
            clearTimeout(this._lazyDetectTimer);
            this._lazyDetectTimer = undefined;
        }
    }
    reconnectObservers() {
        if (this._destroyed) {
            return;
        }
        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('AutomaticParser: Reconnecting observers after unpause');
        this.startParsing();
    }
    init() {
    }
    setupVisibleObserver() {
        let filter;
        if (typeof this._meta.parseVisibleObserver === 'object') {
            const obs = this._meta.parseVisibleObserver;
            const { include = '', exclude = '' } = obs;
            const isInclude = include?.length > 0;
            const isExclude = exclude?.length > 0;
            filter = (node) => {
                if (node instanceof Text) {
                    return true;
                }
                if (isInclude && !node.matches(include)) {
                    return false;
                }
                if (isExclude && node.matches(exclude)) {
                    return false;
                }
                return true;
            };
        }
        this._visibleObserver = this.getParseVisibleObserver(filter ?? this.filter);
    }
    setupAddedObserver() {
        if (this._meta.addedObserver.lazy) {
            this.pollForLazyTarget();
            return;
        }
        this.installFullAddedObserver();
    }
    addedObserverCallback(nodes) {
        if (!this._visibleObserver) {
            return this.parseNodes(nodes, this.filter);
        }
        nodes.forEach((node) => this._visibleObserver?.observe(node));
    }
    removedObserverCallback(nodes) {
        nodes.forEach((node) => {
            _integration_registry__WEBPACK_IMPORTED_MODULE_3__.Registry.sentenceManager.dismissContainer(node);
        });
        if (!this._visibleObserver) {
            return;
        }
        nodes.forEach((node) => this._visibleObserver?.unobserve(node));
    }
    installFullAddedObserver() {
        this._addedObserver = this.getAddedObserver(this._meta.addedObserver.observeFrom ?? 'body', this._meta.addedObserver.notifyFor, this._meta.addedObserver.checkNested, this._meta.addedObserver.config ?? { childList: true, subtree: true }, (nodes) => this.addedObserverCallback(nodes), (nodes) => this.removedObserverCallback(nodes));
    }
    pollForLazyTarget() {
        const selector = this._meta.addedObserver.notifyFor;
        const check = () => {
            if (this._destroyed) {
                return;
            }
            const found = document.querySelector(selector);
            if (found) {
                (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('AutomaticParser: Lazy target detected, installing full observer');
                this._lazyDetectTimer = undefined;
                this.installFullAddedObserver();
                return;
            }
            this._lazyDetectTimer = setTimeout(check, 2000);
        };
        check();
    }
}


/***/ }),
/* 51 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   debug: () => (/* binding */ debug)
/* harmony export */ });
/* harmony import */ var _configuration_profile_constants__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(29);
/* harmony import */ var _configuration_profiles_state__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(30);
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];


const DEBUG_SETTING_KEY = 'enableDebugMode';
let debugEnabled = undefined;
let debugStorageKey = undefined;
const bufferedDebugMessages = [];
const toFlag = (value) => value === true || value === 'true';
const resolveDebugState = async () => {
    debugStorageKey = (0,_configuration_profile_constants__WEBPACK_IMPORTED_MODULE_0__.getProfileKey)(await (0,_configuration_profiles_state__WEBPACK_IMPORTED_MODULE_1__.getActiveProfileId)(), DEBUG_SETTING_KEY);
    const result = await chrome.storage.local.get(debugStorageKey);
    debugEnabled = toFlag(result[debugStorageKey]);
    drainBufferedDebugMessages();
};
chrome.storage.local.onChanged.addListener((changes) => {
    if (changes[_configuration_profile_constants__WEBPACK_IMPORTED_MODULE_0__.PROFILES_STATE_KEY]) {
        void resolveDebugState();
        return;
    }
    const change = debugStorageKey ? changes[debugStorageKey] : undefined;
    if (change) {
        debugEnabled = toFlag(change.newValue);
        drainBufferedDebugMessages();
    }
});
void resolveDebugState();
const debug = (message, ...optionalParams) => {
    if (debugEnabled === undefined) {
        bufferedDebugMessages.push([message, ...optionalParams]);
        return;
    }
    if (!debugEnabled) {
        return;
    }
    console.log(`[DEBUG] ${message}`, ...optionalParams);
};
const drainBufferedDebugMessages = () => {
    if (debugEnabled === undefined || debugEnabled === false) {
        return;
    }
    for (const [message, ...optionalParams] of bufferedDebugMessages) {
        console.log(`[DEBUG] ${message}`, ...optionalParams);
    }
    bufferedDebugMessages.length = 0;
};


/***/ }),
/* 52 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getParsingPaused: () => (/* binding */ getParsingPaused)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const getParsingPaused = async () => {
    const result = await chrome.storage.local.get('parsingPaused');
    return result.parsingPaused ?? false;
};


/***/ }),
/* 53 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BaseParser: () => (/* binding */ BaseParser)
/* harmony export */ });
/* harmony import */ var _shared_debug__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(51);
/* harmony import */ var _shared_extension_get_style_url__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(11);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7);
/* harmony import */ var _text_highlighter_apply_word_styles__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(54);




class BaseParser {
    get root() {
        const { parse } = this._meta;
        return parse ? document.querySelector(parse) : document.body;
    }
    get filter() {
        const { filter } = this._meta;
        return filter
            ? (node) => {
                if (node instanceof Element && node.matches(filter)) {
                    return false;
                }
                return true;
            }
            : () => true;
    }
    constructor(_meta) {
        this._meta = _meta;
        this._destroyed = false;
        this._hasInjectedClass = false;
        this._nodeRemovalObservers = [];
        this._disposers = [];
    }
    destroy() {
        this._destroyed = true;
        this._nodeRemovalObservers.forEach((observer) => observer.disconnect());
        this._nodeRemovalObservers = [];
        this._disposers.forEach((dispose) => dispose());
        this._disposers = [];
    }
    parseSelection() {
        const selection = window.getSelection();
        const range = selection.getRangeAt(0);
        this.parseNode(range.commonAncestorContainer, (node) => range.intersectsNode(node) && this.filter(node));
    }
    parsePage() {
        const { root } = this;
        if (!root) {
            (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('parsePage: No root element found, aborting parsing');
            return;
        }
        this.parseNode(root, this.filter);
    }
    parseNode(node, filter) {
        this.parseNodes([node], filter);
    }
    parseNodes(nodes, filter) {
        if (this._destroyed) {
            return;
        }
        this.installAppStyles();
        const { batchController } = _integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry;
        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('parseNodes called with nodes:', nodes, 'filter:', filter);
        batchController.registerNodes(nodes, {
            filter,
            collapseWhitespace: this._meta.collapseWhitespace,
        });
        batchController.parseBatches();
    }
    getAddedObserver(observeFrom, notifyFor, checkNested, config, onAdded, onRemoved) {
        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('getAddedObserver', { observeFrom, notifyFor, config });
        const observeTargets = Array.isArray(observeFrom) ? observeFrom : [observeFrom];
        let root;
        while (observeTargets.length && !root) {
            root = document.querySelector(observeTargets.shift());
        }
        const initialNodes = Array.from(root?.querySelectorAll(notifyFor) ?? []);
        if (initialNodes.length) {
            (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('getAddedObserver: Initial nodes found:', initialNodes);
            onAdded(initialNodes);
            this.watchForNodeRemove(initialNodes, onRemoved);
        }
        const observer = new MutationObserver((mutations) => {
            const isAffectedNode = (node, mode) => {
                if (node instanceof HTMLElement) {
                    const isBreaderToken = node.matches('.jiten-word');
                    if (isBreaderToken) {
                        return false;
                    }
                    if (node.matches(notifyFor)) {
                        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)(`getAddedObserver: Node ${mode}, matches notifyFor -> validate:`, node);
                        return true;
                    }
                    if (!checkNested) {
                        return false;
                    }
                    if (node.matches(checkNested) && node.querySelector(notifyFor)) {
                        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)(`getAddedObserver: Node ${mode}, matches checkNested and contains notifyFor -> validate:`, node);
                        return true;
                    }
                    return false;
                }
                return false;
            };
            const childList = mutations.filter((mutation) => mutation.type === 'childList');
            const addedNodes = childList
                .map((mutation) => Array.from(mutation.addedNodes))
                .flat()
                .filter((node) => isAffectedNode(node, 'added'));
            if (addedNodes.length) {
                const relevantNodes = !checkNested
                    ? addedNodes
                    : addedNodes.flatMap((node) => {
                        if (node.matches(notifyFor)) {
                            return node;
                        }
                        return Array.from(node.querySelectorAll(notifyFor));
                    });
                (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('getAddedObserver: Matching nodes added:', relevantNodes);
                onAdded(relevantNodes);
            }
            const removedNodes = childList
                .map((mutation) => Array.from(mutation.removedNodes))
                .flat()
                .filter((node) => isAffectedNode(node, 'removed'));
            if (removedNodes.length && onRemoved) {
                (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('getAddedObserver: Matching nodes removed:', removedNodes);
                onRemoved(removedNodes);
            }
        });
        if (root) {
            (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('getAddedObserver: Observing root:', root, 'with config:', config);
            observer.observe(root, config);
        }
        return observer;
    }
    watchForNodeRemove(nodes, onRemoved) {
        nodes.forEach((node) => {
            const observer = new MutationObserver((mutations) => {
                mutations.forEach((mutation) => {
                    mutation.removedNodes.forEach((removed) => {
                        if (removed === node) {
                            onRemoved([node]);
                            observer.disconnect();
                            this._nodeRemovalObservers = this._nodeRemovalObservers.filter((o) => o !== observer);
                        }
                    });
                });
            });
            if (node.parentNode) {
                observer.observe(node.parentNode, { childList: true });
                this._nodeRemovalObservers.push(observer);
            }
        });
    }
    getVisibleObserver(onEnter, onExit) {
        return new IntersectionObserver((entries) => {
            const withItems = (intersecting, cb) => {
                const elements = entries
                    .filter((entry) => entry.isIntersecting === intersecting)
                    .map((entry) => entry.target);
                if (elements.length) {
                    cb(elements);
                }
            };
            withItems(false, onExit);
            withItems(true, onEnter);
        }, {
            rootMargin: '50% 50% 50% 50%',
        });
    }
    getParseVisibleObserver(filter) {
        const observer = this.getVisibleObserver((elements) => this.visibleObserverOnEnter(elements, observer, filter), (elements) => this.visibleObserverOnExit(elements, observer));
        return observer;
    }
    visibleObserverOnEnter(elements, observer, filter) {
        const { batchController } = _integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry;
        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('visibleObserverOnEnter', elements);
        this.installAppStyles();
        batchController.registerNodes(elements, {
            filter,
            onEmpty: (e) => e instanceof Element && observer.unobserve(e),
            getParagraphsFn: this.getParagraphsFn,
            collapseWhitespace: this._meta.collapseWhitespace,
        });
        batchController.parseBatches();
    }
    visibleObserverOnExit(elements, _observer) {
        const { batchController } = _integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry;
        (0,_shared_debug__WEBPACK_IMPORTED_MODULE_0__.debug)('visibleObserverOnExit', elements);
        elements.forEach((node) => batchController.dismissNode(node));
    }
    installAppStyles() {
        if (!this._hasInjectedClass) {
            this._hasInjectedClass = true;
            const parserClass = this._meta.parserClass ?? this.pascalCaseToKebabCase(this.constructor.name);
            document.body.classList.add(parserClass);
            if (this._meta.css) {
                const style = document.createElement('style');
                style.textContent = this._meta.css;
                document.head.appendChild(style);
            }
        }
        if (!document.querySelector('link[data-jiten-style="word"]')) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = (0,_shared_extension_get_style_url__WEBPACK_IMPORTED_MODULE_1__.getStyleUrl)('word');
            link.setAttribute('data-jiten-style', 'word');
            document.head.appendChild(link);
        }
        if (!(0,_text_highlighter_apply_word_styles__WEBPACK_IMPORTED_MODULE_3__.hasWordStyles)()) {
            void (0,_text_highlighter_apply_word_styles__WEBPACK_IMPORTED_MODULE_3__.applyWordStyles)();
        }
    }
    pascalCaseToKebabCase(str) {
        return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    }
}


/***/ }),
/* 54 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   applyWordStyles: () => (/* binding */ applyWordStyles),
/* harmony export */   ensureWordStyles: () => (/* binding */ ensureWordStyles),
/* harmony export */   hasWordStyles: () => (/* binding */ hasWordStyles)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_extension_get_style_url__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(11);
/* harmony import */ var _shared_theme_get_theme_css_vars__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(55);
/* harmony import */ var _shared_word_style_generate_css__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(56);




const STYLE_SELECTOR = 'style[data-jiten-style="word-dynamic"]';
const applyWordStyles = async () => {
    const themeVars = await (0,_shared_theme_get_theme_css_vars__WEBPACK_IMPORTED_MODULE_2__.getThemeCssVars)();
    const wordStyleConfig = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('wordStyleConfig');
    const generatedCSS = (0,_shared_word_style_generate_css__WEBPACK_IMPORTED_MODULE_3__.generateWordStyleCSS)(wordStyleConfig);
    const customWordCSS = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('customWordCSS');
    let style = document.head.querySelector(STYLE_SELECTOR);
    if (!style) {
        style = document.createElement('style');
        style.setAttribute('data-jiten-style', 'word-dynamic');
        document.head.appendChild(style);
    }
    style.textContent = `${themeVars}\n${generatedCSS}\n${customWordCSS}`;
};
const hasWordStyles = () => !!document.head.querySelector(STYLE_SELECTOR);
const ensureWordStyles = async () => {
    if (!document.querySelector('link[data-jiten-style="word"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = (0,_shared_extension_get_style_url__WEBPACK_IMPORTED_MODULE_1__.getStyleUrl)('word');
        link.setAttribute('data-jiten-style', 'word');
        document.head.appendChild(link);
    }
    if (!hasWordStyles()) {
        await applyWordStyles();
    }
};


/***/ }),
/* 55 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getThemeCssVars: () => (/* binding */ getThemeCssVars)
/* harmony export */ });
/* harmony import */ var _configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);

const getThemeCssVars = async () => {
    const bg = await (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('themeBgColour');
    const accent = await (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('themeAccentColour');
    return `:root, :host { --jiten-bg: ${bg}; --jiten-accent: ${accent}; }`;
};


/***/ }),
/* 56 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   generateInlineStyles: () => (/* binding */ generateInlineStyles),
/* harmony export */   generateWordStyleCSS: () => (/* binding */ generateWordStyleCSS)
/* harmony export */ });
function hexToRgb(hex) {
    const cleaned = hex.replace('#', '');
    let r, g, b;
    if (cleaned.length === 3) {
        r = parseInt(cleaned[0] + cleaned[0], 16);
        g = parseInt(cleaned[1] + cleaned[1], 16);
        b = parseInt(cleaned[2] + cleaned[2], 16);
    }
    else if (cleaned.length >= 6) {
        r = parseInt(cleaned.substring(0, 2), 16);
        g = parseInt(cleaned.substring(2, 4), 16);
        b = parseInt(cleaned.substring(4, 6), 16);
    }
    else {
        return null;
    }
    return { r, g, b };
}
const DASH_PATTERNS = {
    solid: () => [9999, 0],
    wavy: () => [9999, 0],
    dotted: (thickness) => [thickness, thickness],
    dashed: (thickness) => [thickness * 3, thickness * 2],
};
function generateEffectCSS(effects) {
    const normal = [];
    const hover = [];
    const furiNormal = [];
    const furiHover = [];
    const shadows = [];
    let hasHoverTransitions = false;
    for (const effect of effects) {
        switch (effect.type) {
            case 'text-colour':
                normal.push(`color: ${effect.colour} !important;`);
                normal.push(`-webkit-text-fill-color: ${effect.colour} !important;`);
                break;
            case 'background': {
                const rgb = hexToRgb(effect.colour);
                if (rgb) {
                    normal.push(`background-color: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${effect.opacity}) !important;`);
                }
                break;
            }
            case 'underline': {
                normal.push(`text-decoration: underline ${effect.style} ${effect.colour} !important;`);
                normal.push(`text-decoration-thickness: ${effect.thickness}px !important;`);
                normal.push('text-underline-position: under left !important;');
                const [on, off] = DASH_PATTERNS[effect.style](effect.thickness);
                normal.push(`--jiten-underline-colour: ${effect.colour};`);
                normal.push(`--jiten-underline-thickness: ${effect.thickness}px;`);
                normal.push(`--jiten-underline-on: ${on}px;`);
                normal.push(`--jiten-underline-off: ${off}px;`);
                break;
            }
            case 'border':
                normal.push(`border: ${effect.width}px ${effect.style} ${effect.colour} !important;`);
                normal.push(`border-radius: ${effect.radius}px !important;`);
                break;
            case 'shadow':
                shadows.push(`${effect.offsetX}px ${effect.offsetY}px ${effect.blur}px ${effect.colour}`);
                break;
            case 'blur':
                normal.push(`filter: blur(${effect.radius}px) !important;`);
                if (effect.hoverOnly) {
                    hover.push('filter: none !important;');
                    hasHoverTransitions = true;
                }
                break;
            case 'opacity':
                normal.push(`opacity: ${effect.value} !important;`);
                if (effect.hoverOnly) {
                    hover.push('opacity: 1 !important;');
                    hasHoverTransitions = true;
                }
                break;
            case 'font-weight':
                normal.push(`font-weight: ${effect.value} !important;`);
                break;
            case 'font-style':
                normal.push(`font-style: ${effect.value} !important;`);
                break;
            case 'furigana':
                if (effect.hoverOnly) {
                    furiNormal.push('visibility: hidden !important;');
                    furiHover.push('visibility: visible !important;');
                }
                else {
                    furiNormal.push('display: none !important;');
                }
                break;
        }
    }
    if (shadows.length) {
        normal.push(`text-shadow: ${shadows.join(', ')} !important;`);
    }
    if (hasHoverTransitions) {
        const transitions = [];
        if (effects.some((e) => e.type === 'blur' && e.hoverOnly)) {
            transitions.push('filter 0.3s ease-in-out');
        }
        if (effects.some((e) => e.type === 'opacity' && e.hoverOnly)) {
            transitions.push('opacity 0.3s ease-in-out');
        }
        normal.push(`transition: ${transitions.join(', ')} !important;`);
    }
    return { normal, hover, furiNormal, furiHover };
}
function generateWordStyleCSS(config) {
    const lines = [];
    let iPlusOneStyle;
    for (const [state, stateStyle] of Object.entries(config.states)) {
        if (!stateStyle?.effects?.length) {
            continue;
        }
        if (state === 'i-plus-one') {
            iPlusOneStyle = stateStyle;
            continue;
        }
        const { normal, hover, furiNormal, furiHover } = generateEffectCSS(stateStyle.effects);
        if (normal.length) {
            lines.push(`.jiten-word.${state} {`);
            for (const decl of normal) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
        if (hover.length) {
            lines.push(`.jiten-word.${state}:hover {`);
            for (const decl of hover) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
        if (furiNormal.length) {
            lines.push(`.jiten-word.${state} rt.jiten-furi {`);
            for (const decl of furiNormal) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
        if (furiHover.length) {
            lines.push(`.jiten-word.${state}:hover rt.jiten-furi {`);
            for (const decl of furiHover) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
    }
    if (iPlusOneStyle?.effects?.length) {
        const { normal, hover, furiNormal, furiHover } = generateEffectCSS(iPlusOneStyle.effects);
        if (normal.length) {
            lines.push('.jiten-word.i-plus-one {');
            for (const decl of normal) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
        if (hover.length) {
            lines.push('.jiten-word.i-plus-one:hover {');
            for (const decl of hover) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
        if (furiNormal.length) {
            lines.push('.jiten-word.i-plus-one rt.jiten-furi {');
            for (const decl of furiNormal) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
        if (furiHover.length) {
            lines.push('.jiten-word.i-plus-one:hover rt.jiten-furi {');
            for (const decl of furiHover) {
                lines.push(`  ${decl}`);
            }
            lines.push('}');
        }
    }
    return lines.join('\n');
}
function generateInlineStyles(effects) {
    if (!effects?.length) {
        return '';
    }
    const { normal } = generateEffectCSS(effects);
    return normal.map((decl) => decl.replace(/ !important/g, '')).join(' ');
}


/***/ }),
/* 57 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PopupManager: () => (/* binding */ PopupManager)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(32);
/* harmony import */ var _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(58);
/* harmony import */ var _integration_page_events__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(23);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(7);
/* harmony import */ var _integration_word_surface_form__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(49);
/* harmony import */ var _actions_grading_actions__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(60);
/* harmony import */ var _actions_grading_controller__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(62);
/* harmony import */ var _actions_mining_actions__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(69);
/* harmony import */ var _actions_mining_controller__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(71);
/* harmony import */ var _actions_rotation_actions__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(72);
/* harmony import */ var _actions_rotation_controller__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(73);
/* harmony import */ var _popup__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(74);













class PopupManager {
    constructor() {
        this._keyManager = new _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_2__.KeybindManager(['showPopupKey', 'showAdvancedDialogKey']);
        this._miningController = new _actions_mining_controller__WEBPACK_IMPORTED_MODULE_9__.MiningController();
        this._rotationController = new _actions_rotation_controller__WEBPACK_IMPORTED_MODULE_11__.RotationController();
        this._gradingController = new _actions_grading_controller__WEBPACK_IMPORTED_MODULE_7__.GradingController();
        this._miningActions = new _actions_mining_actions__WEBPACK_IMPORTED_MODULE_8__.MiningActions(this._miningController);
        this._rotationActions = new _actions_rotation_actions__WEBPACK_IMPORTED_MODULE_10__.RotationActions(this._rotationController);
        this._gradingActions = new _actions_grading_actions__WEBPACK_IMPORTED_MODULE_6__.GradingActions(this._gradingController);
        this._popup = new _popup__WEBPACK_IMPORTED_MODULE_12__.Popup(this._miningController, this._rotationController, this._gradingController);
        this._lastTapTime = 0;
        this._lastTapTarget = null;
        this._observer = new MutationObserver((mutations) => {
            for (const mutation of mutations) {
                for (const node of mutation.removedNodes) {
                    if (node === this._currentHover || node.contains(this._currentHover)) {
                        this._observer.disconnect();
                        this._popup.hide();
                        return;
                    }
                }
            }
        });
        (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__.onBroadcastMessage)('configurationUpdated', async () => {
            this._showPopupOnHover = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showPopupOnHover');
            this._touchscreenSupport = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('touchscreenSupport');
            this._touchscreenDoubleTap = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('touchscreenDoubleTap');
        }, true);
        _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.events.on('showPopupKey', () => this.handlePopup(true));
        _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.events.on('showAdvancedDialogKey', () => this.handleAdvancedDialog());
    }
    enter(element, sentence) {
        this._currentHover = element;
        this._currentSentence = sentence;
        this._keyManager.activate();
        this._miningActions.activate(this._currentHover, sentence);
        this._rotationActions.activate(this._currentHover);
        this._gradingActions.activate(this._currentHover, sentence);
        this.emitActiveWord(element, sentence, 'hover');
        if (this._showPopupOnHover) {
            this.handlePopup(false);
        }
    }
    touch(element, event, sentence) {
        if (!this._touchscreenSupport || !element || _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.skipTouchEvents) {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        if (this._touchscreenDoubleTap) {
            const now = Date.now();
            const isDoubleTap = this._lastTapTarget === element && now - this._lastTapTime < 300;
            this._lastTapTime = now;
            this._lastTapTarget = element;
            if (!isDoubleTap) {
                return;
            }
        }
        this.activateAndShow(element, sentence, 'click');
    }
    longPress(element, sentence) {
        if (!this._touchscreenSupport || !element || _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.skipTouchEvents) {
            return;
        }
        this.activateAndShow(element, sentence, 'long-press');
    }
    leave() {
        this._currentHover = undefined;
        this._currentSentence = undefined;
        _integration_page_events__WEBPACK_IMPORTED_MODULE_3__.pageEvents.clearActiveWord();
        this._observer.disconnect();
        this._keyManager.deactivate();
        this._miningActions.deactivate();
        this._rotationActions.deactivate();
        this._gradingActions.deactivate();
        this._popup.initHide();
    }
    activateAndShow(element, sentence, trigger) {
        this._currentHover = element;
        this._currentSentence = sentence;
        this._keyManager.activate();
        this._miningActions.activate(this._currentHover, sentence);
        this._rotationActions.activate(this._currentHover);
        this._gradingActions.activate(this._currentHover, sentence);
        this.emitActiveWord(element, sentence, trigger);
        this.handlePopup(true);
    }
    emitActiveWord(element, sentence, trigger) {
        if (!_integration_page_events__WEBPACK_IMPORTED_MODULE_3__.pageEvents.enabled) {
            return;
        }
        const card = _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.getCardFromElement(element);
        if (card) {
            _integration_page_events__WEBPACK_IMPORTED_MODULE_3__.pageEvents.activeWordChanged(card, trigger, (0,_integration_word_surface_form__WEBPACK_IMPORTED_MODULE_5__.getWordSurfaceForm)(element) || undefined, sentence);
        }
    }
    handlePopup(explicit) {
        if (!this._currentHover) {
            return;
        }
        this._popup.show(this._currentHover, this._currentSentence, explicit);
        this._observer.disconnect();
        if (this._currentHover.parentElement) {
            this._observer.observe(this._currentHover.parentElement, { childList: true });
        }
    }
    handleAdvancedDialog() {
    }
}


/***/ }),
/* 58 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   KeybindManager: () => (/* binding */ KeybindManager)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(32);
/* harmony import */ var _no_focus_trigger__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(59);
/* harmony import */ var _registry__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(7);




class KeybindManager {
    constructor(_events, extraListeners, _gate) {
        this._events = _events;
        this._gate = _gate;
        this._keyMap = {};
        this._sortedKeylist = [];
        this._downListener = this.handleKeydown.bind(this);
        this._upListener = this.handleKeyUp.bind(this);
        this._broadcastDisposer = (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__.onBroadcastMessage)('configurationUpdated', () => this.buildKeyMap(), true);
        this._keydown = extraListeners?.keydown;
        this._keyup = extraListeners?.keyup;
    }
    addKeys(keys, skipBuild = false) {
        this._events = [...new Set([...this._events, ...keys])];
        if (!skipBuild) {
            return this.buildKeyMap();
        }
    }
    removeKeys(keys, skipBuild = false) {
        this._events = this._events.filter((key) => !keys.includes(key));
        if (!skipBuild) {
            return this.buildKeyMap();
        }
    }
    activate() {
        _no_focus_trigger__WEBPACK_IMPORTED_MODULE_2__.NoFocusTrigger.get().register(this, this._downListener);
        window.addEventListener('keydown', this._downListener);
        window.addEventListener('mousedown', this._downListener);
        window.addEventListener('keyup', this._upListener);
        window.addEventListener('mouseup', this._upListener);
    }
    deactivate() {
        _no_focus_trigger__WEBPACK_IMPORTED_MODULE_2__.NoFocusTrigger.get().unregister(this);
        window.removeEventListener('keydown', this._downListener);
        window.removeEventListener('mousedown', this._downListener);
        window.removeEventListener('keyup', this._upListener);
        window.removeEventListener('mouseup', this._upListener);
    }
    destroy() {
        this.deactivate();
        this._broadcastDisposer();
    }
    async buildKeyMap() {
        this._keyMap = {};
        this._sortedKeylist = [];
        for (const key of this._events) {
            const raw = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)(key);
            const value = (Array.isArray(raw) ? raw.filter((v) => v?.code) : raw.code ? [raw] : null);
            if (value?.length) {
                this._keyMap[key] = value;
            }
        }
        this._sortedKeylist = Object.entries(this._keyMap)
            .map(([key, val]) => val.map((v) => ({ key, val: v })))
            .flat()
            .sort((l, r) => {
            if (l.val.modifiers.length !== r.val.modifiers.length) {
                return r.val.modifiers.length - l.val.modifiers.length;
            }
            return l.val.code.localeCompare(r.val.code);
        });
    }
    handleKeydown(e) {
        const { events } = _registry__WEBPACK_IMPORTED_MODULE_3__.Registry;
        if (this.shouldCancel()) {
            return;
        }
        events.emit('keydown', e);
        this._keydown?.(e);
        const keybind = this.getActiveKeybind(e);
        if (keybind && (!this._gate || this._gate())) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            events.emit(keybind, e);
        }
    }
    handleKeyUp(e) {
        const { events } = _registry__WEBPACK_IMPORTED_MODULE_3__.Registry;
        if (this.shouldCancel()) {
            return;
        }
        events.emit('keyup', e);
        this._keyup?.(e);
        const keybind = this.getActiveKeybind(e);
        if (keybind && (!this._gate || this._gate())) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            events.emit(`${keybind}Released`, e);
        }
    }
    shouldCancel() {
        return ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName ?? '');
    }
    getActiveKeybind(e) {
        return this._sortedKeylist.find(({ val }) => this.checkKeybind(val, e))?.key;
    }
    checkKeybind(keybind, event) {
        if (!keybind) {
            return false;
        }
        if (event instanceof MouseEvent && event.type === 'mousemove') {
            return this.checkMoveEvent(keybind, event);
        }
        const code = event instanceof KeyboardEvent ? event.code : `Mouse${event.button}`;
        return code === keybind.code && keybind.modifiers.every((name) => event.getModifierState(name));
    }
    checkMoveEvent(keybind, event) {
        const modifierMap = {
            ShiftLeft: 'Shift',
            ShiftRight: 'Shift',
            ControlLeft: 'Control',
            ControlRight: 'Control',
            AltLeft: 'Alt',
            AltRight: 'Alt',
        };
        const required = [...keybind.modifiers, modifierMap[keybind.code] ?? keybind.code].filter(Boolean);
        return required.length > 0 && required.every((name) => event.getModifierState(name));
    }
}


/***/ }),
/* 59 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   NoFocusTrigger: () => (/* binding */ NoFocusTrigger)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(32);


class NoFocusTrigger {
    constructor() {
        this._touchscreenSupport = false;
        this._activeKeybindManagers = new Map();
    }
    static get() {
        if (!this._instance) {
            this._instance = new NoFocusTrigger();
        }
        return this._instance;
    }
    install() {
        const onMouseMove = (e) => this.onMouseMove(e);
        this.installEvents(onMouseMove);
    }
    register(keybindManager, e) {
        this._activeKeybindManagers.set(keybindManager, e);
    }
    unregister(keybindManager) {
        this._activeKeybindManagers.delete(keybindManager);
    }
    installEvents(handler) {
        let hasEvent = false;
        window.addEventListener('blur', () => {
            if (this._touchscreenSupport) {
                return;
            }
            document.addEventListener('mousemove', handler);
            hasEvent = true;
        });
        window.addEventListener('focus', () => {
            document.removeEventListener('mousemove', handler);
            hasEvent = false;
        });
        (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__.onBroadcastMessage)('configurationUpdated', async () => {
            this._touchscreenSupport = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('touchscreenSupport');
            if (this._touchscreenSupport) {
                document.removeEventListener('mousemove', handler);
                hasEvent = false;
                return;
            }
            if (hasEvent || document.hasFocus()) {
                return;
            }
            document.addEventListener('mousemove', handler);
            hasEvent = true;
        }, true);
    }
    onMouseMove(e) {
        if (document.hasFocus()) {
            return;
        }
        const currentModifierStates = [
            e.getModifierState('Control'),
            e.getModifierState('Shift'),
            e.getModifierState('Alt'),
        ];
        if (currentModifierStates.includes(true)) {
            for (const handler of this._activeKeybindManagers.values()) {
                handler(e);
            }
        }
    }
}
NoFocusTrigger._instance = null;


/***/ }),
/* 60 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GradingActions: () => (/* binding */ GradingActions)
/* harmony export */ });
/* harmony import */ var _shared_format_sentence__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(61);
/* harmony import */ var _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(58);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7);
/* harmony import */ var _integration_word_surface_form__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(49);




class GradingActions {
    constructor(_controller) {
        this._controller = _controller;
        this._keyManager = new _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_1__.KeybindManager([
            'jitenReviewNothing',
            'jitenReviewSomething',
            'jitenReviewHard',
            'jitenReviewOkay',
            'jitenReviewEasy',
            'jitenReviewFail',
            'jitenReviewPass',
        ]);
        const { events } = _integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry;
        events.on('jitenReviewNothing', () => this.reviewCard('again'));
        events.on('jitenReviewSomething', () => this.reviewCard('again'));
        events.on('jitenReviewHard', () => this.reviewCard('hard'));
        events.on('jitenReviewOkay', () => this.reviewCard('good'));
        events.on('jitenReviewEasy', () => this.reviewCard('easy'));
        events.on('jitenReviewFail', () => this.reviewCard('again'));
        events.on('jitenReviewPass', () => this.reviewCard('good'));
    }
    activate(context, sentence) {
        this._card = _integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.getCardFromElement(context);
        this._sentence = sentence;
        this._surfaceForm = (0,_integration_word_surface_form__WEBPACK_IMPORTED_MODULE_3__.getWordSurfaceForm)(context) || undefined;
        this._keyManager.activate();
    }
    deactivate() {
        this._card = undefined;
        this._sentence = undefined;
        this._surfaceForm = undefined;
        this._keyManager.deactivate();
    }
    reviewCard(rating) {
        if (!this._card) {
            return;
        }
        const sentence = this._sentence && this._surfaceForm
            ? (0,_shared_format_sentence__WEBPACK_IMPORTED_MODULE_0__.formatSentenceWithMarkers)(this._sentence, this._surfaceForm)
            : undefined;
        this._controller.gradeCard(this._card, rating, sentence, document.title);
    }
}


/***/ }),
/* 61 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   formatSentenceWithMarkers: () => (/* binding */ formatSentenceWithMarkers)
/* harmony export */ });
const MAX_SENTENCE_LENGTH = 150;
const MARKER_OVERHEAD = 4;
const formatSentenceWithMarkers = (sentence, surfaceForm) => {
    if (!sentence || !surfaceForm) {
        return undefined;
    }
    const index = sentence.indexOf(surfaceForm);
    if (index === -1) {
        return undefined;
    }
    const marked = sentence.slice(0, index) + `**${surfaceForm}**` + sentence.slice(index + surfaceForm.length);
    if (marked.length <= MAX_SENTENCE_LENGTH) {
        return marked;
    }
    const budget = MAX_SENTENCE_LENGTH - surfaceForm.length - MARKER_OVERHEAD;
    if (budget <= 0) {
        return undefined;
    }
    const before = sentence.slice(0, index);
    const after = sentence.slice(index + surfaceForm.length);
    const halfBudget = Math.floor(budget / 2);
    const trimmedBefore = before.length > halfBudget ? before.slice(-halfBudget) : before;
    const remainingBudget = budget - trimmedBefore.length;
    const trimmedAfter = after.length > remainingBudget ? after.slice(0, remainingBudget) : after;
    return trimmedBefore + `**${surfaceForm}**` + trimmedAfter;
};


/***/ }),
/* 62 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GradingController: () => (/* binding */ GradingController)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8);
/* harmony import */ var _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(63);
/* harmony import */ var _shared_messages_background_grade_card_command__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(64);
/* harmony import */ var _integration_page_events__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(23);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(7);
/* harmony import */ var _integration_review_cooldown__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(65);
/* harmony import */ var _base_controller__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(67);








const REGRADE_LOCK_MS = 1_000;
class GradingController extends _base_controller__WEBPACK_IMPORTED_MODULE_7__.BaseController {
    constructor() {
        super(...arguments);
        this._massReviewCooldownHours = 20;
        this._gradeLocks = new Set();
    }
    get gradingEnabled() {
        return !this._disableReviews;
    }
    get showActions() {
        return this._showActions && this.gradingEnabled;
    }
    getGradingActions() {
        return this._useTwoPointGrading ? ['again', 'good'] : ['again', 'hard', 'good', 'easy'];
    }
    gradeCard(card, rating, sentence, source) {
        if (!this.gradingEnabled ||
            card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.REDUNDANT) ||
            card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.SUSPENDED) ||
            !this.getGradingActions().includes(rating)) {
            return;
        }
        const { wordId, readingIndex } = card;
        const lockKey = `${wordId}:${readingIndex}`;
        if (this._gradeLocks.has(lockKey)) {
            return;
        }
        this._gradeLocks.add(lockKey);
        _integration_registry__WEBPACK_IMPORTED_MODULE_5__.Registry.markSessionTouched(wordId, readingIndex);
        void _integration_review_cooldown__WEBPACK_IMPORTED_MODULE_6__.ReviewCooldown.mark([{ wordId, readingIndex }], this._massReviewCooldownHours);
        new _shared_messages_background_grade_card_command__WEBPACK_IMPORTED_MODULE_3__.GradeCardCommand(wordId, readingIndex, rating)
            .call()
            .then(() => {
            _integration_page_events__WEBPACK_IMPORTED_MODULE_4__.pageEvents.reviewGraded(card, rating);
            const deckId = this.getAutoMineDeckId(card);
            if (deckId) {
                new _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_2__.AddToStudyDeckCommand(deckId, wordId, readingIndex, sentence, source).send(() => {
                    _integration_page_events__WEBPACK_IMPORTED_MODULE_4__.pageEvents.cardMined(card, deckId, sentence, source);
                    this.updateCardState(card);
                });
                return;
            }
            this.updateCardState(card);
        })
            .catch((error) => {
            console.error('[GradingController] grade failed:', error);
        })
            .finally(() => {
            setTimeout(() => this._gradeLocks.delete(lockKey), REGRADE_LOCK_MS);
        });
    }
    async applyConfiguration() {
        this._useTwoPointGrading = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenUseTwoGrades');
        this._disableReviews = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenDisableReviews');
        this._showActions = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showGradingActions');
        this._autoMineOnReview = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenAutoMineOnReview');
        this._studyDeckId = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenStudyDeckId');
        this._massReviewCooldownHours = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('massReviewCooldownHours');
    }
    getAutoMineDeckId(card) {
        if (!this._autoMineOnReview) {
            return 0;
        }
        const deckId = Number(this._studyDeckId);
        if (!deckId || card.deckIds.includes(deckId)) {
            return 0;
        }
        return deckId;
    }
}


/***/ }),
/* 63 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AddToStudyDeckCommand: () => (/* binding */ AddToStudyDeckCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class AddToStudyDeckCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'addToStudyDeck';
    }
}


/***/ }),
/* 64 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GradeCardCommand: () => (/* binding */ GradeCardCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class GradeCardCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'gradeCard';
    }
}


/***/ }),
/* 65 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ReviewCooldown: () => (/* binding */ ReviewCooldown)
/* harmony export */ });
/* harmony import */ var _shared_extension_read_storage__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(25);
/* harmony import */ var _shared_extension_write_storage__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(66);


const STORAGE_KEY = 'ajb-mass-review-cooldown';
const HOUR_MS = 3_600_000;
const key = (wordId, readingIndex) => `${wordId}/${readingIndex}`;
class ReviewCooldown {
    static async isCoolingDown(wordId, readingIndex, cooldownHours) {
        if (cooldownHours <= 0) {
            return false;
        }
        const map = await this.load();
        const timestamp = map[key(wordId, readingIndex)];
        return timestamp !== undefined && Date.now() - timestamp < cooldownHours * HOUR_MS;
    }
    static async mark(entries, cooldownHours) {
        const map = await this.load();
        const now = Date.now();
        for (const entry of entries) {
            map[key(entry.wordId, entry.readingIndex)] = now;
        }
        if (cooldownHours > 0) {
            const cutoff = now - cooldownHours * HOUR_MS;
            for (const storedKey of Object.keys(map)) {
                if (map[storedKey] < cutoff) {
                    delete map[storedKey];
                }
            }
        }
        this.cache = map;
        await (0,_shared_extension_write_storage__WEBPACK_IMPORTED_MODULE_1__.writeStorage)(STORAGE_KEY, JSON.stringify(map));
    }
    static async load() {
        if (this.cache) {
            return this.cache;
        }
        try {
            this.cache = JSON.parse(await (0,_shared_extension_read_storage__WEBPACK_IMPORTED_MODULE_0__.readStorage)(STORAGE_KEY, '{}'));
        }
        catch {
            this.cache = {};
        }
        return this.cache;
    }
}


/***/ }),
/* 66 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   writeStorage: () => (/* binding */ writeStorage)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const writeStorage = (key, value) => chrome.storage.local.set({ [key]: value });


/***/ }),
/* 67 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BaseController: () => (/* binding */ BaseController)
/* harmony export */ });
/* harmony import */ var _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(68);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(32);


class BaseController {
    constructor() {
        (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__.onBroadcastMessage)('configurationUpdated', () => this.applyConfiguration(), true);
    }
    suspendUpdateWordStates() {
        BaseController._suspendUpdateWordStates = true;
    }
    resumeUpdateWordStates(card) {
        BaseController._suspendUpdateWordStates = false;
        this.updateCardState(card);
    }
    updateCardState(card) {
        const { wordId, readingIndex } = card;
        if (BaseController._suspendUpdateWordStates) {
            return;
        }
        new _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_0__.UpdateCardStateCommand(wordId, readingIndex).send();
    }
}
BaseController._suspendUpdateWordStates = false;


/***/ }),
/* 68 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   UpdateCardStateCommand: () => (/* binding */ UpdateCardStateCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class UpdateCardStateCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'updateCardState';
    }
}


/***/ }),
/* 69 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MiningActions: () => (/* binding */ MiningActions)
/* harmony export */ });
/* harmony import */ var _shared_format_sentence__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(61);
/* harmony import */ var _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8);
/* harmony import */ var _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(70);
/* harmony import */ var _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(58);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(7);
/* harmony import */ var _integration_word_surface_form__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(49);






class MiningActions {
    constructor(_controller) {
        this._controller = _controller;
        this._keyManager = new _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_3__.KeybindManager([
            'addToStudyDeckKey',
            'addToMiningKey',
            'addToBlacklistKey',
            'addToNeverForgetKey',
            'addToSuspendedKey',
            'cycleMasterBlacklistKey',
        ]);
        const { events } = _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry;
        events.on('addToStudyDeckKey', () => this.mineToStudyDeck());
        events.on('addToMiningKey', () => this.addToDeck('mining'));
        events.on('addToBlacklistKey', () => this.addToDeck('blacklist'));
        events.on('addToNeverForgetKey', () => this.addToDeck('neverForget'));
        events.on('addToSuspendedKey', () => this.addToDeck('suspend'));
        events.on('cycleMasterBlacklistKey', () => this.cycleMasterBlacklist());
    }
    activate(context, sentence) {
        this._card = _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.getCardFromElement(context);
        this._sentence = sentence;
        this._surfaceForm = (0,_integration_word_surface_form__WEBPACK_IMPORTED_MODULE_5__.getWordSurfaceForm)(context) || undefined;
        this._keyManager.activate();
    }
    deactivate() {
        this._card = undefined;
        this._sentence = undefined;
        this._surfaceForm = undefined;
        this._keyManager.deactivate();
    }
    mineToStudyDeck() {
        if (!this._card) {
            return;
        }
        const deckId = Number(this._controller.studyDeckId);
        if (!deckId || !this._controller.autoMineToStudyDeck) {
            return;
        }
        const sentence = this._sentence && this._surfaceForm
            ? (0,_shared_format_sentence__WEBPACK_IMPORTED_MODULE_0__.formatSentenceWithMarkers)(this._sentence, this._surfaceForm)
            : undefined;
        this._controller.addToStudyDeck(deckId, this._card, sentence, document.title);
    }
    addToDeck(key) {
        if (!this._card) {
            return;
        }
        const state = MiningActions.STATE_MAP[key];
        const action = state && this._card.cardState.includes(state) ? 'remove' : 'add';
        this._controller.addOrRemove(action, key, this._card, this._sentence);
    }
    cycleMasterBlacklist() {
        if (!this._card) {
            return;
        }
        const card = this._card;
        const { wordId, readingIndex } = card;
        if (this._pendingCard?.wordId !== wordId || this._pendingCard?.readingIndex !== readingIndex) {
            this._originalCardState = [...card.cardState];
            this._pendingCard = card;
        }
        const nextState = this.getNextCycleState(card.cardState);
        _integration_registry__WEBPACK_IMPORTED_MODULE_4__.Registry.updateCard(wordId, readingIndex, nextState);
        if (this._cycleTimer) {
            clearTimeout(this._cycleTimer);
        }
        this._cycleTimer = setTimeout(() => this.flushCycle(), 400);
    }
    getNextCycleState(cardState) {
        const next = cardState.filter((s) => s !== _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MASTERED && s !== _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.BLACKLISTED);
        if (cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MASTERED)) {
            next.push(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.BLACKLISTED);
        }
        else if (!cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.BLACKLISTED)) {
            next.push(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MASTERED);
        }
        return next;
    }
    flushCycle() {
        this._cycleTimer = undefined;
        const card = this._pendingCard;
        const original = this._originalCardState;
        if (!card || !original) {
            return;
        }
        this._pendingCard = undefined;
        this._originalCardState = undefined;
        const hadMastered = original.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MASTERED);
        const hadBlacklisted = original.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.BLACKLISTED);
        const hasMastered = card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MASTERED);
        const hasBlacklisted = card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.BLACKLISTED);
        const instructions = [];
        if (hadMastered !== hasMastered) {
            instructions.push(new _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_2__.RunDeckActionCommand(card.wordId, card.readingIndex, 'neverForget', hasMastered ? 'add' : 'remove'));
        }
        if (hadBlacklisted !== hasBlacklisted) {
            instructions.push(new _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_2__.RunDeckActionCommand(card.wordId, card.readingIndex, 'blacklist', hasBlacklisted ? 'add' : 'remove'));
        }
        if (instructions.length === 0) {
            return;
        }
        this._controller.suspendUpdateWordStates();
        const executeInstructions = (index) => {
            if (index < instructions.length) {
                instructions[index].send(() => executeInstructions(index + 1));
            }
            else {
                this._controller.resumeUpdateWordStates(card);
            }
        };
        executeInstructions(0);
    }
}
MiningActions.STATE_MAP = {
    neverForget: _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MASTERED,
    blacklist: _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.BLACKLISTED,
    suspend: _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.SUSPENDED,
};


/***/ }),
/* 70 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RunDeckActionCommand: () => (/* binding */ RunDeckActionCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class RunDeckActionCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'runDeckAction';
    }
}


/***/ }),
/* 71 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MiningController: () => (/* binding */ MiningController)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8);
/* harmony import */ var _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(63);
/* harmony import */ var _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(70);
/* harmony import */ var _integration_page_events__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(23);
/* harmony import */ var _base_controller__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(67);






class MiningController extends _base_controller__WEBPACK_IMPORTED_MODULE_5__.BaseController {
    get showActions() {
        return this._showActions;
    }
    get autoMineToStudyDeck() {
        return this._autoMineToStudyDeck;
    }
    get studyDeckId() {
        return this._studyDeckId;
    }
    addOrRemove(action, key, card, sentence) {
        if (card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.REDUNDANT)) {
            return;
        }
        const { wordId, readingIndex } = card;
        new _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_3__.RunDeckActionCommand(wordId, readingIndex, key, action, sentence).send(() => {
            if (key === 'mining' && action === 'add') {
                _integration_page_events__WEBPACK_IMPORTED_MODULE_4__.pageEvents.cardMined(card, undefined, sentence);
            }
            this.updateCardState(card);
        });
    }
    addToStudyDeck(deckId, card, sentence, source) {
        if (card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.REDUNDANT)) {
            return;
        }
        new _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_2__.AddToStudyDeckCommand(deckId, card.wordId, card.readingIndex, sentence, source).send(() => {
            _integration_page_events__WEBPACK_IMPORTED_MODULE_4__.pageEvents.cardMined(card, deckId, sentence, source);
            this.updateCardState(card);
        });
    }
    async applyConfiguration() {
        this._showActions = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showDeckButton');
        this._autoMineToStudyDeck = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenMineToStudyDeck');
        this._studyDeckId = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenStudyDeckId');
    }
}


/***/ }),
/* 72 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RotationActions: () => (/* binding */ RotationActions)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(32);
/* harmony import */ var _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(58);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(7);




class RotationActions {
    constructor(_controller) {
        this._controller = _controller;
        this._keyManager = new _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_2__.KeybindManager(['jitenRotateForward', 'jitenRotateBackward']);
        this._rotateCycle = false;
        this._cycleNeverForget = false;
        this._cycleBlacklist = false;
        this._cycleSuspended = false;
        const { events } = _integration_registry__WEBPACK_IMPORTED_MODULE_3__.Registry;
        (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_1__.onBroadcastMessage)('configurationUpdated', async () => {
            this._rotateCycle = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenRotateCycle');
            this._cycleNeverForget = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenCycleNeverForget');
            this._cycleBlacklist = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenCycleBlacklist');
            this._cycleSuspended = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenCycleSuspended');
        }, true);
        events.on('jitenRotateForward', () => this.rotateFlags(true));
        events.on('jitenRotateBackward', () => this.rotateFlags(false));
    }
    activate(context) {
        this._card = _integration_registry__WEBPACK_IMPORTED_MODULE_3__.Registry.getCardFromElement(context);
        this._keyManager.activate();
    }
    deactivate() {
        this._card = undefined;
        this._keyManager.deactivate();
    }
    rotateFlags(forward) {
        if (!this._card) {
            return;
        }
        this._controller.rotate(this._card, forward ? 1 : -1);
    }
}


/***/ }),
/* 73 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RotationController: () => (/* binding */ RotationController)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8);
/* harmony import */ var _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(70);
/* harmony import */ var _base_controller__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(67);




class RotationController extends _base_controller__WEBPACK_IMPORTED_MODULE_3__.BaseController {
    constructor() {
        super(...arguments);
        this._jitenRotateFlags = false;
    }
    get rotateFlags() {
        return this._jitenRotateFlags;
    }
    get showActions() {
        return this._showActions && this.rotateFlags;
    }
    get states() {
        const states = [
            this._neverForget ? 'neverForget' : undefined,
            this._blacklist ? 'blacklist' : undefined,
            this._suspend ? 'suspend' : undefined,
        ].filter(Boolean);
        return this._remove ? [...states, undefined] : states;
    }
    rotate(card, direction) {
        if (!this.rotateFlags || card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.REDUNDANT)) {
            return;
        }
        const next = this.getNextCardState(card, direction);
        const instructions = this.getInstructions(card, next);
        this.suspendUpdateWordStates();
        const executeInstructions = (index) => {
            if (index < instructions.length) {
                instructions[index].send(() => executeInstructions(index + 1));
            }
            else {
                this.resumeUpdateWordStates(card);
            }
        };
        executeInstructions(0);
    }
    getNextCardState(card, direction) {
        const current = this.getCurrentCardState(card);
        const currentIndex = this.states.indexOf(current);
        let nextIndex = currentIndex === -1
            ? direction === 1
                ? 0
                : this.states.length - 1
            : (currentIndex + direction) % this.states.length;
        if (nextIndex < 0) {
            nextIndex = this.states.length - 1;
        }
        const nextState = this.states[nextIndex];
        return nextState;
    }
    getInstructions(card, nextState) {
        const instructions = [];
        this.states.filter(Boolean).forEach((state) => {
            instructions.push(new _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_2__.RunDeckActionCommand(card.wordId, card.readingIndex, state, state === nextState ? 'add' : 'remove'));
        });
        return instructions;
    }
    getCurrentCardState(card) {
        void card;
        return undefined;
    }
    async applyConfiguration() {
        this._jitenRotateFlags = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenRotateFlags');
        this._neverForget = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenCycleNeverForget');
        this._blacklist = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenCycleBlacklist');
        this._suspend = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenCycleSuspended');
        this._remove = !(await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenRotateCycle'));
        this._showActions = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showRotateActions');
    }
}


/***/ }),
/* 74 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Popup: () => (/* binding */ Popup)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_configuration_set_configuration__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(75);
/* harmony import */ var _shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(13);
/* harmony import */ var _shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(10);
/* harmony import */ var _shared_dom_find_elements__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(76);
/* harmony import */ var _shared_dom_with_element__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(77);
/* harmony import */ var _shared_extension_get_style_url__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(11);
/* harmony import */ var _shared_format_sentence__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(61);
/* harmony import */ var _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(8);
/* harmony import */ var _shared_messages_background_fetch_study_decks_command__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(78);
/* harmony import */ var _shared_messages_background_forget_card_command__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(79);
/* harmony import */ var _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(68);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(32);
/* harmony import */ var _shared_pitch_accent_utils__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(80);
/* harmony import */ var _shared_theme_get_theme_css_vars__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(55);
/* harmony import */ var _shared_tts_play_tts__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(81);
/* harmony import */ var _integration_flash_words__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(82);
/* harmony import */ var _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(58);
/* harmony import */ var _integration_registry__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(7);
/* harmony import */ var _integration_review_cooldown__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(65);
/* harmony import */ var _integration_word_surface_form__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(49);
/* harmony import */ var _confirm_dialog__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(83);
/* harmony import */ var _part_of_speech__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(84);























class Popup {
    constructor(_mining, _rotation, _grading) {
        this._mining = _mining;
        this._rotation = _rotation;
        this._grading = _grading;
        this._keyManager = new _integration_keybind_manager__WEBPACK_IMPORTED_MODULE_17__.KeybindManager([], {
            keydown: (e) => this.handleKeydown(e),
        });
        this._outsidePointerListener = this.handleOutsidePointer.bind(this);
        this._root = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'ajb-popup',
            events: {
                onmousedown: (ev) => ev.stopPropagation(),
                onclick: (ev) => ev.stopPropagation(),
                onwheel: (ev) => ev.stopPropagation(),
            },
            style: {
                all: 'initial',
                zIndex: '2147483647',
                position: 'absolute',
                top: '0',
                left: '0',
                opacity: '0',
                visibility: 'hidden',
            },
        });
        this._themeStyles = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('style');
        this._customStyles = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('style');
        this._closeButton = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('section', {
            id: 'close',
            class: ['controls'],
            style: {
                display: 'none',
            },
            children: [
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
                    id: 'close-btn',
                    class: ['outline', 'close'],
                    handler: () => this.hide(),
                }),
            ],
        });
        this._mineButtons = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('section', { id: 'mining', class: ['controls'] });
        this._rotateButtons = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('section', { id: 'rotation', class: ['controls'] });
        this._gradeButtons = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('section', { id: 'grading', class: ['controls'] });
        this._context = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('section', { id: 'context' });
        this._details = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('section', { id: 'details' });
        this._resizeHandle = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', { class: ['resize-handle'] });
        this._popup = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            class: ['popup'],
            events: {
                onmouseenter: () => this.startHover(),
                onmouseleave: () => this.stopHover(),
            },
            children: [],
        });
        this._popupWidth = 350;
        this._popupHeight = 250;
        this._autoFailOnDwell = false;
        this._autoFailDwellDuration = 500;
        this._massReviewCooldownHours = 20;
        this._isResizing = false;
        this._popupLeft = 0;
        this._popupTop = 0;
        this.renderNodes();
        (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_12__.onBroadcastMessage)('cardStateUpdated', (wordId, readingIndex) => {
            setTimeout(() => {
                if (this._card?.wordId !== wordId || this._card.readingIndex !== readingIndex)
                    return;
                this._card = _integration_registry__WEBPACK_IMPORTED_MODULE_18__.Registry.getCard(wordId, readingIndex);
                if (this._skipHideForCard === `${wordId}/${readingIndex}`) {
                    this._skipHideForCard = undefined;
                    return this.rerender();
                }
                if (this._hideAfterAction) {
                    return this.hide();
                }
                this.rerender();
            }, 1);
        });
        (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_12__.onBroadcastMessage)('configurationUpdated', () => this.applyConfiguration(), true);
    }
    show(context, sentence, explicit = false) {
        this._cardContext = context;
        this._card = _integration_registry__WEBPACK_IMPORTED_MODULE_18__.Registry.getCardFromElement(context);
        this._sentence = sentence;
        this._conjugations = _integration_registry__WEBPACK_IMPORTED_MODULE_18__.Registry.getConjugations(context);
        this.clearTimer();
        this.clearDwellTimer();
        this.updateParentElement();
        this._popup.style.height = '';
        this.rerender();
        this.setPosition();
        Object.assign(this._root.style, {
            transition: this._disableFadeAnimation ? 'none' : 'opacity 60ms ease-in, visibility 60ms',
            opacity: '1',
            visibility: 'visible',
        });
        this._keyManager.activate();
        window.addEventListener('pointerdown', this._outsidePointerListener, true);
        if (this._ttsAutoPlay && this._card) {
            const key = `${this._card.wordId}/${this._card.readingIndex}`;
            if (this._lastAutoPlayKey !== key) {
                this._lastAutoPlayKey = key;
                void this.playCardTts(this._card);
            }
        }
        this.armDwellTimer(explicit);
    }
    hide() {
        (0,_shared_tts_play_tts__WEBPACK_IMPORTED_MODULE_15__.stopTts)();
        this.clearDwellTimer();
        Object.assign(this._root.style, {
            transition: this._disableFadeAnimation ? 'none' : 'opacity 200ms ease-in, visibility 20ms',
            opacity: '0',
            visibility: 'hidden',
        });
        this._keyManager.deactivate();
        window.removeEventListener('pointerdown', this._outsidePointerListener, true);
    }
    initHide() {
        this.clearDwellTimer();
        if (!this._hidePopupAutomatically) {
            return;
        }
        if (!this._hidePopupDelay) {
            this.hide();
            return;
        }
        this.startTimer();
    }
    disablePointerEvents() {
        this._root.style.pointerEvents = 'none';
        this._root.style.userSelect = 'none';
    }
    enablePointerEvents() {
        this._root.style.pointerEvents = '';
        this._root.style.userSelect = '';
    }
    async applyConfiguration() {
        this._hidePopupAutomatically = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('hidePopupAutomatically');
        this._hidePopupDelay = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('hidePopupDelay');
        this._hideAfterAction = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('hideAfterAction');
        this._autoFailOnDwell = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('autoFailOnDwell');
        this._autoFailDwellDuration = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('autoFailDwellDuration');
        this._massReviewCooldownHours = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('massReviewCooldownHours');
        this._disableFadeAnimation = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('disableFadeAnimation');
        this._leftAlignPopupToWord = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('leftAlignPopupToWord');
        this._renderCloseButton = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('renderCloseButton');
        this._closeButtonBottomLeft = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('closeButtonBottomLeft');
        this._touchscreenSupport = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('touchscreenSupport');
        this._showMiningActions = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showMiningActions');
        this._moveMiningActions = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('moveMiningActions');
        this._moveRotationActions = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('moveRotateActions');
        this._moveGradingActions = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('moveGradingActions');
        this._showConjugations = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showConjugations');
        this._showPitchDiagrams = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showPitchDiagrams');
        this._showDeckMembership = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('showDeckMembership');
        this._disableHeadWordLink = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('disableHeadWordLink');
        this._ttsVoice = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('ttsVoice');
        this._ttsAutoPlay = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('ttsAutoPlay');
        this._popupWidth = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('popupWidth');
        this._popupHeight = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('popupHeight');
        this.applyDimensions();
        this._themeStyles.textContent = await (0,_shared_theme_get_theme_css_vars__WEBPACK_IMPORTED_MODULE_14__.getThemeCssVars)();
        this._customStyles.textContent = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('customPopupCSS');
        this._closeButton.style.display =
            this._touchscreenSupport && this._renderCloseButton ? 'flex' : 'none';
        this._closeButton.classList.toggle('bottom-left', this._closeButtonBottomLeft);
        this.updateMiningButtons();
        this.updateRotationButtons();
        this.updateGradingButtons();
        this.applyPositions();
    }
    renderNodes() {
        this._shadowRoot = this._root.attachShadow({ mode: 'closed' });
        const stylesheet = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('link', {
            attributes: { rel: 'stylesheet', href: (0,_shared_extension_get_style_url__WEBPACK_IMPORTED_MODULE_6__.getStyleUrl)('popup') },
            events: { onload: () => this.setPosition() },
        });
        this._shadowRoot.append(stylesheet, this._themeStyles, this._customStyles, this._popup);
        this._popup.appendChild(this._resizeHandle);
        this.initResize();
        this._confirmDialog = new _confirm_dialog__WEBPACK_IMPORTED_MODULE_21__.ConfirmDialog(this._shadowRoot, () => ({
            x: this._popupLeft,
            y: this._popupTop,
        }));
    }
    updateParentElement() {
        const parentElement = this.getParentElement();
        if (!this._root.parentElement?.isSameNode(parentElement)) {
            parentElement.appendChild(this._root);
        }
    }
    getParentElement() {
        const fullscreenVideoElement = this.getFullscreenVideoElement();
        if (fullscreenVideoElement?.parentElement) {
            return this.findElementForFullscreenVideoDisplay(fullscreenVideoElement);
        }
        return document.body;
    }
    getFullscreenVideoElement() {
        if (!document.fullscreenElement) {
            return;
        }
        return (0,_shared_dom_find_elements__WEBPACK_IMPORTED_MODULE_4__.findElements)('video').find((videoElement) => document.fullscreenElement.contains(videoElement));
    }
    findElementForFullscreenVideoDisplay(videoElement) {
        let currentNode = videoElement.parentElement;
        let chosenNode;
        const testNode = document.createElement('div');
        testNode.style.position = 'absolute';
        testNode.style.zIndex = '2147483647';
        testNode.innerText = '&nbsp;';
        while (currentNode && !currentNode.isSameNode(document.body.parentElement)) {
            const rect = currentNode.getBoundingClientRect();
            if (rect.height > 0 &&
                (chosenNode === undefined || rect.height >= chosenNode.getBoundingClientRect().height) &&
                this.elementIsClickableInsideContainer(currentNode, testNode)) {
                chosenNode = currentNode;
                break;
            }
            currentNode = currentNode.parentElement;
        }
        return chosenNode ?? document.body;
    }
    elementIsClickableInsideContainer(container, element) {
        container.appendChild(element);
        const rect = element.getBoundingClientRect();
        const clickedElement = document.elementFromPoint(rect.x, rect.y);
        const clickable = element.isSameNode(clickedElement) || element.contains(clickedElement);
        element.remove();
        return clickable;
    }
    setPosition() {
        if (!this._cardContext?.getClientRects().length)
            return;
        const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
        const { writingMode } = getComputedStyle(this._cardContext);
        const { x, y } = this._cardContext.getBoundingClientRect();
        const { offsetWidth: popupWidth, offsetHeight: popupHeight } = this._popup;
        const { innerWidth, innerHeight, scrollX, scrollY } = window;
        const { top, right, bottom, left } = this.getClosestClientRect(this._cardContext, x, y);
        const wordLeft = scrollX + left;
        const wordTop = scrollY + top;
        const wordRight = scrollX + right;
        const wordBottom = scrollY + bottom;
        const leftSpace = left;
        const topSpace = top;
        const rightSpace = innerWidth - right;
        const bottomSpace = innerHeight - bottom;
        const minLeft = scrollX;
        const maxLeft = scrollX + innerWidth - popupWidth;
        const minTop = scrollY;
        const maxTop = scrollY + innerHeight - popupHeight;
        let popupLeft;
        let popupTop;
        if (writingMode.startsWith('horizontal')) {
            popupTop = clamp(bottomSpace > topSpace ? wordBottom : wordTop - popupHeight, minTop, maxTop);
            popupLeft = clamp(rightSpace > leftSpace ? wordLeft : wordRight - popupWidth, minLeft, maxLeft);
        }
        else {
            popupTop = clamp(bottomSpace > topSpace ? wordTop : wordBottom - popupHeight, minTop, maxTop);
            popupLeft = clamp(rightSpace > leftSpace ? wordRight : wordLeft - popupWidth, minLeft, maxLeft);
        }
        if (this._leftAlignPopupToWord) {
            popupLeft = Math.min(wordLeft, innerWidth - popupWidth - 8);
        }
        if (innerWidth < 450) {
            popupLeft = 8;
            this._root.style.width = `${innerWidth - 32}px`;
            this._popup.style.width = `${innerWidth - 32}px`;
        }
        else {
            this._root.style.width = '';
            this._popup.style.width = '';
        }
        this._popupLeft = popupLeft;
        this._popupTop = popupTop;
        this._root.style.transform = `translate(${popupLeft}px, ${popupTop}px)`;
    }
    getClosestClientRect(elem, x, y) {
        const rects = elem.getClientRects();
        if (rects.length === 1) {
            return rects[0];
        }
        const { writingMode } = getComputedStyle(elem);
        const horizontal = writingMode.startsWith('horizontal');
        const mergedRects = [];
        for (const rect of rects) {
            if (mergedRects.length === 0) {
                mergedRects.push(rect);
                continue;
            }
            const prevRect = mergedRects[mergedRects.length - 1];
            if (horizontal) {
                if (rect.bottom === prevRect.bottom && rect.left === prevRect.right) {
                    mergedRects[mergedRects.length - 1] = new DOMRect(prevRect.x, prevRect.y, rect.right - prevRect.left, prevRect.height);
                }
                else {
                    mergedRects.push(rect);
                }
            }
            else {
                if (rect.right === prevRect.right && rect.top === prevRect.bottom) {
                    mergedRects[mergedRects.length - 1] = new DOMRect(prevRect.x, prevRect.y, prevRect.width, rect.bottom - prevRect.top);
                }
                else {
                    mergedRects.push(rect);
                }
            }
        }
        return mergedRects
            .map((rect) => ({
            rect,
            distance: Math.max(rect.left - x, 0, x - rect.right) ** 2 +
                Math.max(rect.top - y, 0, y - rect.bottom) ** 2,
        }))
            .reduce((a, b) => (a.distance <= b.distance ? a : b)).rect;
    }
    updateMiningButtons() {
        const performDeckAction = (action, key) => this._mining.addOrRemove(action, key, this._card, this._sentence);
        const performFlaggedDeckAction = (key) => {
            const action = this.cardHasState(key, this._card) ? 'remove' : 'add';
            performDeckAction(action, key);
        };
        this._mineButtons.replaceChildren();
        this.addMiningButton('neverForget', 'never-forget', undefined, () => performFlaggedDeckAction('neverForget'));
        this.addMiningButton('blacklist', 'blacklist', undefined, () => performFlaggedDeckAction('blacklist'));
        this.addMiningButton('suspend', 'suspend', undefined, () => performFlaggedDeckAction('suspend'));
        this._mineButtons.appendChild((0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
            id: 'forget-deck',
            class: ['outline', 'forget'],
            innerText: 'Forget',
            handler: () => void this.handleForgetClick(),
        }));
        this.renderDeckButton(this._card);
        this._mineButtons.style.display = this._showMiningActions ? '' : 'none';
    }
    renderDeckButton(card) {
        this._mineButtons.querySelector('#add-to-deck')?.remove();
        const deckId = Number(this._mining.studyDeckId);
        if (!((deckId || !this._mining.autoMineToStudyDeck) && this._mining.showActions)) {
            return;
        }
        const alreadyInTargetDeck = this._mining.autoMineToStudyDeck && deckId > 0 && !!card?.deckIds.includes(deckId);
        const inWordList = !alreadyInTargetDeck &&
            !!card &&
            (this.groupDecksByType(card).get(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.STATIC_WORD_LIST)?.length ?? 0) > 0;
        const classes = ['outline', 'mining'];
        let label = 'Deck +';
        let handler = () => void this.handleAddToDeck();
        if (alreadyInTargetDeck) {
            classes.push('disabled');
            label = 'In deck';
            handler = undefined;
        }
        else if (inWordList) {
            classes.push('in-list');
            label = '✓ In list';
        }
        this._mineButtons.appendChild((0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', { id: 'add-to-deck', class: classes, innerText: label, handler }));
    }
    async handleForgetClick() {
        if (!this._card || !this._confirmDialog) {
            return;
        }
        const confirmed = await this._confirmDialog.show({
            message: 'Forget this card? The card state and all reviews will be permanently deleted.',
            confirmText: 'Forget',
            cancelText: 'Cancel',
            confirmClass: 'forget',
        });
        if (!confirmed) {
            return;
        }
        const { wordId, readingIndex } = this._card;
        new _shared_messages_background_forget_card_command__WEBPACK_IMPORTED_MODULE_10__.ForgetCardCommand(wordId, readingIndex).send(() => {
            new _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_11__.UpdateCardStateCommand(wordId, readingIndex).send();
        });
    }
    getFormattedSentence() {
        if (!this._cardContext || !this._sentence) {
            return undefined;
        }
        const surfaceForm = (0,_integration_word_surface_form__WEBPACK_IMPORTED_MODULE_20__.getWordSurfaceForm)(this._cardContext);
        if (!surfaceForm) {
            return undefined;
        }
        return (0,_shared_format_sentence__WEBPACK_IMPORTED_MODULE_7__.formatSentenceWithMarkers)(this._sentence, surfaceForm);
    }
    async handleAddToDeck() {
        if (!this._card) {
            return;
        }
        const deckId = Number(this._mining.studyDeckId);
        if (this._mining.autoMineToStudyDeck && deckId) {
            this._mining.addToStudyDeck(deckId, this._card, this.getFormattedSentence(), document.title);
            this.toastDeckAction(undefined);
            if (this._hideAfterAction) {
                this.hide();
            }
            return;
        }
        try {
            const decks = await new _shared_messages_background_fetch_study_decks_command__WEBPACK_IMPORTED_MODULE_9__.FetchStudyDecksCommand().call();
            if (decks) {
                _integration_registry__WEBPACK_IMPORTED_MODULE_18__.Registry.setStudyDecks(decks);
            }
            const staticDecks = (decks ?? []).filter((deck) => deck.deckType === _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.STATIC_WORD_LIST);
            if (!staticDecks.length) {
                (0,_shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_3__.displayToast)('error', 'No word lists available. Create one in Jiten first.');
                return;
            }
            this.showDeckPicker(staticDecks);
        }
        catch {
        }
    }
    showDeckPicker(decks) {
        if (!this._shadowRoot) {
            return;
        }
        const existing = this._shadowRoot.getElementById('deck-picker-overlay');
        if (existing) {
            existing.remove();
            return;
        }
        const formattedSentence = this.getFormattedSentence();
        const source = document.title;
        const openedAt = Date.now();
        const close = () => overlay.remove();
        const dismissIfReady = () => {
            if (Date.now() - openedAt > 300) {
                close();
            }
        };
        const overlay = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'deck-picker-overlay',
            events: {
                onclick: dismissIfReady,
                ontouchstart: (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    dismissIfReady();
                },
            },
        });
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        const tx = scrollX - this._popupLeft;
        const ty = scrollY - this._popupTop;
        overlay.style.transform = `translate(${tx}px, ${ty}px)`;
        const buttons = decks.map((deck) => {
            const alreadyIn = !!this._card?.deckIds.includes(deck.userStudyDeckId);
            return (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
                class: alreadyIn ? ['outline', 'mining', 'already-in'] : ['outline', 'mining'],
                innerText: alreadyIn ? `✓ ${deck.name}` : deck.name,
                handler: alreadyIn
                    ? () => close()
                    : () => {
                        if (this._card) {
                            this._mining.addToStudyDeck(deck.userStudyDeckId, this._card, formattedSentence, source);
                            this.toastDeckAction(deck.name);
                            if (this._hideAfterAction) {
                                this.hide();
                            }
                        }
                        close();
                    },
            });
        });
        const dialog = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'deck-picker-dialog',
            events: {
                onclick: (e) => e.stopPropagation(),
                ontouchstart: (e) => e.stopPropagation(),
            },
            children: [
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('p', { id: 'deck-picker-title', innerText: 'Add to deck' }),
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', { id: 'deck-picker-list', children: buttons }),
            ],
        });
        overlay.appendChild(dialog);
        this._shadowRoot.appendChild(overlay);
    }
    addMiningButton(deck, id, text, handler) {
        if (!deck?.length) {
            return;
        }
        this._mineButtons.appendChild((0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
            id: `${id}-deck`,
            class: ['outline', id],
            innerText: text,
            handler,
        }));
    }
    updateRotationButtons() {
        const previous = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
            id: 'previous',
            class: ['outline', 'previous'],
            innerText: 'Previous',
            handler: () => this._rotation.rotate(this._card, -1),
        });
        const next = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
            id: 'next',
            class: ['outline', 'next'],
            innerText: 'Next',
            handler: () => this._rotation.rotate(this._card, 1),
        });
        this._rotateButtons.replaceChildren(previous, next);
        this._rotateButtons.style.display = this._rotation.showActions ? '' : 'none';
    }
    updateGradingButtons() {
        const gradeButtons = this._grading.getGradingActions().map((grade) => (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
            id: grade,
            class: ['outline', grade],
            innerText: grade,
            handler: () => this._grading.gradeCard(this._card, grade, this.getFormattedSentence(), document.title),
        }));
        this._gradeButtons.replaceChildren(...gradeButtons);
        this._gradeButtons.style.display = this._grading.showActions ? '' : 'none';
    }
    applyPositions() {
        const sections = [this._closeButton, this._context, this._details];
        const before = [];
        const after = [];
        const miningTarget = this._moveMiningActions ? after : before;
        const rotationTarget = this._moveRotationActions ? after : before;
        const gradingTarget = this._moveGradingActions ? after : before;
        miningTarget.push(this._mineButtons);
        rotationTarget.push(this._rotateButtons);
        gradingTarget.push(this._gradeButtons);
        sections.unshift(...before);
        sections.push(...after);
        this._popup.replaceChildren(...sections, this._resizeHandle);
    }
    applyDimensions() {
        this._popup.style.setProperty('--popup-width', `${this._popupWidth}px`);
        this._popup.style.setProperty('--popup-height', `${this._popupHeight}px`);
    }
    initResize() {
        let startX;
        let startY;
        let startWidth;
        let startHeight;
        const onMouseMove = (e) => {
            const minHeight = Math.min(Popup.MIN_HEIGHT, startHeight);
            const newWidth = Math.max(Popup.MIN_WIDTH, startWidth + (e.clientX - startX));
            const newHeight = Math.max(minHeight, startHeight + (e.clientY - startY));
            this._popupWidth = newWidth;
            this._popupHeight = newHeight;
            this._popup.style.height = `${newHeight}px`;
            this._popup.style.maxHeight = 'none';
            this.applyDimensions();
        };
        const onMouseUp = () => {
            this._isResizing = false;
            this._popup.style.maxHeight = '';
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            void (0,_shared_configuration_set_configuration__WEBPACK_IMPORTED_MODULE_1__.setConfiguration)('popupWidth', this._popupWidth);
            void (0,_shared_configuration_set_configuration__WEBPACK_IMPORTED_MODULE_1__.setConfiguration)('popupHeight', Math.max(Popup.MIN_HEIGHT, this._popupHeight));
        };
        this._resizeHandle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this._isResizing = true;
            startX = e.clientX;
            startY = e.clientY;
            const { width, height } = getComputedStyle(this._popup);
            startWidth = parseFloat(width) || this._popupWidth;
            startHeight = parseFloat(height) || this._popupHeight;
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
    }
    cardHasState(state, card) {
        const stateMap = {
            neverForget: _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.JitenCardState.MASTERED,
            blacklist: _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.JitenCardState.BLACKLISTED,
            suspend: _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.JitenCardState.SUSPENDED,
        };
        return card.cardState.includes(stateMap[state]);
    }
    rerender() {
        if (!this._card) {
            return;
        }
        this.adjustMiningButtons(this._card);
        this.adjustRotateButtons(this._card);
        this.adjustContext(this._card);
        this.adjustDetails(this._card);
        this.applyActionVisibility(this._card);
        this._popup.setAttribute('class', `popup ${this._card.cardState.join(' ')}`);
        this.ensureMinimumDetailsHeight();
    }
    ensureMinimumDetailsHeight() {
        this._popup.style.maxHeight = '';
        const hiddenHeight = this._details.scrollHeight - this._details.clientHeight;
        if (hiddenHeight <= 0) {
            return;
        }
        const fontSize = parseFloat(getComputedStyle(this._details).fontSize) || 16;
        const missingHeight = Math.ceil(fontSize * 1.5 * 2) - this._details.clientHeight;
        if (missingHeight > 0) {
            const extraHeight = Math.min(missingHeight, hiddenHeight);
            this._popup.style.maxHeight = `${this._popup.offsetHeight + extraHeight}px`;
        }
    }
    applyActionVisibility(card) {
        const actionable = !card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.JitenCardState.REDUNDANT);
        const gradable = actionable && !card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.JitenCardState.SUSPENDED);
        this._mineButtons.style.display = actionable && this._showMiningActions ? '' : 'none';
        this._rotateButtons.style.display = actionable && this._rotation.showActions ? '' : 'none';
        this._gradeButtons.style.display = gradable && this._grading.showActions ? '' : 'none';
    }
    adjustMiningButtons(card) {
        const isNF = this.cardHasState('neverForget', card);
        const isBL = this.cardHasState('blacklist', card);
        const isSP = this.cardHasState('suspend', card);
        (0,_shared_dom_with_element__WEBPACK_IMPORTED_MODULE_5__.withElement)(this._mineButtons, '#never-forget-deck', (el) => {
            el.innerText = isNF ? 'Remove Never Forget' : 'Never forget';
        });
        (0,_shared_dom_with_element__WEBPACK_IMPORTED_MODULE_5__.withElement)(this._mineButtons, '#blacklist-deck', (el) => {
            el.innerText = isBL ? 'Remove Blacklist' : 'Blacklist';
        });
        (0,_shared_dom_with_element__WEBPACK_IMPORTED_MODULE_5__.withElement)(this._mineButtons, '#suspend-deck', (el) => {
            el.innerText = isSP ? 'Unsuspend' : 'Suspend';
        });
        this.renderDeckButton(card);
    }
    adjustRotateButtons(card) {
        const previous = this._rotation.getNextCardState(card, -1);
        const next = this._rotation.getNextCardState(card, 1);
        const same = previous === next;
        const getText = (state, arrow) => {
            const text = !state
                ? 'Unflag'
                : state
                    .replace(/^\w/, (c) => c.toUpperCase())
                    .replace(/([a-z])([A-Z])/g, (c) => `${c[0]} ${c[1].toLowerCase()}`);
            if (arrow === 'left') {
                return `← ${text}`;
            }
            if (arrow === 'right') {
                return `${text} →`;
            }
            return text;
        };
        const getCls = (state) => {
            if (!state) {
                return '';
            }
            return state.replace(/([a-z])([A-Z])/g, (c) => `${c[0]}-${c[1].toLowerCase()}`);
        };
        (0,_shared_dom_with_element__WEBPACK_IMPORTED_MODULE_5__.withElement)(this._rotateButtons, '#previous', (el) => {
            el.style.display = same ? 'none' : '';
            el.innerText = getText(previous, 'left');
            el.setAttribute('class', `outline previous ${getCls(previous)}`);
        });
        (0,_shared_dom_with_element__WEBPACK_IMPORTED_MODULE_5__.withElement)(this._rotateButtons, '#next', (el) => {
            el.innerText = getText(next, same ? undefined : 'right');
            el.setAttribute('class', `outline next ${getCls(next)}`);
        });
    }
    adjustContext(card) {
        this._context.replaceChildren((0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'header',
            class: 'subsection',
            children: [
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
                    id: 'headword',
                    children: [this.getReadingBlock(card), this.getTtsButton(card)],
                }),
                this.getCardStateBlock(card),
            ],
        }), (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'meta',
            class: 'subsection',
            children: [this.getPitchAccentBlock(card), this.getFrequencyBlock(card)].filter((block) => block !== null),
        }), ...this.getDeckMembershipBlock(card), ...(!document.querySelector('[data-mangatan-quote]') ? [
            (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('button', {
                attributes: { type: 'button' },
                innerText: 'Adjust lookup',
                style: { alignSelf: 'flex-start', fontSize: '0.75em', padding: '2px 6px' },
                handler: () => document.dispatchEvent(new CustomEvent('mangatan-jiten-adjust', {
                    detail: { word: this._cardContext, sentence: this._sentence },
                })),
            }),
        ] : []));
    }
    groupDecksByType(card) {
        const groups = new Map();
        for (const id of card.deckIds) {
            const deck = _integration_registry__WEBPACK_IMPORTED_MODULE_18__.Registry.getStudyDeck(id);
            if (!deck) {
                continue;
            }
            const decks = groups.get(deck.deckType) ?? [];
            decks.push(deck);
            groups.set(deck.deckType, decks);
        }
        return groups;
    }
    getDeckMembershipBlock(card) {
        if (!this._showDeckMembership || !card.deckIds.length) {
            return [];
        }
        const labels = {
            [_shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.STATIC_WORD_LIST]: 'Word list',
            [_shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.MEDIA_DECK]: 'Media deck',
            [_shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.GLOBAL_DYNAMIC]: 'Freq deck',
        };
        const order = [
            _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.STATIC_WORD_LIST,
            _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.MEDIA_DECK,
            _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.StudyDeckType.GLOBAL_DYNAMIC,
        ];
        const groups = this.groupDecksByType(card);
        if (groups.size === 0) {
            return [];
        }
        const rows = order
            .filter((type) => groups.has(type))
            .map((type) => {
            const decks = groups.get(type);
            const names = decks.map((deck) => deck.name).filter((name) => name?.trim().length);
            const label = decks.length > 1 ? `${labels[type]} ×${decks.length}` : labels[type];
            return (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
                class: ['deck-membership-row'],
                children: [
                    (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', { class: ['deck-dot', _shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.STUDY_DECK_CLASS[type]] }),
                    (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', { class: ['deck-membership-label'], innerText: label }),
                    names.length
                        ? (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', {
                            class: ['deck-membership-names'],
                            innerText: names.join(', '),
                        })
                        : undefined,
                ],
            });
        });
        return [
            (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
                id: 'deck-membership',
                children: rows,
            }),
        ];
    }
    getReadingBlock(card) {
        const { wordId, spelling, readingIndex, wordWithReading } = card;
        const nodes = this.convertToRubyNodes(wordWithReading ?? spelling);
        if (this._disableHeadWordLink) {
            const span = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', {
                id: 'link',
                attributes: { lang: 'ja' },
            });
            span.append(...nodes);
            return span;
        }
        const url = `https://jiten.moe/vocabulary/${wordId}/${readingIndex}`;
        const a = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
            id: 'link',
            attributes: { href: url, target: '_blank', lang: 'ja' },
        });
        a.append(...nodes);
        return a;
    }
    getTtsButton(card) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('d', 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 8.5v7a4.47 4.47 0 002.5-3.5zM14 3.23v2.06a7.007 7.007 0 010 13.42v2.06A9.005 9.005 0 0014 3.23z');
        svg.appendChild(path);
        const btn = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('a', {
            id: 'tts-btn',
            handler: () => void this.playCardTts(card, btn),
        });
        btn.appendChild(svg);
        return btn;
    }
    async playCardTts(card, btn) {
        btn?.classList.add('playing');
        try {
            await (0,_shared_tts_play_tts__WEBPACK_IMPORTED_MODULE_15__.playTts)(card.wordId, card.readingIndex, this._ttsVoice);
        }
        catch {
        }
        finally {
            btn?.classList.remove('playing');
        }
    }
    convertToRubyNodes(wordWithReading) {
        if (!wordWithReading.includes('[')) {
            return [document.createTextNode(wordWithReading)];
        }
        const regex = /([^\u3040-\u309F\u30A0-\u30FF]+)\[(.+?)\]/g;
        const nodes = [];
        let lastIndex = 0;
        let match;
        while ((match = regex.exec(wordWithReading)) !== null) {
            if (match.index > lastIndex) {
                nodes.push(document.createTextNode(wordWithReading.slice(lastIndex, match.index)));
            }
            const ruby = document.createElement('ruby');
            const rt = document.createElement('rt');
            rt.textContent = match[2];
            ruby.append(document.createTextNode(match[1]));
            ruby.append(rt);
            nodes.push(ruby);
            lastIndex = regex.lastIndex;
        }
        if (lastIndex < wordWithReading.length) {
            nodes.push(document.createTextNode(wordWithReading.slice(lastIndex)));
        }
        return nodes;
    }
    getCardStateBlock(card) {
        const { cardState } = card;
        return (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'state',
            children: cardState.map((s) => (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', { class: [s], innerText: s })),
        });
    }
    getPitchAccentBlock(card) {
        const container = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', { id: 'pitch-accent' });
        if (!this._showPitchDiagrams) {
            return container;
        }
        const kana = (0,_shared_pitch_accent_utils__WEBPACK_IMPORTED_MODULE_13__.cleanReading)(card.reading);
        for (const pitch of card.pitchAccents) {
            const svg = this.renderPitchDiagram(kana, pitch);
            if (svg) {
                container.appendChild(svg);
            }
        }
        return container;
    }
    renderPitchDiagram(reading, pitchNum) {
        const data = (0,_shared_pitch_accent_utils__WEBPACK_IMPORTED_MODULE_13__.getPitchDiagramData)(reading, pitchNum);
        if (!data) {
            return null;
        }
        const { morae, pattern, color } = data;
        const ns = 'http://www.w3.org/2000/svg';
        const pointCount = pattern.length;
        const stepX = 18;
        const padX = 9;
        const width = pointCount * stepX;
        const height = 38;
        const highY = 5;
        const lowY = 17;
        const radius = 3;
        const textOffset = 8;
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('width', String(width));
        svg.setAttribute('height', String(height));
        svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
        const points = pattern.map((v, i) => ({
            x: padX + i * stepX,
            y: v === 1 ? highY : lowY,
        }));
        const polyline = document.createElementNS(ns, 'polyline');
        polyline.setAttribute('points', points.map((p) => `${p.x},${p.y}`).join(' '));
        polyline.setAttribute('fill', 'none');
        polyline.setAttribute('stroke', color);
        polyline.setAttribute('stroke-width', '1.5');
        svg.appendChild(polyline);
        for (let i = 0; i < pointCount; i++) {
            const isParticle = i === pointCount - 1;
            const circle = document.createElementNS(ns, 'circle');
            circle.setAttribute('cx', String(points[i].x));
            circle.setAttribute('cy', String(points[i].y));
            circle.setAttribute('r', String(radius));
            circle.setAttribute('fill', isParticle ? '#fff' : color);
            circle.setAttribute('stroke', color);
            circle.setAttribute('stroke-width', '1.5');
            svg.appendChild(circle);
            if (!isParticle && morae[i]) {
                const text = document.createElementNS(ns, 'text');
                text.setAttribute('x', String(points[i].x));
                text.setAttribute('y', String(points[i].y + textOffset));
                text.setAttribute('text-anchor', 'middle');
                text.setAttribute('dominant-baseline', 'hanging');
                text.setAttribute('fill', color);
                text.setAttribute('font-size', '9');
                text.setAttribute('font-weight', 'bold');
                text.setAttribute('font-family', "'Noto Sans JP', sans-serif");
                text.textContent = morae[i];
                svg.appendChild(text);
            }
        }
        return svg;
    }
    getFrequencyBlock(card) {
        const { frequencyRank } = card;
        if (!frequencyRank || frequencyRank <= 0) {
            return null;
        }
        return (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'frequency',
            innerText: `#${frequencyRank}`,
        });
    }
    getConjugationsBlock(conjugations) {
        if (!conjugations || conjugations.length === 0) {
            return null;
        }
        return (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
            id: 'conjugations',
            children: [
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', {
                    class: 'label',
                    innerText: 'Conjugations: ',
                }),
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', {
                    innerText: conjugations.join(' ; '),
                }),
            ],
        });
    }
    adjustDetails(card) {
        const groupedMeanings = this.getGroupedMeanings(card);
        const conjugationsBlock = this._conjugations && this._showConjugations
            ? this.getConjugationsBlock(this._conjugations)
            : null;
        const children = [];
        if (conjugationsBlock) {
            children.push(conjugationsBlock);
        }
        children.push(...groupedMeanings.flatMap(({ partsOfSpeech, glosses, startIndex }) => [
            (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('div', {
                class: 'pos',
                children: partsOfSpeech
                    .map((pos) => _part_of_speech__WEBPACK_IMPORTED_MODULE_22__.PARTS_OF_SPEECH[pos] ?? 'Unknown')
                    .filter(Boolean)
                    .map((pos) => (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('span', { innerText: pos })),
            }),
            (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('ol', {
                attributes: {
                    start: (startIndex + 1).toString(),
                },
                children: glosses.map((g) => (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_2__.createElement)('li', {
                    innerText: g.join('; '),
                })),
            }),
        ]));
        this._details.replaceChildren(...children);
    }
    getGroupedMeanings(card) {
        const { meanings } = card;
        const groupedMeanings = [];
        let lastPos = [];
        for (const [index, meaning] of meanings.entries()) {
            const currentPartsOfSpeech = Array.isArray(meaning.partsOfSpeech)
                ? meaning.partsOfSpeech
                : [meaning.partsOfSpeech];
            if (currentPartsOfSpeech.length == lastPos.length &&
                currentPartsOfSpeech.every((p, i) => p === lastPos[i])) {
                groupedMeanings[groupedMeanings.length - 1].glosses.push(meaning.glosses);
                continue;
            }
            groupedMeanings.push({
                partsOfSpeech: currentPartsOfSpeech,
                glosses: [meaning.glosses],
                startIndex: index,
            });
            lastPos = meaning.partsOfSpeech;
        }
        return groupedMeanings;
    }
    isVisibile() {
        return this._root.style.visibility === 'visible';
    }
    isDeckPickerOpen() {
        return this._shadowRoot?.getElementById('deck-picker-overlay') !== null;
    }
    toastDeckAction(deckName) {
        const word = this._cardContext ? (0,_integration_word_surface_form__WEBPACK_IMPORTED_MODULE_20__.getWordSurfaceForm)(this._cardContext) : '';
        const target = deckName ?? 'deck';
        (0,_shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_3__.displayToast)('success', `${word} added to ${target}`);
    }
    startHover() {
        if (!this.isVisibile()) {
            return;
        }
        this.clearTimer();
    }
    stopHover() {
        if (!this.isVisibile()) {
            return;
        }
        if (this._isResizing || this._confirmDialog?.isOpen || this.isDeckPickerOpen()) {
            return;
        }
        if (!this._hidePopupAutomatically) {
            return;
        }
        if (!this._hidePopupDelay) {
            this.hide();
            return;
        }
        this.startTimer();
    }
    handleKeydown(e) {
        if (!document.hasFocus()) {
            return;
        }
        if (e && 'key' in e && e.key === 'Escape' && this.isVisibile()) {
            e.stopPropagation();
            this.hide();
        }
    }
    handleOutsidePointer(e) {
        if (!this.isVisibile() || this._isResizing) {
            return;
        }
        if (this._confirmDialog?.isOpen || this.isDeckPickerOpen()) {
            return;
        }
        if (e.composedPath().includes(this._root)) {
            return;
        }
        this.hide();
    }
    clearTimer() {
        if (this._hideTimer) {
            clearTimeout(this._hideTimer);
        }
    }
    startTimer() {
        this.clearTimer();
        this._hideTimer = setTimeout(() => this.hide(), this._hidePopupDelay);
    }
    clearDwellTimer() {
        if (this._dwellTimer) {
            clearTimeout(this._dwellTimer);
            this._dwellTimer = undefined;
        }
    }
    armDwellTimer(explicit) {
        if (!explicit ||
            !this._autoFailOnDwell ||
            !this._card ||
            this._card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_8__.JitenCardState.REDUNDANT)) {
            return;
        }
        const card = this._card;
        this._dwellTimer = setTimeout(() => {
            this._dwellTimer = undefined;
            void this.autoFail(card);
        }, this._autoFailDwellDuration);
    }
    async autoFail(card) {
        if (_integration_registry__WEBPACK_IMPORTED_MODULE_18__.Registry.isSessionTouched(card.wordId, card.readingIndex) ||
            (await _integration_review_cooldown__WEBPACK_IMPORTED_MODULE_19__.ReviewCooldown.isCoolingDown(card.wordId, card.readingIndex, this._massReviewCooldownHours))) {
            return;
        }
        this._skipHideForCard = `${card.wordId}/${card.readingIndex}`;
        this._grading.gradeCard(card, 'again', undefined, document.title);
        (0,_integration_flash_words__WEBPACK_IMPORTED_MODULE_16__.flashWords)(card.wordId, card.readingIndex, 'fail');
    }
}
Popup.MIN_WIDTH = 250;
Popup.MIN_HEIGHT = 200;


/***/ }),
/* 75 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   invalidateSetConfigurationCache: () => (/* binding */ invalidateSetConfigurationCache),
/* harmony export */   setConfiguration: () => (/* binding */ setConfiguration)
/* harmony export */ });
/* harmony import */ var _extension_write_storage__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(66);
/* harmony import */ var _profile_constants__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(29);
/* harmony import */ var _profiles_state__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(30);



let cachedProfileId = null;
const invalidateSetConfigurationCache = () => {
    cachedProfileId = null;
};
const setConfiguration = async (key, value) => {
    if (!cachedProfileId) {
        cachedProfileId = await (0,_profiles_state__WEBPACK_IMPORTED_MODULE_2__.getActiveProfileId)();
    }
    const profileKey = (0,_profile_constants__WEBPACK_IMPORTED_MODULE_1__.getProfileKey)(cachedProfileId, key);
    await (0,_extension_write_storage__WEBPACK_IMPORTED_MODULE_0__.writeStorage)(profileKey, typeof value === 'object' || Array.isArray(value) ? JSON.stringify(value) : value.toString());
};


/***/ }),
/* 76 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   findElements: () => (/* binding */ findElements)
/* harmony export */ });
function findElements(p0, p1, _) {
    const root = typeof p0 === 'string' ? document : p0;
    const selector = typeof p0 === 'string' ? p0 : p1;
    return Array.from(root.querySelectorAll(selector));
}


/***/ }),
/* 77 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   withElement: () => (/* binding */ withElement)
/* harmony export */ });
/* harmony import */ var _find_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(16);

function withElement(p0, p1, p2) {
    const e = p2
        ? (0,_find_element__WEBPACK_IMPORTED_MODULE_0__.findElement)(p0, p1)
        : (0,_find_element__WEBPACK_IMPORTED_MODULE_0__.findElement)(p0);
    const fn = p2 ?? p1;
    if (e) {
        return fn(e);
    }
}


/***/ }),
/* 78 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FetchStudyDecksCommand: () => (/* binding */ FetchStudyDecksCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class FetchStudyDecksCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'fetchStudyDecks';
    }
}


/***/ }),
/* 79 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ForgetCardCommand: () => (/* binding */ ForgetCardCommand)
/* harmony export */ });
/* harmony import */ var _lib_background_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(19);

class ForgetCardCommand extends _lib_background_command__WEBPACK_IMPORTED_MODULE_0__.BackgroundCommand {
    constructor(wordId, readingIndex) {
        super(wordId, readingIndex);
        this.key = 'forgetCard';
    }
}


/***/ }),
/* 80 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   cleanReading: () => (/* binding */ cleanReading),
/* harmony export */   getPitchDiagramData: () => (/* binding */ getPitchDiagramData)
/* harmony export */ });
const smallNonMora = new Set(['ゃ', 'ゅ', 'ょ', 'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
const splitMorae = (reading) => {
    const morae = [];
    for (const ch of reading) {
        if (morae.length > 0 && smallNonMora.has(ch)) {
            morae[morae.length - 1] += ch;
        }
        else {
            morae.push(ch);
        }
    }
    return morae;
};
const cleanReading = (reading) => reading.replace(/[\u4E00-\u9FFF\u3400-\u4DBF\uFF10-\uFF5A\[\]A-Za-z0-9]/g, '');
const PITCH_COLORS = {
    heiban: '#d20ca3',
    atamadaka: '#ea9316',
    nakadaka: '#27a2ff',
    odaka: '#0cd24d',
    unknown: '#cccccc',
};
const getPitchDiagramData = (reading, pitchNum) => {
    const morae = splitMorae(reading);
    const moraCount = morae.length;
    if (moraCount === 0) {
        return null;
    }
    const pattern = [];
    if (pitchNum === 0) {
        pattern.push(0);
        for (let i = 1; i < moraCount; i++) {
            pattern.push(1);
        }
        pattern.push(1);
    }
    else {
        pattern.push(pitchNum === 1 ? 1 : 0);
        for (let i = 1; i < moraCount; i++) {
            pattern.push(i < pitchNum ? 1 : 0);
        }
        pattern.push(0);
    }
    let patternName;
    if (pitchNum === 0) {
        patternName = 'heiban';
    }
    else if (pitchNum === 1) {
        patternName = 'atamadaka';
    }
    else if (pitchNum === moraCount) {
        patternName = 'odaka';
    }
    else if (pitchNum > 1 && pitchNum < moraCount) {
        patternName = 'nakadaka';
    }
    else {
        patternName = 'unknown';
    }
    return {
        morae,
        pattern,
        patternName,
        color: PITCH_COLORS[patternName] || PITCH_COLORS.unknown,
    };
};


/***/ }),
/* 81 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   playTts: () => (/* binding */ playTts),
/* harmony export */   stopTts: () => (/* binding */ stopTts)
/* harmony export */ });
/* harmony import */ var _extension_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(21);

function stopTts() {
    _extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.sendMessage({ type: 'stopTts' }, () => {
        void _extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.lastError;
    });
}
async function playTts(wordId, readingIndex, voice) {
    const response = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('TTS timeout')), 20_000);
        _extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.sendMessage({ type: 'playTts', wordId, readingIndex, voice }, (res) => {
            clearTimeout(timeout);
            if (_extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.lastError) {
                return reject(new Error(_extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.lastError.message));
            }
            resolve(res);
        });
    });
    if (!response?.ok) {
        throw new Error(response?.error ?? 'TTS playback failed');
    }
}


/***/ }),
/* 82 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   clearPendingHighlight: () => (/* binding */ clearPendingHighlight),
/* harmony export */   flashElements: () => (/* binding */ flashElements),
/* harmony export */   flashWords: () => (/* binding */ flashWords),
/* harmony export */   setPendingHighlight: () => (/* binding */ setPendingHighlight)
/* harmony export */ });
const CLASS_BY_KIND = {
    good: 'jiten-flash-good',
    fail: 'jiten-flash-fail',
};
function flashElements(elements, kind) {
    const cls = CLASS_BY_KIND[kind];
    const list = [...elements];
    for (const element of list) {
        element.classList.remove(cls);
    }
    void document.body.offsetWidth;
    for (const element of list) {
        element.classList.add(cls);
        const onEnd = () => {
            element.classList.remove(cls);
            element.removeEventListener('animationend', onEnd);
        };
        element.addEventListener('animationend', onEnd);
    }
}
function flashWords(wordId, readingIndex, kind) {
    flashElements(document.querySelectorAll(`[wordId="${wordId}"][readingIndex="${readingIndex}"]`), kind);
}
const PENDING_CLASS = 'jiten-review-pending';
function setPendingHighlight(elements) {
    clearPendingHighlight();
    for (const element of elements) {
        element.classList.add(PENDING_CLASS);
    }
}
function clearPendingHighlight() {
    document.querySelectorAll(`.${PENDING_CLASS}`).forEach((element) => {
        element.classList.remove(PENDING_CLASS);
    });
}


/***/ }),
/* 83 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ConfirmDialog: () => (/* binding */ ConfirmDialog)
/* harmony export */ });
/* harmony import */ var _shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(13);

class ConfirmDialog {
    constructor(_shadowRoot, _getPopupPosition) {
        this._shadowRoot = _shadowRoot;
        this._getPopupPosition = _getPopupPosition;
        this._overlay = null;
        this._openedAt = 0;
    }
    get isOpen() {
        return this._overlay !== null;
    }
    show(options) {
        if (this._overlay) {
            return Promise.resolve(false);
        }
        const { message, confirmText = 'Confirm', cancelText = 'Cancel', confirmClass = 'forget', } = options;
        this._openedAt = Date.now();
        this._overlay = this.createOverlay();
        const dialog = this.createDialog(message, confirmText, cancelText, confirmClass);
        this._overlay.appendChild(dialog);
        this._shadowRoot.appendChild(this._overlay);
        return new Promise((resolve) => {
            this._resolvePromise = resolve;
        });
    }
    createOverlay() {
        const { x, y } = this._getPopupPosition();
        const dismissIfReady = () => {
            if (Date.now() - this._openedAt > 300) {
                this.close(false);
            }
        };
        const overlay = (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)('div', {
            id: 'confirm-overlay',
            events: {
                onclick: dismissIfReady,
                ontouchstart: (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    dismissIfReady();
                },
            },
        });
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;
        overlay.style.transform = `translate(${scrollX - x}px, ${scrollY - y}px)`;
        return overlay;
    }
    createDialog(message, confirmText, cancelText, confirmClass) {
        return (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)('div', {
            id: 'confirm-dialog',
            events: {
                onclick: (e) => e.stopPropagation(),
                ontouchstart: (e) => e.stopPropagation(),
            },
            children: [
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)('p', {
                    id: 'confirm-message',
                    innerText: message,
                }),
                (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)('div', {
                    id: 'confirm-buttons',
                    children: [
                        (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)('a', {
                            class: ['outline'],
                            innerText: cancelText,
                            handler: () => this.close(false),
                        }),
                        (0,_shared_dom_create_element__WEBPACK_IMPORTED_MODULE_0__.createElement)('a', {
                            class: ['outline', confirmClass],
                            innerText: confirmText,
                            handler: () => this.close(true),
                        }),
                    ],
                }),
            ],
        });
    }
    close(confirmed) {
        this._overlay?.remove();
        this._overlay = null;
        this._resolvePromise?.(confirmed);
    }
}


/***/ }),
/* 84 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PARTS_OF_SPEECH: () => (/* binding */ PARTS_OF_SPEECH)
/* harmony export */ });
const PARTS_OF_SPEECH = {
    bra: 'Brazilian',
    hob: 'Hokkaido-ben',
    ksb: 'Kansai-ben',
    ktb: 'Kantou-ben',
    kyb: 'Kyoto-ben',
    kyu: 'Kyuushuu-ben',
    nab: 'Nagano-ben',
    osb: 'Osaka-ben',
    rkb: 'Ryuukyuu-ben',
    thb: 'Touhoku-ben',
    tsb: 'Tosa-ben',
    tsug: 'Tsugaru-ben',
    agric: 'agriculture',
    anat: 'anatomy',
    archeol: 'archeology',
    archit: 'architecture',
    art: 'art, aesthetics',
    astron: 'astronomy',
    audvid: 'audiovisual',
    aviat: 'aviation',
    baseb: 'baseball',
    biochem: 'biochemistry',
    biol: 'biology',
    bot: 'botany',
    Buddh: 'Buddhism',
    bus: 'business',
    cards: 'card games',
    chem: 'chemistry',
    Christn: 'Christianity',
    cloth: 'clothing',
    comp: 'computing',
    cryst: 'crystallography',
    name: 'name',
    'name-fem': 'female name',
    'name-male': 'male name',
    'name-given': 'given name',
    'name-surname': 'surname',
    'name-place': 'place name',
    'name-person': 'person name',
    'name-unclass': 'unclassified name',
    'name-station': 'station name',
    'name-organization': 'organization name',
    'name-company': 'company name',
    'name-product': 'product name',
    'name-work': 'work name',
    dent: 'dentistry',
    ecol: 'ecology',
    econ: 'economics',
    elec: 'electricity, elec. eng.',
    electr: 'electronics',
    embryo: 'embryology',
    engr: 'engineering',
    ent: 'entomology',
    film: 'film',
    finc: 'finance',
    fish: 'fishing',
    food: 'food, cooking',
    gardn: 'gardening, horticulture',
    genet: 'genetics',
    geogr: 'geography',
    geol: 'geology',
    geom: 'geometry',
    go: 'go (game)',
    golf: 'golf',
    gramm: 'grammar',
    grmyth: 'Greek mythology',
    hanaf: 'hanafuda',
    horse: 'horse racing',
    kabuki: 'kabuki',
    law: 'law',
    ling: 'linguistics',
    logic: 'logic',
    MA: 'martial arts',
    mahj: 'mahjong',
    manga: 'manga',
    math: 'mathematics',
    mech: 'mechanical engineering',
    med: 'medicine',
    met: 'meteorology',
    mil: 'military',
    mining: 'mining',
    music: 'music',
    noh: 'noh',
    ornith: 'ornithology',
    paleo: 'paleontology',
    pathol: 'pathology',
    pharm: 'pharmacology',
    phil: 'philosophy',
    photo: 'photography',
    physics: 'physics',
    physiol: 'physiology',
    politics: 'politics',
    print: 'printing',
    psy: 'psychiatry',
    psyanal: 'psychoanalysis',
    psych: 'psychology',
    rail: 'railway',
    rommyth: 'Roman mythology',
    Shinto: 'Shinto',
    shogi: 'shogi',
    ski: 'skiing',
    sports: 'sports',
    stat: 'statistics',
    stockm: 'stock market',
    sumo: 'sumo',
    telec: 'telecommunications',
    tradem: 'trademark',
    tv: 'television',
    vidg: 'video games',
    zool: 'zoology',
    abbr: 'abbreviation',
    arch: 'archaic',
    char: 'character',
    chn: "children's language",
    col: 'colloquial',
    company: 'company name',
    creat: 'creature',
    dated: 'dated term',
    dei: 'deity',
    derog: 'derogatory',
    doc: 'document',
    euph: 'euphemistic',
    ev: 'event',
    fam: 'familiar language',
    fem: 'female term or language',
    fict: 'fiction',
    form: 'formal or literary term',
    given: 'given name or forename, gender not specified',
    group: 'group',
    hist: 'historical term',
    hon: 'honorific or respectful (sonkeigo)',
    hum: 'humble (kenjougo)',
    id: 'idiomatic expression',
    joc: 'jocular, humorous term',
    leg: 'legend',
    'm-sl': 'manga slang',
    male: 'male term or language',
    myth: 'mythology',
    'net-sl': 'Internet slang',
    obj: 'object',
    obs: 'obsolete term',
    'on-mim': 'onomatopoeic or mimetic',
    organization: 'organization name',
    oth: 'other',
    person: 'full name of a particular person',
    place: 'place name',
    poet: 'poetical term',
    pol: 'polite (teineigo)',
    product: 'product name',
    proverb: 'proverb',
    quote: 'quotation',
    rare: 'rare term',
    relig: 'religion',
    sens: 'sensitive',
    serv: 'service',
    ship: 'ship name',
    sl: 'slang',
    station: 'railway station',
    surname: 'family or surname',
    uk: 'usually written using kana',
    unclass: 'unclassified name',
    vulg: 'vulgar',
    work: 'work of art, literature, music, etc. name',
    X: 'rude or X-rated term (not displayed in educational software)',
    yoji: 'yojijukugo',
    'adj-f': 'noun or verb acting prenominally',
    'adj-i': 'adjective (keiyoushi)',
    'adj-ix': 'adjective (keiyoushi) - yoi/ii class',
    'adj-kari': "'kari' adjective (archaic)",
    'adj-ku': "'ku' adjective (archaic)",
    'adj-na': 'adjectival nouns or quasi-adjectives (keiyodoshi)',
    'adj-nari': 'archaic/formal form of na-adjective',
    'adj-no': "nouns which may take the genitive case particle 'no'",
    'adj-pn': 'pre-noun adjectival (rentaishi)',
    'adj-shiku': "'shiku' adjective (archaic)",
    'adj-t': "'taru' adjective",
    adv: 'adverb (fukushi)',
    'adv-to': "adverb taking the 'to' particle",
    aux: 'auxiliary',
    'aux-adj': 'auxiliary adjective',
    'aux-v': 'auxiliary verb',
    conj: 'conjunction',
    cop: 'copula',
    ctr: 'counter',
    exp: 'expressions (phrases, clauses, etc.)',
    int: 'interjection (kandoushi)',
    n: 'noun (common) (futsuumeishi)',
    'n-adv': 'adverbial noun (fukushitekimeishi)',
    'n-pr': 'proper noun',
    'n-pref': 'noun, used as a prefix',
    'n-suf': 'noun, used as a suffix',
    'n-t': 'noun (temporal) (jisoumeishi)',
    num: 'numeric',
    pn: 'pronoun',
    pref: 'prefix',
    prt: 'particle',
    suf: 'suffix',
    unc: 'unclassified',
    'v-unspec': 'verb unspecified',
    v1: 'Ichidan verb',
    'v1-s': 'Ichidan verb - kureru special class',
    'v2a-s': "Nidan verb with 'u' ending (archaic)",
    'v2b-k': "Nidan verb (upper class) with 'bu' ending (archaic)",
    'v2b-s': "Nidan verb (lower class) with 'bu' ending (archaic)",
    'v2d-k': "Nidan verb (upper class) with 'dzu' ending (archaic)",
    'v2d-s': "Nidan verb (lower class) with 'dzu' ending (archaic)",
    'v2g-k': "Nidan verb (upper class) with 'gu' ending (archaic)",
    'v2g-s': "Nidan verb (lower class) with 'gu' ending (archaic)",
    'v2h-k': "Nidan verb (upper class) with 'hu/fu' ending (archaic)",
    'v2h-s': "Nidan verb (lower class) with 'hu/fu' ending (archaic)",
    'v2k-k': "Nidan verb (upper class) with 'ku' ending (archaic)",
    'v2k-s': "Nidan verb (lower class) with 'ku' ending (archaic)",
    'v2m-k': "Nidan verb (upper class) with 'mu' ending (archaic)",
    'v2m-s': "Nidan verb (lower class) with 'mu' ending (archaic)",
    'v2n-s': "Nidan verb (lower class) with 'nu' ending (archaic)",
    'v2r-k': "Nidan verb (upper class) with 'ru' ending (archaic)",
    'v2r-s': "Nidan verb (lower class) with 'ru' ending (archaic)",
    'v2s-s': "Nidan verb (lower class) with 'su' ending (archaic)",
    'v2t-k': "Nidan verb (upper class) with 'tsu' ending (archaic)",
    'v2t-s': "Nidan verb (lower class) with 'tsu' ending (archaic)",
    'v2w-s': "Nidan verb (lower class) with 'u' ending and 'we' conjugation (archaic)",
    'v2y-k': "Nidan verb (upper class) with 'yu' ending (archaic)",
    'v2y-s': "Nidan verb (lower class) with 'yu' ending (archaic)",
    'v2z-s': "Nidan verb (lower class) with 'zu' ending (archaic)",
    v4b: "Yodan verb with 'bu' ending (archaic)",
    v4g: "Yodan verb with 'gu' ending (archaic)",
    v4h: "Yodan verb with 'hu/fu' ending (archaic)",
    v4k: "Yodan verb with 'ku' ending (archaic)",
    v4m: "Yodan verb with 'mu' ending (archaic)",
    v4n: "Yodan verb with 'nu' ending (archaic)",
    v4r: "Yodan verb with 'ru' ending (archaic)",
    v4s: "Yodan verb with 'su' ending (archaic)",
    v4t: "Yodan verb with 'tsu' ending (archaic)",
    v5aru: 'Godan verb - -aru special class',
    v5b: "Godan verb with 'bu' ending",
    v5g: "Godan verb with 'gu' ending",
    v5k: "Godan verb with 'ku' ending",
    'v5k-s': 'Godan verb - Iku/Yuku special class',
    v5m: "Godan verb with 'mu' ending",
    v5n: "Godan verb with 'nu' ending",
    v5r: "Godan verb with 'ru' ending",
    'v5r-i': "Godan verb with 'ru' ending (irregular verb)",
    v5s: "Godan verb with 'su' ending",
    v5t: "Godan verb with 'tsu' ending",
    v5u: "Godan verb with 'u' ending",
    'v5u-s': "Godan verb with 'u' ending (special class)",
    v5uru: 'Godan verb - Uru old class verb (old form of Eru)',
    vi: 'intransitive verb',
    vk: 'Kuru verb - special class',
    vn: 'irregular nu verb',
    vr: 'irregular ru verb, plain form ends with -ri',
    vs: 'noun or participle which takes the aux. verb suru',
    'vs-c': 'su verb - precursor to the modern suru',
    'vs-i': 'suru verb - included',
    'vs-s': 'suru verb - special class',
    vt: 'transitive verb',
    vz: 'Ichidan verb - zuru verb (alternative form of -jiru verbs)',
    gikun: 'gikun (meaning as reading) or jukujikun (special kanji reading)',
    ik: 'irregular kana usage',
    ok: 'out-dated or obsolete kana usage',
    sk: 'search-only kana form',
    boxing: 'boxing',
    chmyth: 'Chinese mythology',
    civeng: 'civil engineering',
    figskt: 'figure skating',
    internet: 'Internet',
    jpmyth: 'Japanese mythology',
    min: 'mineralogy',
    motor: 'motorsport',
    prowres: 'professional wrestling',
    surg: 'surgery',
    vet: 'veterinary terms',
    ateji: 'ateji (phonetic) reading',
    iK: 'word containing irregular kanji usage',
    io: 'irregular okurigana usage',
    oK: 'word containing out-dated kanji or kanji usage',
    rK: 'rarely used kanji form',
    sK: 'search-only kanji form',
    rk: 'rarely used kana form',
};


/***/ }),
/* 85 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BackgroundCommandHandlerCollection: () => (/* binding */ BackgroundCommandHandlerCollection)
/* harmony export */ });
/* harmony import */ var _shared_extension_runtime__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(21);

class BackgroundCommandHandlerCollection {
    constructor(...handlers) {
        this.handlers = new Map();
        handlers.forEach((handler) => {
            this.handlers.set(handler.command.name, handler);
        });
    }
    register(handler) {
        this.handlers.set(handler.command.name, handler);
    }
    listen() {
        _shared_extension_runtime__WEBPACK_IMPORTED_MODULE_0__.runtime.onMessage.addListener((request, sender, sendResponse) => {
            const handler = this.handlers.get(request.command);
            if (!handler) {
                return false;
            }
            const handlerResult = handler.handle(sender, ...request.args);
            const promise = Promise.resolve(handlerResult);
            promise
                .then((result) => {
                sendResponse({ success: true, result });
            })
                .catch((error) => {
                sendResponse({ success: false, error });
            });
            return true;
        });
    }
}


/***/ }),
/* 86 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ParseCommandHandler: () => (/* binding */ ParseCommandHandler)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_extension_open_options_page__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(87);
/* harmony import */ var _shared_jiten_request_by_url__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(88);
/* harmony import */ var _shared_messages_background_parse_command__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(18);
/* harmony import */ var _shared_messages_foreground_toast_command__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(90);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(93);






class ParseCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_5__.BackgroundCommandHandler {
    constructor(_parseController) {
        super();
        this._parseController = _parseController;
        this.command = _shared_messages_background_parse_command__WEBPACK_IMPORTED_MODULE_3__.ParseCommand;
        this._failToast = new _shared_messages_foreground_toast_command__WEBPACK_IMPORTED_MODULE_4__.ToastCommand('error', 'Jiten API key is not set. Please set it in the extension settings.');
        this._rejectedToast = new _shared_messages_foreground_toast_command__WEBPACK_IMPORTED_MODULE_4__.ToastCommand('error', 'Jiten API key was rejected by the server. Please update it in the extension settings.');
    }
    async handle(sender, data) {
        const jitenApiKey = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenApiKey');
        if (!jitenApiKey?.length) {
            await this._failToast.call(sender.tab.id);
            await (0,_shared_extension_open_options_page__WEBPACK_IMPORTED_MODULE_1__.openOptionsPage)();
            return;
        }
        if (await (0,_shared_jiten_request_by_url__WEBPACK_IMPORTED_MODULE_2__.isApiTokenRejected)()) {
            await this._rejectedToast.call(sender.tab.id);
            return;
        }
        this._parseController.parseSequences(sender, data);
    }
}


/***/ }),
/* 87 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   openOptionsPage: () => (/* binding */ openOptionsPage)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const openOptionsPage = () => chrome.runtime.openOptionsPage();


/***/ }),
/* 88 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   clearRejectedApiToken: () => (/* binding */ clearRejectedApiToken),
/* harmony export */   isApiTokenRejected: () => (/* binding */ isApiTokenRejected),
/* harmony export */   requestByUrl: () => (/* binding */ requestByUrl)
/* harmony export */ });
/* harmony import */ var _configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _dom_display_toast__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(10);
/* harmony import */ var _connection_errors__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(17);
/* harmony import */ var _rate_limited_error__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(89);
/* provided dependency */ var fetch = __webpack_require__(1)["jitenFetch"];




const CONNECT_TIMEOUT_MS = 10_000;
const DOWNLOAD_STALL_TIMEOUT_MS = 15_000;
const DOWNLOAD_TIMEOUT_MS = 300_000;
const MAX_RETRIES = 3;
const INITIAL_BACKOFF_MS = 500;
const DEFAULT_RETRY_AFTER_MS = 5_000;
const API_KEY_REJECTED_MESSAGE = 'Jiten API key was rejected by the server. Please update it in the extension settings.';
let rejectedApiToken;
const clearRejectedApiToken = () => {
    rejectedApiToken = undefined;
};
const isApiTokenRejected = async () => {
    if (!rejectedApiToken) {
        return false;
    }
    return (await (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenApiKey')) === rejectedApiToken;
};
const DOWNLOAD_STALLED = Symbol('download stalled');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const waitBeforeRetry = (attempt) => {
    const backoff = INITIAL_BACKOFF_MS * 2 ** attempt;
    return wait(backoff + Math.random() * backoff * 0.5);
};
const abortOnTimeout = (controller) => controller.abort(new DOMException('Request timed out', 'TimeoutError'));
const readBody = async (response, controller) => {
    if (!response.body) {
        return response.text();
    }
    const reader = response.body.getReader();
    const chunks = [];
    let stalled = false;
    const onStall = () => {
        stalled = true;
        abortOnTimeout(controller);
    };
    const deadline = setTimeout(() => abortOnTimeout(controller), DOWNLOAD_TIMEOUT_MS);
    let stall = setTimeout(onStall, DOWNLOAD_STALL_TIMEOUT_MS);
    try {
        let chunk = await reader.read();
        while (!chunk.done) {
            chunks.push(chunk.value);
            clearTimeout(stall);
            stall = setTimeout(onStall, DOWNLOAD_STALL_TIMEOUT_MS);
            chunk = await reader.read();
        }
    }
    catch (error) {
        if (stalled) {
            return DOWNLOAD_STALLED;
        }
        throw error;
    }
    finally {
        clearTimeout(deadline);
        clearTimeout(stall);
    }
    return new Blob(chunks).text();
};
const parseRetryAfter = (header) => {
    const seconds = Number(header);
    return header?.trim() && Number.isFinite(seconds) && seconds >= 0
        ? seconds * 1000
        : DEFAULT_RETRY_AFTER_MS;
};
const isRetryable = (error, response) => {
    if (!response) {
        return true;
    }
    const status = response.status;
    return status === 429 || status >= 500;
};
const requestByUrl = async (baseUrl = 'https://api.jiten.moe', action, params, options) => {
    const apiToken = options?.apiToken || (await (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenApiKey'));
    if (!apiToken?.length) {
        (0,_dom_display_toast__WEBPACK_IMPORTED_MODULE_1__.displayToast)('error', 'API Token is not set');
        throw new Error('API Token is not set');
    }
    if (!options?.apiToken && apiToken === rejectedApiToken) {
        throw new Error(API_KEY_REJECTED_MESSAGE);
    }
    const usedUrl = new URL(`${baseUrl}/${action}`);
    let lastError;
    let downloadRetried = false;
    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
        let response;
        const controller = new AbortController();
        const connectTimeout = setTimeout(() => abortOnTimeout(controller), CONNECT_TIMEOUT_MS);
        try {
            response = await fetch(usedUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `ApiKey ${apiToken}`,
                    Accept: 'application/json',
                },
                body: params ? JSON.stringify(params) : undefined,
                signal: controller.signal,
            });
        }
        catch (error) {
            lastError = error;
            if (attempt < MAX_RETRIES - 1) {
                await waitBeforeRetry(attempt);
                continue;
            }
            throw (0,_connection_errors__WEBPACK_IMPORTED_MODULE_2__.toConnectionError)(error);
        }
        finally {
            clearTimeout(connectTimeout);
        }
        if (response.status === 401 || response.status === 403) {
            rejectedApiToken = apiToken;
            throw new Error(API_KEY_REJECTED_MESSAGE);
        }
        if (response.status === 429 && (options?.failFastOnRateLimit || attempt === MAX_RETRIES - 1)) {
            throw new _rate_limited_error__WEBPACK_IMPORTED_MODULE_3__.RateLimitedError(parseRetryAfter(response.headers.get('Retry-After')));
        }
        if (!response.ok && isRetryable(null, response) && attempt < MAX_RETRIES - 1) {
            await waitBeforeRetry(attempt);
            continue;
        }
        let body;
        try {
            body = await readBody(response, controller);
        }
        catch (error) {
            throw (0,_connection_errors__WEBPACK_IMPORTED_MODULE_2__.toConnectionError)(error);
        }
        if (body === DOWNLOAD_STALLED) {
            lastError = new Error(_connection_errors__WEBPACK_IMPORTED_MODULE_2__.JITEN_TIMEOUT_MESSAGE);
            if (!downloadRetried && attempt < MAX_RETRIES - 1) {
                downloadRetried = true;
                await waitBeforeRetry(attempt);
                continue;
            }
            throw lastError;
        }
        const responseObject = JSON.parse(body);
        if ('error_message' in responseObject) {
            throw new Error(responseObject.error_message);
        }
        if (apiToken === rejectedApiToken) {
            rejectedApiToken = undefined;
        }
        return responseObject;
    }
    throw lastError;
};


/***/ }),
/* 89 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RateLimitedError: () => (/* binding */ RateLimitedError)
/* harmony export */ });
class RateLimitedError extends Error {
    constructor(retryAfterMs) {
        super('jiten.moe rate limit reached');
        this.retryAfterMs = retryAfterMs;
    }
}


/***/ }),
/* 90 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ToastCommand: () => (/* binding */ ToastCommand)
/* harmony export */ });
/* harmony import */ var _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(91);

class ToastCommand extends _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__.ForegroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'toast';
    }
}


/***/ }),
/* 91 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ForegroundCommand: () => (/* binding */ ForegroundCommand)
/* harmony export */ });
/* harmony import */ var _extension_get_last_error__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(20);
/* harmony import */ var _extension_tabs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(92);
/* harmony import */ var _command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(22);



class ForegroundCommand extends _command__WEBPACK_IMPORTED_MODULE_2__.Command {
    send(tabId, afterCall) {
        void this.call(tabId, afterCall).catch(() => undefined);
    }
    sendToFrame(tabId, frameId) {
        void this.sendMessage(tabId, { frameId }).catch(() => undefined);
    }
    call(tabId, afterCall) {
        const promise = this.sendMessage(tabId, {});
        return afterCall
            ? promise.then(async (r) => {
                await afterCall(r);
                return r;
            })
            : promise;
    }
    sendMessage(tabId, options) {
        return new Promise((resolve, reject) => {
            _extension_tabs__WEBPACK_IMPORTED_MODULE_1__.tabs.sendMessage(tabId, {
                event: this.key,
                command: this.constructor.name,
                isBroadcast: false,
                args: this.arguments,
            }, options, (response) => {
                const lastError = (0,_extension_get_last_error__WEBPACK_IMPORTED_MODULE_0__.getLastError)();
                if (lastError) {
                    reject(lastError);
                }
                resolve(response);
            });
        });
    }
}


/***/ }),
/* 92 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   tabs: () => (/* binding */ tabs)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const tabs = chrome.tabs;


/***/ }),
/* 93 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BackgroundCommandHandler: () => (/* binding */ BackgroundCommandHandler)
/* harmony export */ });
class BackgroundCommandHandler {
}


/***/ }),
/* 94 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AbortRequestCommandHandler: () => (/* binding */ AbortRequestCommandHandler)
/* harmony export */ });
/* harmony import */ var _shared_messages_background_abort_request_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(39);
/* harmony import */ var _shared_messages_foreground_sequence_aborted_command__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(95);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(93);



class AbortRequestCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__.BackgroundCommandHandler {
    constructor(_parseController) {
        super();
        this._parseController = _parseController;
        this.command = _shared_messages_background_abort_request_command__WEBPACK_IMPORTED_MODULE_0__.AbortRequestCommand;
    }
    handle(sender, sequence) {
        this._parseController.abortSequence(sender, sequence);
        new _shared_messages_foreground_sequence_aborted_command__WEBPACK_IMPORTED_MODULE_1__.SequenceAbortedCommand(sequence).sendToFrame(sender.tab.id, sender.frameId ?? 0);
    }
}


/***/ }),
/* 95 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SequenceAbortedCommand: () => (/* binding */ SequenceAbortedCommand)
/* harmony export */ });
/* harmony import */ var _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(91);

class SequenceAbortedCommand extends _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__.ForegroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'sequenceAborted';
    }
}


/***/ }),
/* 96 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ParseController: () => (/* binding */ ParseController)
/* harmony export */ });
/* harmony import */ var _shared_jiten_rate_limited_error__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(89);
/* harmony import */ var _shared_messages_foreground_sequence_aborted_command__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(95);
/* harmony import */ var _shared_messages_foreground_sequence_error_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(97);
/* harmony import */ var _shared_messages_foreground_sequence_success_command__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(98);
/* harmony import */ var _shared_messages_foreground_toast_command__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(90);
/* harmony import */ var _parser__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(99);






const BATCH_SIZE = 80000;
const MIN_DISPATCH_INTERVAL_MS = 1000;
const MAX_PAUSE_MS = 25_000;
class ParseController {
    constructor() {
        this._pending = new Map();
        this._inFlight = false;
        this._nextDispatchAt = 0;
        this._notifiedFrames = new Set();
    }
    abortSequence(sender, sequenceId) {
        this._pending.delete(this.getKey(sender, sequenceId));
    }
    parseSequences(sender, data) {
        const handles = data.map(([sequenceId, text]) => this.createHandle(sender, sequenceId, text));
        if (this.getPauseRemaining() > MAX_PAUSE_MS) {
            this.cancel(handles);
            return;
        }
        handles.forEach((handle) => this._pending.set(this.getKey(sender, handle.sequenceId), handle));
        this.scheduleDispatch();
    }
    createHandle(sender, sequenceId, text) {
        return {
            sequenceId,
            sender,
            text,
            length: new TextEncoder().encode(text).length + 7,
            resolve: (tokens) => this.reply(sender, new _shared_messages_foreground_sequence_success_command__WEBPACK_IMPORTED_MODULE_3__.SequenceSuccessCommand(sequenceId, tokens)),
            reject: (error) => this.reply(sender, new _shared_messages_foreground_sequence_error_command__WEBPACK_IMPORTED_MODULE_2__.SequenceErrorCommand(sequenceId, error.message)),
        };
    }
    scheduleDispatch() {
        if (this._inFlight || this._timer || !this._pending.size) {
            return;
        }
        const delay = this._nextDispatchAt - Date.now();
        if (delay > 0) {
            this._timer = setTimeout(() => {
                this._timer = undefined;
                this.scheduleDispatch();
            }, delay);
            return;
        }
        void this.dispatch();
    }
    async dispatch() {
        const batch = this.takeBatch();
        this._inFlight = true;
        this._nextDispatchAt = Date.now() + MIN_DISPATCH_INTERVAL_MS;
        try {
            await new _parser__WEBPACK_IMPORTED_MODULE_5__.Parser(batch).parse();
        }
        catch (error) {
            if (error instanceof _shared_jiten_rate_limited_error__WEBPACK_IMPORTED_MODULE_0__.RateLimitedError) {
                this.pause(batch, error.retryAfterMs);
            }
            else {
                batch.handles.forEach((handle) => handle.reject(error));
            }
        }
        finally {
            this._inFlight = false;
            this.scheduleDispatch();
        }
    }
    takeBatch() {
        const batch = { strings: [], handles: [] };
        let length = 0;
        for (const [key, handle] of this._pending) {
            if (batch.handles.length && length + handle.length > BATCH_SIZE) {
                break;
            }
            length += handle.length;
            batch.strings.push(handle.text);
            batch.handles.push(handle);
            this._pending.delete(key);
        }
        return batch;
    }
    pause(batch, retryAfterMs) {
        this._nextDispatchAt = Date.now() + retryAfterMs;
        this._notifiedFrames.clear();
        if (retryAfterMs > MAX_PAUSE_MS) {
            const handles = [...batch.handles, ...this._pending.values()];
            this._pending.clear();
            this.cancel(handles);
            return;
        }
        const requeued = batch.handles.map((h) => [this.getKey(h.sender, h.sequenceId), h]);
        this._pending = new Map([...requeued, ...this._pending]);
        this.notify(batch.handles, `jiten.moe rate limit reached, parsing resumes in ${Math.ceil(retryAfterMs / 1000)}s`);
    }
    cancel(handles) {
        handles.forEach((h) => this.reply(h.sender, new _shared_messages_foreground_sequence_aborted_command__WEBPACK_IMPORTED_MODULE_1__.SequenceAbortedCommand(h.sequenceId)));
        this.notify(handles, `jiten.moe rate limit reached, try again in ${Math.ceil(this.getPauseRemaining() / 1000)}s`);
    }
    notify(handles, message) {
        for (const { sender } of handles) {
            const frameKey = this.getFrameKey(sender);
            if (this._notifiedFrames.has(frameKey)) {
                continue;
            }
            this._notifiedFrames.add(frameKey);
            this.reply(sender, new _shared_messages_foreground_toast_command__WEBPACK_IMPORTED_MODULE_4__.ToastCommand('error', message));
        }
    }
    getPauseRemaining() {
        return this._nextDispatchAt - Date.now();
    }
    reply(sender, command) {
        command.sendToFrame(sender.tab.id, sender.frameId ?? 0);
    }
    getKey(sender, sequenceId) {
        return `${this.getFrameKey(sender)}:${sequenceId}`;
    }
    getFrameKey(sender) {
        return `${sender.tab?.id}:${sender.frameId ?? 0}`;
    }
}


/***/ }),
/* 97 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SequenceErrorCommand: () => (/* binding */ SequenceErrorCommand)
/* harmony export */ });
/* harmony import */ var _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(91);

class SequenceErrorCommand extends _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__.ForegroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'sequenceError';
    }
}


/***/ }),
/* 98 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SequenceSuccessCommand: () => (/* binding */ SequenceSuccessCommand)
/* harmony export */ });
/* harmony import */ var _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(91);

class SequenceSuccessCommand extends _lib_foreground_command__WEBPACK_IMPORTED_MODULE_0__.ForegroundCommand {
    constructor() {
        super(...arguments);
        this.key = 'sequenceSuccess';
    }
}


/***/ }),
/* 99 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Parser: () => (/* binding */ Parser)
/* harmony export */ });
/* harmony import */ var _shared_jiten_parse__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(100);
/* harmony import */ var _pitch_accent_utils__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(102);


const KURU_READINGS = [
    ['ない', 'こ'],
    ['なか', 'こ'],
    ['なく', 'こ'],
    ['なけ', 'こ'],
    ['なきゃ', 'こ'],
    ['れば', 'く'],
    ['りゃ', 'く'],
    ['る', 'く'],
    ['な', 'き'],
    ['た', 'き'],
    ['て', 'き'],
    ['ま', 'き'],
    ['ち', 'き'],
    ['そう', 'き'],
    ['と', 'き'],
    ['や', 'き'],
    ['つ', 'き'],
    ['っ', 'き'],
    ['れ', 'こ'],
    ['ら', 'こ'],
    ['さ', 'こ'],
    ['よ', 'こ'],
    ['い', 'こ'],
    ['ず', 'こ'],
    ['ぬ', 'こ'],
    ['ね', 'こ'],
    ['ん', 'こ'],
];
const URU_READINGS = [
    ['る', 'う'],
    ['べ', 'う'],
];
class Parser {
    constructor(batch) {
        this.batch = batch;
    }
    async parse() {
        const paragraphs = this.batch.strings;
        const { tokens, vocabulary } = await (0,_shared_jiten_parse__WEBPACK_IMPORTED_MODULE_0__.parse)(paragraphs, { failFastOnRateLimit: true });
        const cards = this.vocabToCard(vocabulary);
        const parsedTokens = this.parseTokens(tokens, cards, vocabulary, paragraphs);
        this.addSentenceInfo(paragraphs, parsedTokens);
        for (const [i, handle] of this.batch.handles.entries()) {
            handle.resolve(parsedTokens[i]);
        }
    }
    extractRubiesFromAnnotated(input) {
        const rubies = [];
        const regex = /((?:.|\n)*?)([^\u3040-\u309f\u30a0-\u30ff[\]]+)\[([^\]]+)\]/g;
        let match;
        let currentOffset = 0;
        while ((match = regex.exec(input)) !== null) {
            const prefix = match[1];
            const base = match[2];
            const ruby = match[3];
            currentOffset += prefix.replace(/\[[^\]]*\]/g, '').length;
            const start = currentOffset;
            const length = base.length;
            const end = start + length;
            rubies.push({
                text: ruby,
                start,
                end,
                length,
            });
            currentOffset += length;
        }
        return rubies;
    }
    alignRubiesToSurface(rubies, vocab, paragraph, token) {
        const dictionaryText = vocab.reading.replace(/\[[^\]]*\]/g, '');
        const surface = paragraph.slice(token.start, token.end);
        return rubies.flatMap((ruby) => {
            const base = dictionaryText.slice(ruby.start, ruby.end);
            if (surface.slice(ruby.start, ruby.end) !== base) {
                return [];
            }
            const text = dictionaryText.slice(ruby.end) === 'る'
                ? this.getVerbFinalReading(base, ruby.text, paragraph.slice(token.start + ruby.end))
                : ruby.text;
            if (!text) {
                return [];
            }
            return [{ ...ruby, text, start: token.start + ruby.start, end: token.start + ruby.end }];
        });
    }
    getVerbFinalReading(base, reading, following) {
        if ((base === '来' || base === '來') && reading === 'く') {
            return this.matchFollowing(KURU_READINGS, following);
        }
        if (base === '得' && reading === 'う') {
            return this.matchFollowing(URU_READINGS, following) ?? 'え';
        }
        return reading;
    }
    matchFollowing(table, following) {
        const next = following
            .slice(0, 3)
            .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
        return table.find(([prefix]) => next.startsWith(prefix))?.[1];
    }
    vocabToCard(vocabulary) {
        const CARD_STATE_MAP = {
            0: 'new',
            1: 'young',
            2: 'mature',
            3: 'blacklisted',
            4: 'due',
            5: 'mastered',
            6: 'redundant',
            7: 'suspended',
        };
        return vocabulary.map((vocab) => {
            const { wordId, readingIndex, spelling, reading, frequencyRank, partsOfSpeech, meaningsChunks, meaningsPartOfSpeech, knownState, pitchAccents, studyDeckIds, } = vocab;
            const cardState = knownState
                .map((state) => CARD_STATE_MAP[state])
                .filter((s) => s !== undefined);
            if (cardState.length === 0) {
                cardState.push('mature');
            }
            return {
                wordId,
                readingIndex,
                spelling,
                reading,
                frequencyRank,
                partsOfSpeech: Array.isArray(partsOfSpeech) ? partsOfSpeech : [partsOfSpeech],
                meanings: meaningsChunks.map((glosses, i) => ({
                    glosses,
                    partsOfSpeech: meaningsPartOfSpeech[i],
                })),
                cardState,
                pitchAccents: pitchAccents ?? [],
                wordWithReading: null,
                deckIds: studyDeckIds ?? [],
            };
        });
    }
    buildLookupKey(wordId, readingIndex) {
        return `${wordId}:${readingIndex}`;
    }
    parseTokens(tokens, cards, vocabulary, paragraphs) {
        const vocabMap = new Map();
        const cardMap = new Map();
        for (const v of vocabulary) {
            vocabMap.set(this.buildLookupKey(v.wordId, v.readingIndex), v);
        }
        for (const c of cards) {
            cardMap.set(this.buildLookupKey(c.wordId, c.readingIndex), c);
        }
        return tokens.map((group, i) => {
            let lastPitchClass = '';
            return group.map((token) => {
                const key = this.buildLookupKey(token.wordId, token.readingIndex);
                const vocabEntry = vocabMap.get(key);
                const card = cardMap.get(key);
                const isParticle = card.partsOfSpeech.includes('prt');
                const pitchClass = isParticle ? '' : (0,_pitch_accent_utils__WEBPACK_IMPORTED_MODULE_1__.getPitchClass)(card.pitchAccents, card.reading);
                lastPitchClass = pitchClass || lastPitchClass;
                const dictionaryRubies = vocabEntry?.reading
                    ? this.extractRubiesFromAnnotated(vocabEntry.reading)
                    : [];
                const rubies = vocabEntry
                    ? this.alignRubiesToSurface(dictionaryRubies, vocabEntry, paragraphs[i], token)
                    : [];
                const updated = {
                    ...token,
                    card,
                    pitchClass: lastPitchClass,
                    rubies,
                };
                if (card) {
                    this.assignWordWithReadingJiten(card, dictionaryRubies);
                }
                return updated;
            });
        });
    }
    assignWordWithReadingJiten(card, rubies) {
        if (!rubies.length) {
            return;
        }
        const word = card.spelling.split('');
        if (rubies.some(({ start, length }) => start + length > word.length)) {
            return;
        }
        for (let i = rubies.length - 1; i >= 0; i--) {
            const { text, start, length } = rubies[i];
            word.splice(start + length, 0, `[${text}]`);
        }
        card.wordWithReading = word.join('');
    }
    addSentenceInfo(paragraphs, tokens) {
        paragraphs.forEach((paragraph, i) => {
            const tokenData = tokens[i];
            const sentences = this.splitJapaneseTextIntoSentences(paragraph);
            if (sentences.length === 1) {
                tokenData.forEach((token) => {
                    token.sentence = sentences[0];
                });
                return;
            }
            let offset = 0;
            for (let s = 0; s < sentences.length; s++) {
                const sentence = sentences[s];
                const compareSentence = sentence.replace(/(^[「『])|([。！？」』]$)/g, '');
                const positionInParagraphs = paragraph.substring(offset).indexOf(compareSentence);
                if (positionInParagraphs === -1) {
                    continue;
                }
                const sentenceStart = offset + positionInParagraphs;
                const nextCompareSentence = sentences[s + 1]?.replace(/(^[「『])|([。！？」』]$)/g, '');
                const nextPosition = nextCompareSentence
                    ? paragraph.indexOf(nextCompareSentence, sentenceStart + compareSentence.length)
                    : -1;
                const sentenceEnd = nextPosition !== -1 ? nextPosition : paragraph.length;
                for (const token of tokenData) {
                    if (token.start >= sentenceStart && token.end <= sentenceEnd) {
                        token.sentence = sentence;
                    }
                }
                offset = sentenceStart + compareSentence.length;
            }
        });
    }
    splitJapaneseTextIntoSentences(text) {
        const sentenceEndRegex = /.*?[。！？」』](?=\s?|$)|「.*?」|『.*?』/g;
        const sentences = text.match(sentenceEndRegex) || [];
        return sentences.length
            ? sentences
                .map((sentence) => sentence.trim())
                .filter(Boolean)
                .filter((sentence) => !/^[」』]$/.exec(sentence))
                .map((sentence) => {
                if (/「.*?」|『.*?』/.exec(sentence)) {
                    return sentence;
                }
                const trimmed = sentence.replace(/(^「|『)|(」|』$)/, '');
                return /[。！？]$/.exec(trimmed) ? trimmed : `${trimmed}。`;
            })
            : [text];
    }
}


/***/ }),
/* 100 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   parse: () => (/* binding */ parse)
/* harmony export */ });
/* harmony import */ var _request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);

const parse = async (paragraphs, options) => {
    const result = await (0,_request__WEBPACK_IMPORTED_MODULE_0__.request)('reader/parse', {
        text: paragraphs,
    }, options);
    return result;
};


/***/ }),
/* 101 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   request: () => (/* binding */ request)
/* harmony export */ });
/* harmony import */ var _configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _request_by_url__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(88);


const request = async (action, params, options) => {
    const baseUrl = await (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenApiEndpoint');
    return await (0,_request_by_url__WEBPACK_IMPORTED_MODULE_1__.requestByUrl)(baseUrl, action, params, options);
};


/***/ }),
/* 102 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getPitchClass: () => (/* binding */ getPitchClass)
/* harmony export */ });
const smallNonMora = new Set(['ゃ', 'ゅ', 'ょ', 'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
const countMorae = (reading) => {
    let count = 0;
    for (const ch of reading) {
        if (!smallNonMora.has(ch)) {
            count++;
        }
    }
    return count;
};
const getPitchClass = (pitchAccent, reading) => {
    if (!pitchAccent.length) {
        return '';
    }
    const [accent] = pitchAccent;
    const morae = countMorae(reading);
    if (accent === 0) {
        return 'heiban';
    }
    if (morae === 1 && accent === 1) {
        return 'odaka';
    }
    if (accent === 1) {
        return 'atamadaka';
    }
    if (morae > 0 && accent === morae) {
        return 'odaka';
    }
    if (accent > 1 && accent < morae) {
        return 'nakadaka';
    }
    return 'unknown-pattern';
};


/***/ }),
/* 103 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AddToStudyDeckCommandHandler: () => (/* binding */ AddToStudyDeckCommandHandler)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_jiten_add_to_study_deck__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(104);
/* harmony import */ var _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(63);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(93);




class AddToStudyDeckCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_3__.BackgroundCommandHandler {
    constructor() {
        super(...arguments);
        this.command = _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_2__.AddToStudyDeckCommand;
    }
    async handle(_sender, deckId, wordId, readingIndex, sentence, source) {
        const setSentences = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('setSentences');
        await (0,_shared_jiten_add_to_study_deck__WEBPACK_IMPORTED_MODULE_1__.addToStudyDeck)(deckId, wordId, readingIndex, setSentences ? sentence : undefined, setSentences ? source : undefined);
    }
}


/***/ }),
/* 104 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   addToStudyDeck: () => (/* binding */ addToStudyDeck)
/* harmony export */ });
/* harmony import */ var _configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _request_by_url__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(88);


const addToStudyDeck = async (deckId, wordId, readingIndex, sentence, source) => {
    const baseUrl = await (0,_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('jitenApiEndpoint');
    await (0,_request_by_url__WEBPACK_IMPORTED_MODULE_1__.requestByUrl)(baseUrl, `srs/study-decks/${deckId}/words`, {
        wordId,
        readingIndex,
        occurrences: 1,
        sentence,
        source,
    });
};


/***/ }),
/* 105 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   FetchStudyDecksCommandHandler: () => (/* binding */ FetchStudyDecksCommandHandler),
/* harmony export */   invalidateStudyDecksCache: () => (/* binding */ invalidateStudyDecksCache)
/* harmony export */ });
/* harmony import */ var _shared_jiten_fetch_study_decks__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(106);
/* harmony import */ var _shared_messages_background_fetch_study_decks_command__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(78);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(93);



const CACHE_TTL_MS = 60_000;
let cached;
function invalidateStudyDecksCache() {
    cached = undefined;
}
class FetchStudyDecksCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__.BackgroundCommandHandler {
    constructor() {
        super(...arguments);
        this.command = _shared_messages_background_fetch_study_decks_command__WEBPACK_IMPORTED_MODULE_1__.FetchStudyDecksCommand;
    }
    handle() {
        const now = Date.now();
        if (cached && cached.expiresAt > now) {
            return cached.value;
        }
        const value = (0,_shared_jiten_fetch_study_decks__WEBPACK_IMPORTED_MODULE_0__.fetchStudyDecks)().catch((error) => {
            invalidateStudyDecksCache();
            throw error;
        });
        cached = { value, expiresAt: now + CACHE_TTL_MS };
        return value;
    }
}


/***/ }),
/* 106 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   fetchStudyDecks: () => (/* binding */ fetchStudyDecks)
/* harmony export */ });
/* harmony import */ var _request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);

const fetchStudyDecks = (options) => (0,_request__WEBPACK_IMPORTED_MODULE_0__.request)('srs/reader-study-decks', undefined, options);


/***/ }),
/* 107 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GradeCardCommandHandler: () => (/* binding */ GradeCardCommandHandler)
/* harmony export */ });
/* harmony import */ var _shared_jiten_review__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(108);
/* harmony import */ var _shared_messages_background_grade_card_command__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(64);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(93);



class GradeCardCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__.BackgroundCommandHandler {
    constructor() {
        super(...arguments);
        this.command = _shared_messages_background_grade_card_command__WEBPACK_IMPORTED_MODULE_1__.GradeCardCommand;
    }
    async handle(sender, wordId, readingIndex, rating) {
        await (0,_shared_jiten_review__WEBPACK_IMPORTED_MODULE_0__.review)(rating, wordId, readingIndex);
    }
}


/***/ }),
/* 108 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   review: () => (/* binding */ review)
/* harmony export */ });
/* harmony import */ var _request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);
/* harmony import */ var _types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8);
/* provided dependency */ var crypto = __webpack_require__(1)["readerCrypto"];


const review = (rating, wordId, readingIndex, options) => {
    const ratingValue = _types__WEBPACK_IMPORTED_MODULE_1__.JitenRatingMap[rating];
    const clientRequestId = crypto.randomUUID();
    return (0,_request__WEBPACK_IMPORTED_MODULE_0__.request)('srs/review', { wordId, readingIndex, rating: ratingValue, clientRequestId }, options);
};


/***/ }),
/* 109 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ForgetCardCommandHandler: () => (/* binding */ ForgetCardCommandHandler)
/* harmony export */ });
/* harmony import */ var _shared_jiten_request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);
/* harmony import */ var _shared_messages_background_forget_card_command__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(79);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(93);



class ForgetCardCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_2__.BackgroundCommandHandler {
    constructor() {
        super(...arguments);
        this.command = _shared_messages_background_forget_card_command__WEBPACK_IMPORTED_MODULE_1__.ForgetCardCommand;
    }
    async handle(_sender, wordId, readingIndex) {
        await (0,_shared_jiten_request__WEBPACK_IMPORTED_MODULE_0__.request)('srs/set-vocabulary-state', {
            wordId,
            readingIndex,
            state: 'forget-add',
        });
    }
}


/***/ }),
/* 110 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   RunDeckActionCommandHandler: () => (/* binding */ RunDeckActionCommandHandler)
/* harmony export */ });
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(24);
/* harmony import */ var _shared_jiten_add_vocabulary__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(111);
/* harmony import */ var _shared_jiten_remove_vocabulary__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(112);
/* harmony import */ var _shared_jiten_set_card_sentence__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(113);
/* harmony import */ var _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(70);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(93);






class RunDeckActionCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_5__.BackgroundCommandHandler {
    constructor() {
        super(...arguments);
        this.command = _shared_messages_background_run_deck_action_command__WEBPACK_IMPORTED_MODULE_4__.RunDeckActionCommand;
    }
    async handle(sender, wordId, readingIndex, deck, action, sentence) {
        const addSentence = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_0__.getConfiguration)('setSentences');
        const fn = action === 'add' ? _shared_jiten_add_vocabulary__WEBPACK_IMPORTED_MODULE_1__.addVocabulary : _shared_jiten_remove_vocabulary__WEBPACK_IMPORTED_MODULE_2__.removeVocabulary;
        await fn(deck, wordId, readingIndex);
        if (addSentence && sentence?.length && action === 'add' && deck === 'mining') {
            await (0,_shared_jiten_set_card_sentence__WEBPACK_IMPORTED_MODULE_3__.setCardSentence)(wordId, readingIndex, sentence);
        }
    }
}


/***/ }),
/* 111 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   addVocabulary: () => (/* binding */ addVocabulary)
/* harmony export */ });
/* harmony import */ var _request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);

const addVocabulary = async (deckName, wordId, readingIndex, options) => {
    await (0,_request__WEBPACK_IMPORTED_MODULE_0__.request)('srs/set-vocabulary-state', {
        wordId,
        readingIndex,
        state: `${deckName}-add`,
    }, options);
};


/***/ }),
/* 112 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   removeVocabulary: () => (/* binding */ removeVocabulary)
/* harmony export */ });
/* harmony import */ var _request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);

const removeVocabulary = async (deckName, wordId, readingIndex, options) => {
    await (0,_request__WEBPACK_IMPORTED_MODULE_0__.request)('srs/set-vocabulary-state', {
        wordId,
        readingIndex,
        state: `${deckName}-remove`,
    }, options);
};


/***/ }),
/* 113 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   setCardSentence: () => (/* binding */ setCardSentence)
/* harmony export */ });
/* harmony import */ var _request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);

const setCardSentence = (wordId, readingIndex, sentence, options) => (0,_request__WEBPACK_IMPORTED_MODULE_0__.request)('set-card-sentence', {
    wordId,
    readingIndex,
    sentence,
}, options);


/***/ }),
/* 114 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   UpdateCardStateCommandHandler: () => (/* binding */ UpdateCardStateCommandHandler)
/* harmony export */ });
/* harmony import */ var _shared_jiten_get_card_state__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(115);
/* harmony import */ var _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(68);
/* harmony import */ var _shared_messages_broadcast_card_state_updated_command__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(116);
/* harmony import */ var _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(93);




class UpdateCardStateCommandHandler extends _lib_background_command_handler__WEBPACK_IMPORTED_MODULE_3__.BackgroundCommandHandler {
    constructor() {
        super(...arguments);
        this.command = _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_1__.UpdateCardStateCommand;
    }
    async handle(sender, wordId, readingIndex) {
        const { states, deckIds } = await (0,_shared_jiten_get_card_state__WEBPACK_IMPORTED_MODULE_0__.getCardState)(wordId, readingIndex);
        new _shared_messages_broadcast_card_state_updated_command__WEBPACK_IMPORTED_MODULE_2__.CardStateUpdatedCommand(wordId, readingIndex, states, deckIds).send();
    }
}


/***/ }),
/* 115 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getCardState: () => (/* binding */ getCardState),
/* harmony export */   getCardStates: () => (/* binding */ getCardStates)
/* harmony export */ });
/* harmony import */ var _request__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(101);
/* harmony import */ var _types__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(8);


const CARD_STATE_MAP = {
    0: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.NEW,
    1: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.YOUNG,
    2: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MATURE,
    3: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.BLACKLISTED,
    4: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.DUE,
    5: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.MASTERED,
    6: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.REDUNDANT,
    7: _types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.SUSPENDED,
};
const toCardStateResult = (states, deckIds) => {
    if (!Array.isArray(states) || states.length === 0) {
        return { states: [_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.NEW], deckIds };
    }
    const mapped = states
        .map((state) => CARD_STATE_MAP[state])
        .filter((s) => s !== undefined);
    return { states: mapped.length > 0 ? mapped : [_types__WEBPACK_IMPORTED_MODULE_1__.JitenCardState.NEW], deckIds };
};
const getCardState = async (wordId, readingIndex, options) => {
    const [state] = await getCardStates([[wordId, readingIndex]], options);
    return state;
};
const getCardStates = async (words, options) => {
    if (words.length === 0) {
        return [];
    }
    const result = await (0,_request__WEBPACK_IMPORTED_MODULE_0__.request)('reader/lookup-vocabulary', { words }, options);
    return words.map((_, index) => toCardStateResult(result.result?.[index], result.decks?.[index] ?? []));
};


/***/ }),
/* 116 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CardStateUpdatedCommand: () => (/* binding */ CardStateUpdatedCommand)
/* harmony export */ });
/* harmony import */ var _lib_broadcast_command__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(117);

class CardStateUpdatedCommand extends _lib_broadcast_command__WEBPACK_IMPORTED_MODULE_0__.BroadcastCommand {
    constructor() {
        super(...arguments);
        this.key = 'cardStateUpdated';
    }
}


/***/ }),
/* 117 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   BroadcastCommand: () => (/* binding */ BroadcastCommand)
/* harmony export */ });
/* harmony import */ var _extension_get_last_error__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(20);
/* harmony import */ var _extension_get_tabs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(118);
/* harmony import */ var _extension_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(21);
/* harmony import */ var _extension_tabs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(92);
/* harmony import */ var _command__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(22);





class BroadcastCommand extends _command__WEBPACK_IMPORTED_MODULE_4__.Command {
    send() {
        this.toBackground();
        void (0,_extension_get_tabs__WEBPACK_IMPORTED_MODULE_1__.getTabs)({}).then((tabs) => tabs.forEach((tab) => {
            if (tab.id) {
                this.toForeground(tab.id);
            }
        }));
    }
    getArguments() {
        return {
            event: this.key,
            command: this.constructor.name,
            isBroadcast: true,
            args: this.arguments,
        };
    }
    supressError() {
        (0,_extension_get_last_error__WEBPACK_IMPORTED_MODULE_0__.getLastError)();
        return true;
    }
    toForeground(tabId) {
        _extension_tabs__WEBPACK_IMPORTED_MODULE_3__.tabs.sendMessage(tabId, this.getArguments(), this.supressError);
    }
    toBackground() {
        _extension_runtime__WEBPACK_IMPORTED_MODULE_2__.runtime.sendMessage(this.getArguments(), this.supressError);
    }
}


/***/ }),
/* 118 */
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getTabs: () => (/* binding */ getTabs)
/* harmony export */ });
/* provided dependency */ var chrome = __webpack_require__(1)["chrome"];
const getTabs = (queryInfo) => {
    return new Promise((resolve) => {
        chrome.tabs.query(queryInfo, (tabs) => {
            resolve(tabs);
        });
    });
};


/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _transport__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(1);
/* harmony import */ var _reader_apps_paragraph_reader_paragraph_reader__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(5);
/* harmony import */ var _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(7);
/* harmony import */ var _reader_apps_parser_automatic_parser__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(50);
/* harmony import */ var _reader_apps_popup_popup_manager__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(57);
/* harmony import */ var _reader_apps_text_highlighter_text_highlighter__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(35);
/* harmony import */ var _reader_background_worker_lib_background_command_handler_collection__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(85);
/* harmony import */ var _reader_background_worker_parser_parse_command_handler__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(86);
/* harmony import */ var _reader_background_worker_parser_abort_request_command_handler__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(94);
/* harmony import */ var _reader_background_worker_parser_parse_controller__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(96);
/* harmony import */ var _reader_background_worker_jiten_card_actions_add_to_study_deck_command_handler__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(103);
/* harmony import */ var _reader_background_worker_jiten_card_actions_fetch_study_decks_command_handler__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(105);
/* harmony import */ var _reader_background_worker_jiten_card_actions_grade_card_command_handler__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(107);
/* harmony import */ var _reader_background_worker_jiten_card_actions_forget_card_command_handler__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(109);
/* harmony import */ var _reader_background_worker_jiten_card_actions_run_deck_action_command_handler__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(110);
/* harmony import */ var _reader_background_worker_jiten_card_actions_update_card_state_command_handler__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(114);
/* harmony import */ var _shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(32);
/* harmony import */ var _shared_messages_background_fetch_study_decks_command__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(78);
/* harmony import */ var _shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(24);
/* harmony import */ var _shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(10);
/* harmony import */ var _shared_messages_receiving_receive_background_message__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(40);
/* harmony import */ var _shared_jiten_get_card_state__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(115);
/* harmony import */ var _shared_jiten_types__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(8);
/* harmony import */ var _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(63);
/* harmony import */ var _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(68);
/* harmony import */ var _shared_format_sentence__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(61);
/* harmony import */ var _reader_apps_integration_word_surface_form__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(49);



























const blockSelector = 'p, h1, h2, h3, h4, h5, h6, pre, li, td, div, section, blockquote';
let started = false;
class EpubParagraphReader extends _reader_apps_paragraph_reader_paragraph_reader__WEBPACK_IMPORTED_MODULE_1__.ParagraphReader {
    displayCategory(node) {
        if (node !== this.node && node instanceof Element && node.matches(blockSelector))
            return 'none';
        return super.displayCategory(node);
    }
}
class EpubParser extends _reader_apps_parser_automatic_parser__WEBPACK_IMPORTED_MODULE_3__.AutomaticParser {
    constructor() {
        super(...arguments);
        this.getParagraphsFn = (...args) => new EpubParagraphReader(...args).read().filter((paragraph) => paragraph.some(({ node }) => /[\u3040-\u30ff\p{Script=Han}]/u.test(node.data)));
    }
    init() {
        const chapter = document.getElementById('reader-content');
        if (!chapter)
            return;
        this._visibleObserver?.observe(chapter);
        chapter.querySelectorAll(blockSelector).forEach((block) => this._visibleObserver?.observe(block));
    }
}
class QuoteParser extends EpubParser {
    init() { }
    async parse(quote) {
        this.installAppStyles();
        const passes = [];
        await new Promise((resolve) => {
            _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.batchController.registerNode(quote, {
                onEmpty: () => resolve(),
                onComplete: resolve,
                applyFn: (fragments, tokens) => {
                    const highlighter = new _reader_apps_text_highlighter_text_highlighter__WEBPACK_IMPORTED_MODULE_5__.TextHighlighter(fragments, tokens);
                    passes.push(highlighter.applyAsync());
                },
            });
            _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.batchController.parseBatches();
        });
        await Promise.all(passes);
    }
}
let quoteParser;
let activeWord;
let parsedQuote;
function quoteWords() {
    return Array.from(document.querySelectorAll('#reader-content .jiten-word[ajb]:not(.unparsed)'));
}
function baseText(contents) {
    contents.querySelectorAll('rt, rp, .mangatan-logical-marker').forEach((annotation) => annotation.remove());
    return contents.textContent ?? '';
}
function wordRange(word, root) {
    const range = document.createRange();
    range.selectNodeContents(root);
    range.setEndBefore(word);
    const start = baseText(range.cloneContents());
    return [start.length, start.length + baseText(word.cloneNode(true)).length];
}
function wordStart(word) {
    return wordRange(word, document.getElementById('reader-content'))[0];
}
function openQuoteWord(word) {
    if (!word)
        return null;
    activeWord = word;
    word.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const quote = document.getElementById('reader-content');
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.popupManager.touch(word, new MouseEvent('click'), quote.dataset.text);
    return wordRange(word, quote);
}
window.setMangatanJitenQuote = async (text, offset) => {
    const quote = document.getElementById('reader-content');
    quote.dataset.text = text;
    quote.textContent = text;
    parsedQuote = undefined;
    activeWord = undefined;
    await quoteParser.parse(quote);
    const words = quoteWords();
    const index = words.findIndex((word) => wordStart(word) > offset);
    return openQuoteWord(words[index < 0 ? words.length - 1 : Math.max(0, index - 1)]);
};
window.moveMangatanJitenQuote = (delta) => {
    if (parsedQuote && activeWord) {
        const quote = document.getElementById('reader-content');
        const [start, end] = wordRange(activeWord, quote);
        const correction = document.createDocumentFragment();
        correction.append(...quote.childNodes);
        quote.append(parsedQuote);
        const words = quoteWords();
        const neighbor = delta < 0
            ? words.reverse().find((word) => wordRange(word, quote)[1] <= start)
            : words.find((word) => wordStart(word) >= end);
        if (!neighbor) {
            parsedQuote.append(...quote.childNodes);
            quote.append(correction);
            return openQuoteWord(activeWord);
        }
        parsedQuote = undefined;
        return openQuoteWord(neighbor);
    }
    const words = quoteWords();
    const index = activeWord ? words.indexOf(activeWord) : -1;
    return openQuoteWord(words[Math.min(words.length - 1, Math.max(0, index + delta))]);
};
window.getMangatanJitenQuoteSelection = () => {
    const quote = document.getElementById('reader-content');
    return activeWord && quote.contains(activeWord) ? wordRange(activeWord, quote) : null;
};
window.openMangatanJitenSearchResult = async (entry, start, end) => {
    const quote = document.getElementById('reader-content');
    const text = quote.dataset.text;
    if (!Number.isInteger(start) || !Number.isInteger(end) ||
        start < 0 || end <= start || end > text.length)
        return null;
    const { states, deckIds } = await (0,_shared_jiten_get_card_state__WEBPACK_IMPORTED_MODULE_21__.getCardState)(entry.wordId, entry.readingIndex, {
        failFastOnRateLimit: true,
    });
    if (quote.dataset.text !== text)
        return null;
    const card = { ...entry, cardState: states, deckIds, pitchAccents: [] };
    const word = document.createElement('span');
    word.classList.add('jiten-word', ...states);
    word.setAttribute('ajb', 'true');
    word.setAttribute('wordId', String(card.wordId));
    word.setAttribute('readingIndex', String(card.readingIndex));
    word.textContent = text.slice(start, end);
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.addCard(card, word);
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.wordEventDelegator.setSentence(word, text);
    if (!parsedQuote) {
        parsedQuote = document.createDocumentFragment();
        parsedQuote.append(...quote.childNodes);
    }
    quote.replaceChildren(text.slice(0, start), word, text.slice(end));
    return openQuoteWord(word);
};
function handleAdjustLookup(event) {
    const { word, sentence } = event.detail;
    const chapter = document.getElementById('reader-content');
    if (!(word instanceof HTMLElement) || !chapter.contains(word))
        return;
    const block = word.closest(blockSelector) ?? chapter;
    let [start, end] = wordRange(word, block);
    let text = baseText(block.cloneNode(true));
    const sentenceStart = sentence ? text.lastIndexOf(sentence, start) : -1;
    if (sentence && sentenceStart >= 0 && end <= sentenceStart + sentence.length) {
        text = sentence;
        start -= sentenceStart;
        end -= sentenceStart;
    }
    else {
        const boundary = /[。！？!?\n]/g;
        const stops = Array.from(text.matchAll(boundary), (match) => match.index + 1);
        const before = stops.filter((stop) => stop <= start).pop() ?? 0;
        const after = stops.find((stop) => stop >= end) ?? text.length;
        text = text.slice(before, after);
        start -= before;
        end -= before;
    }
    if (start >= end || end > text.length)
        return;
    void window.flutter_inappwebview.callHandler('jitenAdjustLookup', { text, start, end });
}
window.reviewMangatanJitenQuote = (rating) => {
    const event = new MouseEvent('click');
    switch (rating) {
        case 'again': return _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.events.emit('jitenReviewNothing', event);
        case 'hard': return _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.events.emit('jitenReviewHard', event);
        case 'good': return _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.events.emit('jitenReviewOkay', event);
        case 'easy': return _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.events.emit('jitenReviewEasy', event);
    }
};
window.getMangatanJitenWordLists = async () => {
    const card = activeWord && _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.getCardFromElement(activeWord);
    if (!card || card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_22__.JitenCardState.REDUNDANT))
        return null;
    const wordLists = (await new _shared_messages_background_fetch_study_decks_command__WEBPACK_IMPORTED_MODULE_17__.FetchStudyDecksCommand().call())
        .filter((deck) => deck.deckType === _shared_jiten_types__WEBPACK_IMPORTED_MODULE_22__.StudyDeckType.STATIC_WORD_LIST);
    return {
        wordId: card.wordId,
        readingIndex: card.readingIndex,
        decks: wordLists.map(({ userStudyDeckId, name }) => ({
            id: userStudyDeckId,
            name,
            added: card.deckIds.includes(userStudyDeckId),
        })),
    };
};
window.addMangatanJitenQuoteToDeck = async (deckId, wordId, readingIndex) => {
    const card = activeWord && _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.getCardFromElement(activeWord);
    if (!activeWord || !card || card.wordId !== wordId || card.readingIndex !== readingIndex ||
        card.deckIds.includes(deckId) || card.cardState.includes(_shared_jiten_types__WEBPACK_IMPORTED_MODULE_22__.JitenCardState.REDUNDANT))
        return false;
    const text = document.getElementById('reader-content').dataset.text;
    const sentence = (0,_shared_format_sentence__WEBPACK_IMPORTED_MODULE_25__.formatSentenceWithMarkers)(text, (0,_reader_apps_integration_word_surface_form__WEBPACK_IMPORTED_MODULE_26__.getWordSurfaceForm)(activeWord));
    await new _shared_messages_background_add_to_study_deck_command__WEBPACK_IMPORTED_MODULE_23__.AddToStudyDeckCommand(deckId, wordId, readingIndex, sentence, document.title).call();
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.updateCard(wordId, readingIndex, card.cardState, [...card.deckIds, deckId]);
    new _shared_messages_background_update_card_state_command__WEBPACK_IMPORTED_MODULE_24__.UpdateCardStateCommand(wordId, readingIndex).send();
    return true;
};
window.startMangatanJitenReader = async (markIPlusOne, lookupMode = false) => {
    if (started)
        return;
    const chapter = document.getElementById('reader-content');
    if (!chapter)
        return;
    started = true;
    chapter.toggleAttribute('data-mangatan-quote', lookupMode);
    (0,_transport__WEBPACK_IMPORTED_MODULE_0__.configure)(markIPlusOne);
    const parser = new _reader_background_worker_parser_parse_controller__WEBPACK_IMPORTED_MODULE_9__.ParseController();
    new _reader_background_worker_lib_background_command_handler_collection__WEBPACK_IMPORTED_MODULE_6__.BackgroundCommandHandlerCollection(new _reader_background_worker_parser_parse_command_handler__WEBPACK_IMPORTED_MODULE_7__.ParseCommandHandler(parser), new _reader_background_worker_parser_abort_request_command_handler__WEBPACK_IMPORTED_MODULE_8__.AbortRequestCommandHandler(parser), new _reader_background_worker_jiten_card_actions_add_to_study_deck_command_handler__WEBPACK_IMPORTED_MODULE_10__.AddToStudyDeckCommandHandler(), new _reader_background_worker_jiten_card_actions_fetch_study_decks_command_handler__WEBPACK_IMPORTED_MODULE_11__.FetchStudyDecksCommandHandler(), new _reader_background_worker_jiten_card_actions_grade_card_command_handler__WEBPACK_IMPORTED_MODULE_12__.GradeCardCommandHandler(), new _reader_background_worker_jiten_card_actions_forget_card_command_handler__WEBPACK_IMPORTED_MODULE_13__.ForgetCardCommandHandler(), new _reader_background_worker_jiten_card_actions_run_deck_action_command_handler__WEBPACK_IMPORTED_MODULE_14__.RunDeckActionCommandHandler(), new _reader_background_worker_jiten_card_actions_update_card_state_command_handler__WEBPACK_IMPORTED_MODULE_15__.UpdateCardStateCommandHandler()).listen();
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.textHighlighterOptions.skipFurigana = true;
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.textHighlighterOptions.markIPlus1 = markIPlusOne;
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.textHighlighterOptions.newStates = await (0,_shared_configuration_get_configuration__WEBPACK_IMPORTED_MODULE_18__.getConfiguration)('newStates');
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.popupManager = new _reader_apps_popup_popup_manager__WEBPACK_IMPORTED_MODULE_4__.PopupManager();
    _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.wordEventDelegator.initialise();
    if (!lookupMode) {
        document.addEventListener('mangatan-jiten-adjust', handleAdjustLookup);
    }
    (0,_shared_messages_receiving_receive_background_message__WEBPACK_IMPORTED_MODULE_20__.receiveBackgroundMessage)('toast', _shared_dom_display_toast__WEBPACK_IMPORTED_MODULE_19__.displayToast);
    (0,_shared_messages_receiving_on_broadcast_message__WEBPACK_IMPORTED_MODULE_16__.onBroadcastMessage)('cardStateUpdated', (wordId, readingIndex, state, deckIds) => {
        _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.updateCard(wordId, readingIndex, state, deckIds);
    });
    void new _shared_messages_background_fetch_study_decks_command__WEBPACK_IMPORTED_MODULE_17__.FetchStudyDecksCommand().call().then((decks) => {
        _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.setStudyDecks(decks);
        _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.refreshDeckMembership();
    }).catch(() => { });
    const meta = {
        host: '<all_urls>',
        auto: true,
        allFrames: false,
        filter: 'rt, rp, .mangatan-logical-marker',
        parseVisibleObserver: true,
    };
    if (lookupMode) {
        quoteParser = new QuoteParser(meta);
        _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.parsers.push(quoteParser);
        window.addEventListener('click', (event) => {
            if (!(event.target instanceof Element))
                return;
            const word = event.target.closest('#reader-content .jiten-word[ajb]:not(.unparsed)');
            if (word)
                activeWord = word;
        }, { capture: true });
    }
    else {
        _reader_apps_integration_registry__WEBPACK_IMPORTED_MODULE_2__.Registry.parsers.push(new EpubParser(meta));
    }
};

})();

/******/ })()
;