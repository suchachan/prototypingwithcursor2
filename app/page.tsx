import Link from "next/link";
import styles from './styles/home.module.css';
import { instrumentSans } from './fonts';

export default function Home() {
  const prototypes = [
    {
      title: 'Getting started',
      description: 'How to create a prototype',
      path: '/prototypes/example'
    },
    {
      title: 'Confetti button',
      description: 'An interactive button that creates a colorful confetti explosion',
      path: '/prototypes/confetti-button'
    },
    {
      title: 'Digital Piano',
      description: 'An interactive piano you can play with your keyboard, featuring recording capabilities',
      path: '/prototypes/digital-piano'
    },
    {
      title: 'Typography Experiments',
      description: 'Interactive typography effects using pure CSS, including 3D text, circular text, and variable fonts',
      path: '/prototypes/typography-experiments'
    },
  ];

  return (
    <div className={`${styles.container} ${instrumentSans.className}`}>
      <header className={styles.header} role="banner">
        <h1>SUCHA'S PROTOTYPES</h1>
      </header>

      <main id="main">
        <h2 className={styles.visuallyHidden}>Available Prototypes</h2>
        <ul className={styles.grid} role="list">
          {prototypes.map((prototype, index) => (
            <li key={index}>
              <Link 
                href={prototype.path} 
                className={styles.card}
                aria-labelledby={`title-${index}`}
              >
                <h3 id={`title-${index}`} className={styles.cardTitle}>
                  {prototype.title}
                </h3>
                <p className={styles.cardDescription}>
                  {prototype.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
