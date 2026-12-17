const MIN_QUOTE_LENGTH = 8;

function tidy(text: string): string {
  return text
    .replace(/[​-‍﻿]/g, "")
    .replace(/[“”„]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * True when the model's quote appears word for word in the source.
 * This is how a summary proves it came from Wiktionary rather than from the model's memory.
 */
export function isGrounded(quote: string, source: string): boolean {
  const tidyQuote = tidy(quote);
  return tidyQuote.length >= MIN_QUOTE_LENGTH && tidy(source).includes(tidyQuote);
}
