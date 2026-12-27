const KEY = "abth-listen-log";
/** Beneath what the page's storage holds, which counts two bytes a letter. */
const MOST_LETTERS = 1_800_000;
const KEEP_EVERY_LINES = 10;

/** What the listener made of each second, kept on the device from one visit to the next. */
export class ListenLog {
  #text = localStorage.getItem(KEY) ?? "";
  #unsaved = 0;

  add(line: string): void {
    this.#text += `${line}\n`;
    if (this.#text.length > MOST_LETTERS) {
      this.#text = this.#text.slice(this.#text.indexOf("\n", MOST_LETTERS / 4) + 1);
    }
    this.#unsaved++;
    if (this.#unsaved >= KEEP_EVERY_LINES) {
      this.save();
    }
  }

  save(): void {
    localStorage.setItem(KEY, this.#text);
    this.#unsaved = 0;
  }

  get text(): string {
    return this.#text;
  }
}
