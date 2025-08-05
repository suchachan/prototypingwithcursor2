'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import styles from './styles.module.css';

// Piano key definitions with precise frequencies
const KEYS = [
  // First octave
  { note: 'C', key: 'z', octave: 4, label: 'C', freq: 261.63 },
  { note: 'C#', key: 's', octave: 4, isBlack: true, label: 'C#', freq: 277.18 },
  { note: 'D', key: 'x', octave: 4, label: 'D', freq: 293.66 },
  { note: 'D#', key: 'd', octave: 4, isBlack: true, label: 'D#', freq: 311.13 },
  { note: 'E', key: 'c', octave: 4, label: 'E', freq: 329.63 },
  { note: 'F', key: 'v', octave: 4, label: 'F', freq: 349.23 },
  { note: 'F#', key: 'g', octave: 4, isBlack: true, label: 'F#', freq: 369.99 },
  { note: 'G', key: 'b', octave: 4, label: 'G', freq: 392.00 },
  { note: 'G#', key: 'h', octave: 4, isBlack: true, label: 'G#', freq: 415.30 },
  { note: 'A', key: 'n', octave: 4, label: 'A', freq: 440.00 },
  { note: 'A#', key: 'j', octave: 4, isBlack: true, label: 'A#', freq: 466.16 },
  { note: 'B', key: 'm', octave: 4, label: 'B', freq: 493.88 },
  // Second octave
  { note: 'C', key: 'q', octave: 5, label: 'C', freq: 523.25, isMiddleC: true },
  { note: 'C#', key: '2', octave: 5, isBlack: true, label: 'C#', freq: 554.37 },
  { note: 'D', key: 'w', octave: 5, label: 'D', freq: 587.33 },
  { note: 'D#', key: '3', octave: 5, isBlack: true, label: 'D#', freq: 622.25 },
  { note: 'E', key: 'e', octave: 5, label: 'E', freq: 659.26 },
  { note: 'F', key: 'r', octave: 5, label: 'F', freq: 698.46 },
  { note: 'F#', key: '5', octave: 5, isBlack: true, label: 'F#', freq: 739.99 },
  { note: 'G', key: 't', octave: 5, label: 'G', freq: 783.99 },
  { note: 'G#', key: '6', octave: 5, isBlack: true, label: 'G#', freq: 830.61 },
  { note: 'A', key: 'y', octave: 5, label: 'A', freq: 880.00 },
  { note: 'A#', key: '7', octave: 5, isBlack: true, label: 'A#', freq: 932.33 },
  { note: 'B', key: 'u', octave: 5, label: 'B', freq: 987.77 },
  { note: 'C', key: 'i', octave: 6, label: 'C', freq: 1046.50 },
];

export default function DigitalPiano() {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Array<{ note: string; timestamp: number }>>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeOscillatorsRef = useRef<Map<string, { oscillator: OscillatorNode, gain: GainNode }>>(new Map());

  // Initialize audio context on first interaction
  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  };

  // Create a more complex waveform for piano-like sound
  const createPianoWaveform = (audioContext: AudioContext) => {
    const real = new Float32Array([0, 0.4, 0.4, 1, 0.3, 0.2, 0.1, 0.05]);
    const imag = new Float32Array(real.length);
    const wave = audioContext.createPeriodicWave(real, imag);
    return wave;
  };

  // Play a note using Web Audio API with improved sound
  const playNote = (key: (typeof KEYS)[0]) => {
    try {
      const audioContext = initAudioContext();
      
      // Stop any existing note for this key
      stopNote(key.key);

      // Create oscillator and gain nodes
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      const masterGain = audioContext.createGain();
      masterGain.gain.value = 0.5; // Master volume

      // Set up audio routing
      oscillator.connect(gainNode);
      gainNode.connect(masterGain);
      masterGain.connect(audioContext.destination);

      // Use custom waveform
      oscillator.setPeriodicWave(createPianoWaveform(audioContext));
      oscillator.frequency.value = key.freq;

      // Apply envelope
      const now = audioContext.currentTime;
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(1, now + 0.02); // Attack
      gainNode.gain.exponentialRampToValueAtTime(0.3, now + 0.5); // Decay
      gainNode.gain.exponentialRampToValueAtTime(0.00001, now + 2); // Release

      oscillator.start();
      oscillator.stop(now + 2);

      // Store the active oscillator and gain node
      activeOscillatorsRef.current.set(key.key, { oscillator, gain: gainNode });

      // Cleanup
      oscillator.onended = () => {
        oscillator.disconnect();
        gainNode.disconnect();
        masterGain.disconnect();
        activeOscillatorsRef.current.delete(key.key);
      };
    } catch (error) {
      console.error('Error playing note:', error);
    }
  };

  // Stop a currently playing note
  const stopNote = (keyId: string) => {
    const active = activeOscillatorsRef.current.get(keyId);
    if (active) {
      const { oscillator, gain } = active;
      const now = audioContextRef.current!.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.1);
      oscillator.stop(now + 0.1);
      activeOscillatorsRef.current.delete(keyId);
    }
  };

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = KEYS.find(k => k.key === e.key.toLowerCase());
      if (key && !pressedKeys.has(e.key)) {
        playNote(key);
        setPressedKeys(prev => new Set(prev).add(e.key));
        if (isRecording) {
          setRecording(prev => [...prev, { note: key.note + key.octave, timestamp: Date.now() }]);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (pressedKeys.has(e.key)) {
        stopNote(e.key);
        setPressedKeys(prev => {
          const next = new Set(prev);
          next.delete(e.key);
          return next;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      // Cleanup audio
      activeOscillatorsRef.current.forEach(({ oscillator, gain }) => {
        oscillator.stop();
        oscillator.disconnect();
        gain.disconnect();
      });
      activeOscillatorsRef.current.clear();
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(console.error);
      }
    };
  }, [pressedKeys, isRecording]);

  // Play back recorded notes
  const playRecording = async () => {
    if (recording.length === 0 || isPlaying) return;
    
    setIsPlaying(true);
    
    try {
      for (let i = 0; i < recording.length; i++) {
        const note = recording[i];
        const delay = i === 0 ? 0 : note.timestamp - recording[i-1].timestamp;
        await new Promise(resolve => setTimeout(resolve, delay));
        const key = KEYS.find(k => k.note + k.octave === note.note);
        if (key) {
          playNote(key);
        }
      }
    } catch (error) {
      console.error('Error playing recording:', error);
    } finally {
      setIsPlaying(false);
    }
  };

  return (
    <div className={styles.container}>
      <Link href="/" className={styles.backButton}>
        ← Back to Home
      </Link>

      <h1 className={styles.title}>Digital Piano</h1>
      
      <div className={styles.pianoContainer}>
        <div className={styles.keyboard} role="group" aria-label="Piano keyboard">
          {/* First render white keys as the base layer */}
          {KEYS.filter(key => !key.isBlack).map((key) => (
            <div
              key={key.note + key.octave}
              className={`${styles.key} ${pressedKeys.has(key.key) ? styles.keyPressed : ''}`}
              onClick={() => playNote(key)}
              role="button"
              aria-label={`${key.note}${key.octave} (${key.key} key)`}
              data-note={key.note}
            >
              {key.key}
            </div>
          ))}
          
          {/* Then render black keys on top */}
          {KEYS.filter(key => key.isBlack).map((key) => (
            <div
              key={key.note + key.octave}
              className={`${styles.blackKey} ${pressedKeys.has(key.key) ? styles.blackKeyPressed : ''}`}
              onClick={() => playNote(key)}
              role="button"
              aria-label={`${key.note}${key.octave} (${key.key} key)`}
              data-note={key.note.replace('#', 'S')} // Use the note name for positioning
            >
              {key.key}
            </div>
          ))}
        </div>

        <div className={styles.keyboardInstructions}>
          <p>First octave: Z,X,C,V,B,N,M (white keys) and S,D,G,H,J (black keys)</p>
          <p>Second octave: Q,W,E,R,T,Y,U,I (white keys) and 2,3,5,6,7 (black keys)</p>
          <p>Middle C is highlighted in gray</p>
        </div>

        <div className={styles.controls}>
          <button
            className={`${styles.button} ${isRecording ? styles.activeButton : ''}`}
            onClick={() => {
              if (!isRecording) {
                setRecording([]);
              }
              setIsRecording(!isRecording);
            }}
            aria-pressed={isRecording}
          >
            {isRecording ? 'Stop Recording' : 'Start Recording'}
          </button>
          
          <button
            className={`${styles.button} ${isPlaying ? styles.activeButton : ''}`}
            onClick={playRecording}
            disabled={recording.length === 0 || isPlaying}
            aria-disabled={recording.length === 0 || isPlaying}
          >
            {isPlaying ? 'Playing...' : 'Play Recording'}
          </button>
        </div>
      </div>
    </div>
  );
} 