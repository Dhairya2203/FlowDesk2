import { useEffect, useState } from 'react';

const WORDS = [
  'love',
  'care',
  'creativity',
  'curiosity',
  'dedication',
  'passion',
  'purpose',
  'teamwork',
];

export default function BuiltWithTypewriter() {
  const [wordIndex, setWordIndex] = useState(0);
  const [letterCount, setLetterCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = WORDS[wordIndex];
    let timeout;

    if (!deleting && letterCount < word.length) {
      timeout = setTimeout(() => setLetterCount((count) => count + 1), 85);
    } else if (!deleting) {
      timeout = setTimeout(() => setDeleting(true), 1200);
    } else if (letterCount > 0) {
      timeout = setTimeout(() => setLetterCount((count) => count - 1), 45);
    } else {
      setDeleting(false);
      setWordIndex((index) => (index + 1) % WORDS.length);
    }

    return () => clearTimeout(timeout);
  }, [wordIndex, letterCount, deleting]);

  return (
    <span className="inline-block text-flow-blue cursor" aria-label={WORDS[wordIndex]}>
      {WORDS[wordIndex].slice(0, letterCount)}
    </span>
  );
}
