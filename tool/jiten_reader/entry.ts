import { configure } from './transport';
import type { DisplayCategory } from '@reader/apps/batches/types';
import { ParagraphReader } from '@reader/apps/paragraph-reader/paragraph-reader';
import { Registry } from '@reader/apps/integration/registry';
import { AutomaticParser } from '@reader/apps/parser/automatic.parser';
import { PopupManager } from '@reader/apps/popup/popup-manager';
import { TextHighlighter } from '@reader/apps/text-highlighter/text-highlighter';
import { BackgroundCommandHandlerCollection } from '@reader/background-worker/lib/background-command-handler-collection';
import { ParseCommandHandler } from '@reader/background-worker/parser/parse-command.handler';
import { AbortRequestCommandHandler } from '@reader/background-worker/parser/abort-request-command.handler';
import { ParseController } from '@reader/background-worker/parser/parse.controller';
import { AddToStudyDeckCommandHandler } from '@reader/background-worker/jiten-card-actions/add-to-study-deck-command.handler';
import { FetchStudyDecksCommandHandler } from '@reader/background-worker/jiten-card-actions/fetch-study-decks-command.handler';
import { GradeCardCommandHandler } from '@reader/background-worker/jiten-card-actions/grade-card-command.handler';
import { ForgetCardCommandHandler } from '@reader/background-worker/jiten-card-actions/forget-card-command.handler';
import { RunDeckActionCommandHandler } from '@reader/background-worker/jiten-card-actions/run-deck-action-command.handler';
import { UpdateCardStateCommandHandler } from '@reader/background-worker/jiten-card-actions/update-card-state-command.handler';
import { onBroadcastMessage } from '@shared/messages/receiving/on-broadcast-message';
import { FetchStudyDecksCommand } from '@shared/messages/background/fetch-study-decks.command';
import { getConfiguration } from '@shared/configuration/get-configuration';
import { displayToast } from '@shared/dom/display-toast';
import { receiveBackgroundMessage } from '@shared/messages/receiving/receive-background-message';
import { getCardState } from '@shared/jiten/get-card-state';
import { JitenCardState, StudyDeckType, type JitenCard } from '@shared/jiten/types';
import { AddToStudyDeckCommand } from '@shared/messages/background/add-to-study-deck.command';
import { UpdateCardStateCommand } from '@shared/messages/background/update-card-state.command';
import { formatSentenceWithMarkers } from '@shared/format-sentence';
import { getWordSurfaceForm } from '@reader/apps/integration/word-surface-form';

const blockSelector = 'p, h1, h2, h3, h4, h5, h6, pre, li, td, div, section, blockquote';
let started = false;

class EpubParagraphReader extends ParagraphReader {
  protected override displayCategory(node: Node): DisplayCategory {
    // Nested blocks have their own visibility checks. Skip their text here
    // while preserving inline text in their parent block.
    if (node !== this.node && node instanceof Element && node.matches(blockSelector)) return 'none';
    return super.displayCategory(node);
  }
}

class EpubParser extends AutomaticParser {
  protected override getParagraphsFn = (...args: ConstructorParameters<typeof EpubParagraphReader>) =>
    new EpubParagraphReader(...args).read().filter((paragraph) =>
      paragraph.some(({ node }) => /[\u3040-\u30ff\p{Script=Han}]/u.test(node.data)),
    );

  protected override init(): void {
    const chapter = document.getElementById('reader-content');
    if (!chapter) return;
    this._visibleObserver?.observe(chapter);
    chapter.querySelectorAll(blockSelector).forEach((block) => this._visibleObserver?.observe(block));
  }
}

class QuoteParser extends EpubParser {
  protected override init(): void {}

  public async parse(quote: HTMLElement): Promise<void> {
    this.installAppStyles();
    const passes: Promise<void>[] = [];
    await new Promise<void>((resolve) => {
      Registry.batchController.registerNode(quote, {
        onEmpty: () => resolve(),
        onComplete: resolve,
        applyFn: (fragments, tokens) => {
          // The pinned highlighter's public apply returns before its DOM work
          // finishes. Wait for that work before selecting a highlighted word.
          const highlighter = new TextHighlighter(fragments, tokens) as unknown as {
            applyAsync(): Promise<void>;
          };
          passes.push(highlighter.applyAsync());
        },
      });
      Registry.batchController.parseBatches();
    });
    await Promise.all(passes);
  }
}

let quoteParser: QuoteParser | undefined;
let activeWord: HTMLElement | undefined;
let parsedQuote: DocumentFragment | undefined;

function quoteWords(): HTMLElement[] {
  return Array.from(document.querySelectorAll('#reader-content .jiten-word[ajb]:not(.unparsed)'));
}

function baseText(contents: Element | DocumentFragment): string {
  contents.querySelectorAll('rt, rp, .mangatan-logical-marker').forEach((annotation) => annotation.remove());
  return contents.textContent ?? '';
}

function wordRange(word: HTMLElement, root: HTMLElement): [number, number] {
  const range = document.createRange();
  range.selectNodeContents(root);
  range.setEndBefore(word);
  const start = baseText(range.cloneContents());
  return [start.length, start.length + baseText(word.cloneNode(true) as Element).length];
}

function wordStart(word: HTMLElement): number {
  return wordRange(word, document.getElementById('reader-content')!)[0];
}

function openQuoteWord(word: HTMLElement | undefined): number[] | null {
  if (!word) return null;
  activeWord = word;
  word.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const quote = document.getElementById('reader-content')!;
  Registry.popupManager.touch(word, new MouseEvent('click'), quote.dataset.text);
  return wordRange(word, quote);
}

(window as any).setMangatanJitenQuote = async (text: string, offset: number): Promise<number[] | null> => {
  const quote = document.getElementById('reader-content')!;
  quote.dataset.text = text;
  quote.textContent = text;
  parsedQuote = undefined;
  activeWord = undefined;
  await quoteParser!.parse(quote);
  const words = quoteWords();
  const index = words.findIndex((word) => wordStart(word) > offset);
  return openQuoteWord(words[index < 0 ? words.length - 1 : Math.max(0, index - 1)]);
};

(window as any).moveMangatanJitenQuote = (delta: number): number[] | null => {
  if (parsedQuote && activeWord) {
    const quote = document.getElementById('reader-content')!;
    const [start, end] = wordRange(activeWord, quote);
    // Compare offsets after restoring the original parser markup.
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

(window as any).getMangatanJitenQuoteSelection = (): number[] | null => {
  const quote = document.getElementById('reader-content')!;
  return activeWord && quote.contains(activeWord) ? wordRange(activeWord, quote) : null;
};

type DictionaryCard = Omit<JitenCard, 'cardState' | 'deckIds' | 'pitchAccents'>;

(window as any).openMangatanJitenSearchResult = async (
  entry: DictionaryCard, start: number, end: number,
): Promise<number[] | null> => {
  const quote = document.getElementById('reader-content')!;
  const text = quote.dataset.text!;
  if (!Number.isInteger(start) || !Number.isInteger(end) ||
      start < 0 || end <= start || end > text.length) return null;

  const { states, deckIds } = await getCardState(entry.wordId, entry.readingIndex, {
    failFastOnRateLimit: true,
  });
  if (quote.dataset.text !== text) return null;
  const card: JitenCard = { ...entry, cardState: states, deckIds, pitchAccents: [] };
  const word = document.createElement('span');
  word.classList.add('jiten-word', ...states);
  word.setAttribute('ajb', 'true');
  word.setAttribute('wordId', String(card.wordId));
  word.setAttribute('readingIndex', String(card.readingIndex));
  word.textContent = text.slice(start, end);
  Registry.addCard(card, word);
  Registry.wordEventDelegator.setSentence(word, text);
  if (!parsedQuote) {
    parsedQuote = document.createDocumentFragment();
    parsedQuote.append(...quote.childNodes);
  }
  quote.replaceChildren(text.slice(0, start), word, text.slice(end));
  return openQuoteWord(word);
};

function handleAdjustLookup(event: Event, lookupMode: boolean): void {
  const { word, sentence } = (event as CustomEvent<{ word?: HTMLElement; sentence?: string }>).detail;
  const chapter = document.getElementById('reader-content')!;
  if (!(word instanceof HTMLElement) || !chapter.contains(word)) return;
  const block = lookupMode ? chapter : word.closest<HTMLElement>(blockSelector) ?? chapter;
  let [start, end] = wordRange(word, block);
  let text = lookupMode ? chapter.dataset.text! : baseText(block.cloneNode(true) as Element);
  if (!lookupMode) {
    const sentenceStart = sentence ? text.lastIndexOf(sentence, start) : -1;
    if (sentence && sentenceStart >= 0 && end <= sentenceStart + sentence.length) {
      text = sentence;
      start -= sentenceStart;
      end -= sentenceStart;
    } else {
      const boundary = /[。！？!?\n]/g;
      const stops = Array.from(text.matchAll(boundary), (match) => match.index + 1);
      const before = stops.filter((stop) => stop <= start).pop() ?? 0;
      const after = stops.find((stop) => stop >= end) ?? text.length;
      text = text.slice(before, after);
      start -= before;
      end -= before;
    }
  }
  if (start >= end || end > text.length) return;
  void (window as any).flutter_inappwebview.callHandler(
    'jitenAdjustLookup', { text, start, end },
  );
}

(window as any).reviewMangatanJitenQuote = (rating: string): void => {
  const event = new MouseEvent('click');
  switch (rating) {
    case 'again': return Registry.events.emit('jitenReviewNothing', event);
    case 'hard': return Registry.events.emit('jitenReviewHard', event);
    case 'good': return Registry.events.emit('jitenReviewOkay', event);
    case 'easy': return Registry.events.emit('jitenReviewEasy', event);
  }
};

(window as any).getMangatanJitenWordLists = async () => {
  const card = activeWord && Registry.getCardFromElement(activeWord);
  if (!card || card.cardState.includes(JitenCardState.REDUNDANT)) return null;
  const wordLists = (await new FetchStudyDecksCommand().call())
    .filter((deck) => deck.deckType === StudyDeckType.STATIC_WORD_LIST);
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

(window as any).addMangatanJitenQuoteToDeck = async (
  deckId: number, wordId: number, readingIndex: number,
): Promise<boolean> => {
  const card = activeWord && Registry.getCardFromElement(activeWord);
  if (!activeWord || !card || card.wordId !== wordId || card.readingIndex !== readingIndex ||
      card.deckIds.includes(deckId) || card.cardState.includes(JitenCardState.REDUNDANT)) return false;
  const text = document.getElementById('reader-content')!.dataset.text!;
  const sentence = formatSentenceWithMarkers(text, getWordSurfaceForm(activeWord));
  await new AddToStudyDeckCommand(deckId, wordId, readingIndex, sentence, document.title).call();
  Registry.updateCard(wordId, readingIndex, card.cardState, [...card.deckIds, deckId]);
  new UpdateCardStateCommand(wordId, readingIndex).send();
  return true;
};

(window as any).startMangatanJitenReader = async (markIPlusOne: boolean, lookupMode = false): Promise<void> => {
  if (started) return;
  const chapter = document.getElementById('reader-content');
  if (!chapter) return;
  started = true;
  configure(markIPlusOne);

  const parser = new ParseController();
  new BackgroundCommandHandlerCollection(
    new ParseCommandHandler(parser),
    new AbortRequestCommandHandler(parser),
    new AddToStudyDeckCommandHandler(),
    new FetchStudyDecksCommandHandler(),
    new GradeCardCommandHandler(),
    new ForgetCardCommandHandler(),
    new RunDeckActionCommandHandler(),
    new UpdateCardStateCommandHandler(),
  ).listen();

  Registry.textHighlighterOptions.skipFurigana = true;
  Registry.textHighlighterOptions.markIPlus1 = markIPlusOne;
  Registry.textHighlighterOptions.newStates = await getConfiguration('newStates');
  Registry.popupManager = new PopupManager();
  Registry.wordEventDelegator.initialise();
  document.addEventListener('mangatan-jiten-adjust', (event) => handleAdjustLookup(event, lookupMode));
  receiveBackgroundMessage('toast', displayToast);
  onBroadcastMessage('cardStateUpdated', (wordId, readingIndex, state, deckIds) => {
    Registry.updateCard(wordId, readingIndex, state, deckIds);
  });
  void new FetchStudyDecksCommand().call().then((decks) => {
    Registry.setStudyDecks(decks);
    Registry.refreshDeckMembership();
  }).catch(() => {});

  const meta = {
    host: '<all_urls>',
    auto: true,
    allFrames: false,
    filter: 'rt, rp, .mangatan-logical-marker',
    parseVisibleObserver: true,
  };
  if (lookupMode) {
    quoteParser = new QuoteParser(meta);
    Registry.parsers.push(quoteParser);
    window.addEventListener('click', (event) => {
      if (!(event.target instanceof Element)) return;
      const word = event.target.closest<HTMLElement>('#reader-content .jiten-word[ajb]:not(.unparsed)');
      if (word) activeWord = word;
    }, { capture: true });
  } else {
    Registry.parsers.push(new EpubParser(meta));
  }
};
