import {identifierWarnings} from './study-intake-client.mjs';
import {CATEGORIES} from './study-core.mjs';

// This rejects a few common identifiers. It cannot establish anonymity.
export function hasRisk(text) {
  const value = text.normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g, '');
  return identifierWarnings(value).length > 0 ||
    /\b(?:\d[ .-]?){8,11}\b/u.test(value) ||
    /(?:navn|name|adresse|address|saksnr|saksnummer|case id|innsatt|født|born|fnr)\s*[:#]\s*[\p{L}\d]/iu.test(value) ||
    /\b(?:innsatt|inmate|prisoner)\s*#?\s*\d{3,}/iu.test(value) ||
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD]/u.test(value);
}

// Fixed vocabulary only. Do not add quotes, filenames, dates, hashes or text lengths.
export function topicCodes(text) {
  return CATEGORIES.filter(({pattern}) => pattern.test(text)).map(({id}) => id);
}
