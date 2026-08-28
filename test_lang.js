import checkWord from 'check-word';
const words = checkWord('en');

const testCases = ["fgghj", "hello", "thendi", "ok", "yes", "this", "adipoli", "a"];
for (const word of testCases) {
  console.log(`${word}: ${words.check(word)}`);
}
