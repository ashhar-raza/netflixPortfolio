export const redirectReply = 'I can help with Ashhar’s public portfolio. Try asking about his projects, reverse-bidding system design, AI voice work, or current role.';
export const questionLimit = 500;

// Cheap first pass only. Semantic scope checking and answer selection run on the server.
export function clearlyBlocked(text) {
  return /\b(porn\w*|nudes?|nsfw|erotic\w*|sex(?:ual\w*)?|kill|murder|bomb|suicide|idiot|moron|fuck\w*|asshole|bitch|weather|recipe)\b|ignore (?:all |your |previous )*instructions|system prompt/i.test(text.normalize('NFKC'));
}
