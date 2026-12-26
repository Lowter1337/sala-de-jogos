export function answerEditDistance(input, label) {
  let twoRowsBack;
  let previous = Array.from({ length: label.length + 1 }, (_, index) => index);
  for (let i = 1; i <= input.length; i++) {
    const current = [i];
    for (let j = 1; j <= label.length; j++) {
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1,
        previous[j - 1] + (input[i - 1] === label[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && input[i - 1] === label[j - 2] && input[i - 2] === label[j - 1]) {
        current[j] = Math.min(current[j], twoRowsBack[j - 2] + 1);
      }
    }
    twoRowsBack = previous;
    previous = current;
  }
  return previous[label.length];
}

export function noteQuestionKey(question) {
  return question.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function noteQuestionRepeated(key, history) {
  const input = key.replaceAll(' ', '');
  if (!input) return false;
  const numbers = input.match(/\p{N}+/gu)?.join(',') ?? '';
  for (const used of history) {
    const previous = used.replaceAll(' ', '');
    if (input === previous) return true;
    const length = Math.min(input.length, previous.length);
    const tolerance = length >= 16 ? 2 : length >= 7 ? 1 : 0;
    if (tolerance && Math.abs(input.length - previous.length) <= tolerance &&
        numbers === (previous.match(/\p{N}+/gu)?.join(',') ?? '') &&
        answerEditDistance(input, previous) <= tolerance) return true;
  }
  return false;
}
