'use client';

import { useState, useEffect } from 'react';
import type { JSX } from 'react';
import { Roboto_Flex } from 'next/font/google';
import Link from 'next/link';
import styles from './styles.module.css';

// Load Roboto Flex as a variable font
const robotoFlex = Roboto_Flex({
  subsets: ['latin'],
  display: 'swap',
});

export default function TypographyExperiments() {
  const [text, setText] = useState('Type something amazing!');
  const [circularText, setCircularText] = useState<JSX.Element[]>([]);

  // Function to create circular text
  useEffect(() => {
    const chars = text.split('');
    const radius = 100; // Radius of the circle
    const elements = chars.map((char, i) => {
      const angle = (i * 2 * Math.PI) / chars.length;
      const style = {
        transform: `
          rotate(${angle}rad)
          translateX(${radius}px)
          rotate(${-angle}rad)
        `,
      };
      return (
        <span key={i} style={style}>
          {char}
        </span>
      );
    });
    setCircularText(elements);
  }, [text]);

  // Function to create wavy text
  const createWavyText = (text: string) => {
    return text.split('').map((char, i) => (
      <span
        key={i}
        style={{
          animationDelay: `${i * 0.1}s`,
        }}
      >
        {char}
      </span>
    ));
  };

  // Function to create glitch text
  const createGlitchText = (text: string) => {
    return (
      <>
        {text}
        <span aria-hidden="true">{text}</span>
        <span aria-hidden="true">{text}</span>
      </>
    );
  };

  return (
    <div className={styles.container}>
      <Link href="/" className={styles.backButton}>
        ← Back to Home
      </Link>

      <h1 className={styles.title}>Typography Experiments</h1>

      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter your text here"
        className={styles.input}
        aria-label="Text to apply typography effects"
      />

      <div className={styles.effectsContainer}>
        {/* 3D Skewed Text */}
        <div className={styles.effectCard}>
          <div className={styles.skewedText}>{text}</div>
        </div>

        {/* Circular Text */}
        <div className={styles.effectCard}>
          <div className={styles.circularText} role="presentation">
            {circularText}
          </div>
        </div>

        {/* Wavy Text */}
        <div className={styles.effectCard}>
          <div className={styles.wavyText}>{createWavyText(text)}</div>
        </div>

        {/* Variable Font Demo */}
        <div className={styles.effectCard}>
          <div className={`${styles.variableText} ${robotoFlex.className}`}>
            {text}
          </div>
        </div>

        {/* Gradient Text */}
        <div className={styles.effectCard}>
          <div className={styles.gradientText}>{text}</div>
        </div>

        {/* Glitch Text */}
        <div className={styles.effectCard}>
          <div className={styles.glitchText}>{createGlitchText(text)}</div>
        </div>
      </div>
    </div>
  );
} 