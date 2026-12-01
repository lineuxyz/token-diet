// Token estimate for text an agent host loads into context.
//
// The folk rule chars/4 is wrong for current Claude models: on our 12-file calibration set it
// underestimated every file, by 11% to 56% (evals/results/token-calibration.json). This
// estimator counts two things tokenizers split on and uses two weights fitted to real counts
// measured with the Claude Code CLI (evals/calibrate-tokens.mjs). It is still an estimate;
// docs/how-it-works.md reports its measured error.

export const WEIGHTS = Object.freeze({
  wordPiece: 1.2, // per run of up to 6 ASCII letters
  mark: 1.15, // per digit group, symbol, line break, indent run; non-ASCII chars count double
});
const WORD_PIECE_CHARS = 6;
const DIGIT_GROUP = 3;
const NON_ASCII_MARKS = 2;

export function textFeatures(text) {
  let wordPieces = 0;
  for (const word of text.match(/[A-Za-z]+/g) ?? []) wordPieces += Math.ceil(word.length / WORD_PIECE_CHARS);
  let digitGroups = 0;
  for (const num of text.match(/[0-9]+/g) ?? []) digitGroups += Math.ceil(num.length / DIGIT_GROUP);
  const symbols = (text.match(/[^A-Za-z0-9\s\u0080-￿]/g) ?? []).length;
  const lineBreaks = (text.match(/\n/g) ?? []).length;
  const indentRuns = (text.match(/\n[ \t]+/g) ?? []).length;
  const nonAscii = (text.match(/[\u0080-￿]/g) ?? []).length;
  return { wordPieces, marks: digitGroups + symbols + lineBreaks + indentRuns + NON_ASCII_MARKS * nonAscii };
}

export function estimateTokens(text) {
  if (!text) return 0;
  const f = textFeatures(text);
  return Math.round(f.wordPieces * WEIGHTS.wordPiece + f.marks * WEIGHTS.mark);
}
