import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DifficultyTier } from '@/data/types';
import { audioEngine } from '@/game/systems/audioEngine';
import type { MiniGamePlayProps } from './RainbowRaceGame';

interface DancePadSpec {
  id: number;
  label: string;
  symbol: string;
  color: string;
}

const DANCE_PADS: DancePadSpec[] = [
  { id: 0, label: 'Harp', symbol: '♪', color: '#ff7eb8' },
  { id: 1, label: 'Bell', symbol: '★', color: '#ffd24c' },
  { id: 2, label: 'Chime', symbol: '✦', color: '#56d6f5' },
  { id: 3, label: 'Flute', symbol: '✿', color: '#b084ff' },
  { id: 4, label: 'Drum', symbol: '◆', color: '#5ad69a' },
];

const DANCE_CONFIG: Record<
  DifficultyTier,
  { padCount: number; lengths: number[]; beatMs: number }
> = {
  'little-explorer': { padCount: 4, lengths: [2, 2, 3], beatMs: 520 },
  'magical-helper': { padCount: 4, lengths: [3, 4, 4, 5], beatMs: 420 },
  'master-caretaker': { padCount: 5, lengths: [4, 5, 6, 6], beatMs: 340 },
};

export const UnicornDancePartyGame: React.FC<MiniGamePlayProps> = ({
  difficulty,
  animalPortrait,
  animalName,
  onFinish,
}) => {
  const cfg = DANCE_CONFIG[difficulty];
  const pads = useMemo(() => DANCE_PADS.slice(0, cfg.padCount), [cfg.padCount]);

  // Deterministic-feeling pleasant pentatonic phrases
  const phrases = useMemo(() => {
    return cfg.lengths.map((len, pIdx) =>
      Array.from({ length: len }, (_, i) => (pIdx * 2 + i * 3 + 1) % cfg.padCount),
    );
  }, [cfg.lengths, cfg.padCount]);

  const [phraseIdx, setPhraseIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [showingDemo, setShowingDemo] = useState(true);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('Watch the glowing dance steps!');

  const mistakesRef = useRef(0);
  const scoreRef = useRef(0);
  const finishedRef = useRef(false);
  const startTimeRef = useRef(Date.now());
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  const playDemo = useCallback(
    (seq: number[]) => {
      clearTimers();
      setShowingDemo(true);
      setStepIdx(0);
      setFeedback('Watch the glowing dance steps!');

      seq.forEach((padId, i) => {
        const tOn = window.setTimeout(() => {
          setLitPad(padId);
          audioEngine.playSparkleChime();
        }, i * cfg.beatMs + 180);
        const tOff = window.setTimeout(() => {
          setLitPad(null);
        }, i * cfg.beatMs + Math.floor(cfg.beatMs * 0.72) + 180);
        timersRef.current.push(tOn, tOff);
      });

      const tDone = window.setTimeout(() => {
        setShowingDemo(false);
        setFeedback('Your turn! Tap the pads in order!');
      }, seq.length * cfg.beatMs + 260);
      timersRef.current.push(tDone);
    },
    [cfg.beatMs, clearTimers],
  );

  useEffect(() => {
    playDemo(phrases[0]);
    return clearTimers;
  }, [clearTimers, phrases, playDemo]);

  const handlePadTap = useCallback(
    (padId: number) => {
      if (finishedRef.current || showingDemo) return;
      const currentSeq = phrases[phraseIdx];
      if (!currentSeq) return;

      setLitPad(padId);
      const tClear = window.setTimeout(() => setLitPad(null), 180);
      timersRef.current.push(tClear);

      if (padId === currentSeq[stepIdx]) {
        audioEngine.playSparkleChime();
        scoreRef.current += 15;
        setScore(scoreRef.current);

        const nextStep = stepIdx + 1;
        if (nextStep >= currentSeq.length) {
          scoreRef.current += 30 * (phraseIdx + 1);
          setScore(scoreRef.current);

          const nextPhrase = phraseIdx + 1;
          if (nextPhrase >= phrases.length) {
            finishedRef.current = true;
            const perfectBonus = mistakesRef.current === 0 ? 75 : 0;
            const ach = mistakesRef.current === 0 ? ['melody-maestro'] : [];
            audioEngine.playCelebration();
            onFinish({
              score: scoreRef.current + perfectBonus,
              streak: phrases.length,
              durationMs: Date.now() - startTimeRef.current,
              unlockedAchievements: ach,
            });
          } else {
            setPhraseIdx(nextPhrase);
            setFeedback('Wonderful dance! Next melody!');
            playDemo(phrases[nextPhrase]);
          }
        } else {
          setStepIdx(nextStep);
          setFeedback(`Great! ${nextStep}/${currentSeq.length}`);
        }
      } else {
        audioEngine.playButtonPop();
        mistakesRef.current += 1;
        setFeedback('Oops, silly spin! Watch again!');
        playDemo(currentSeq);
      }
    },
    [onFinish, phraseIdx, phrases, playDemo, showingDemo, stepIdx],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < pads.length) {
        handlePadTap(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePadTap, pads.length]);

  const currentSeq = phrases[phraseIdx] ?? [];

  return (
    <div className="rv-mg-arena rv-dance-arena">
      <div className="rv-mg-hud-strip">
        <span>Score: <strong>{score}</strong></span>
        <span>Melody: <strong>{phraseIdx + 1}/{phrases.length}</strong></span>
        <span>Step: <strong>{stepIdx}/{currentSeq.length}</strong></span>
        <span className="rv-mg-feedback">{feedback}</span>
      </div>

      <div className="rv-dance-stage">
        <div className={`rv-dance-dancer ${litPad !== null ? 'is-dancing' : ''}`}>
          <img src={animalPortrait} alt={animalName} />
        </div>
        <div className="rv-dance-sequence-dots" aria-label="Melody step preview">
          {currentSeq.map((pId, i) => (
            <span
              key={i}
              className={`rv-dance-dot ${i < stepIdx ? 'is-done' : ''}`}
              style={{
                background: i < stepIdx || difficulty === 'little-explorer' ? DANCE_PADS[pId].color : undefined,
              }}
            >
              {difficulty === 'little-explorer' || i < stepIdx ? DANCE_PADS[pId].symbol : '•'}
            </span>
          ))}
        </div>
      </div>

      <div className="rv-dance-pads" role="group" aria-label="Musical dance pads">
        {pads.map((pad) => (
          <button
            key={pad.id}
            type="button"
            className={`rv-dance-pad ${litPad === pad.id ? 'is-lit' : ''}`}
            style={{ ['--pad-color' as string]: pad.color }}
            disabled={showingDemo}
            aria-label={`${pad.label} pad`}
            onPointerDown={(e) => {
              e.preventDefault();
              handlePadTap(pad.id);
            }}
          >
            <span className="rv-dance-pad-symbol">{pad.symbol}</span>
            <span className="rv-dance-pad-label">{pad.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
