/**
 * The Character view as on the Claude Design board 6 (UI v0.20, BRDC-HUD-015): a portrait
 * beside the level and experience, the calling's own line, three attribute tiles, Mind,
 * Horror and Insanity as pips, the gift and the weakness side by side, and the talents as
 * a track of three stops.
 */
import type { CSSProperties } from 'react';
import { ATTRIBUTES, ATTRIBUTE_NAME, HORROR_FLIP, INSANITY_END, TALENTS, TALENT_LEVELS, classOf, maxMind, relicOf, streakDots, xpForNext } from '@es3/core';
import type { Adventurer, LevelChoice } from '@es3/core';
import { CALLING } from './TaleOpening.js';
import { Term } from './TaleTerms.js';
import { TaleLevel } from './TaleLevel.js';

const DOES: Readonly<Record<string, string>> = { courage: 'fight', attention: 'notice', composure: 'hold' };

/** A portrait in the calling's colour: a figure under the aurora, framed in gold. */
function Portrait({ colour, gilt }: { colour: string; gilt: number }) {
  return (
    <svg className="char-portrait" viewBox="0 0 96 116" aria-hidden="true" focusable="false" style={{ '--calling': colour, '--gilt': gilt } as CSSProperties}>
      <rect x="1" y="1" width="94" height="114" rx="12" className="char-portrait__frame" />
      <path d="M0 46 C24 30 60 52 96 36" className="char-portrait__aurora" />
      <path d="M14 115 C14 88 28 78 48 78 S82 88 82 115Z" className="char-portrait__coat" />
      <path d="M40 78 L48 96 L56 78" className="char-portrait__collar" />
      <ellipse cx="48" cy="56" rx="15" ry="18" className="char-portrait__face" />
      <path d="M30 48 C32 32 64 32 66 48 L62 50 H34Z" className="char-portrait__hat" />
      <path d="M41 68 Q48 71 55 68" className="char-portrait__mouth" />
    </svg>
  );
}

function Pips({ n, of, tone }: { n: number; of: number; tone: 'mind' | 'horror' | 'insanity' }) {
  return (
    <span className="char-pips" data-tone={tone} aria-hidden="true">
      {Array.from({ length: of }, (_, i) => <i key={i} data-on={i < n || undefined} />)}
    </span>
  );
}

export function TaleCharacter({ adventurer: a, onRaise }: { adventurer: Adventurer; onRaise?: ((c: LevelChoice) => void) | undefined }) {
  const cls = classOf(a.cls);
  const need = xpForNext(a);
  const learned = a.talents?.length ?? 0;
  const relics = (a.relics ?? []).map(relicOf).filter((r) => r !== undefined);
  const next = TALENTS[a.cls][learned];
  return (
    <div className="char">
      <div className="char-head">
        <Portrait colour={CALLING[a.cls].colour} gilt={a.talents?.length ?? 0} />
        <div className="char-head__main">
          <p className="char-calling">{cls.role}</p>
          <p className="char-name">{cls.name}</p>
          <p className="char-level"><strong>Level {a.levels}</strong><span>{a.xp} / {need} XP</span></p>
          <div className="pack-xp" role="progressbar" aria-label="Experience to the next level" aria-valuemin={0} aria-valuemax={need} aria-valuenow={a.xp} style={{ '--share': `${Math.min(100, Math.round((a.xp / need) * 100))}%` } as CSSProperties} />
          <p className="char-next">{a.xp >= need ? 'A level waits: choose below.' : next ? `Next talent at level ${TALENT_LEVELS[learned]}: ${next.name}` : `${need - a.xp} XP to the next level`}</p>
        </div>
      </div>
      <p className="char-lore">“{cls.lore}”</p>

      {onRaise ? <TaleLevel adventurer={a} onRaise={onRaise} /> : null}

      <dl className="char-attrs">
        {ATTRIBUTES.map((k) => (
          <div key={k} data-attr={k}>
            <dt><Term id={k}>{ATTRIBUTE_NAME[k]}</Term></dt>
            <dd>{a.attrs[k]}</dd>
            <dd className="char-attrs__does">{a.attrs[k] + 1} dice · {DOES[k]}</dd>
          </div>
        ))}
      </dl>

      <dl className="char-gauges">
        <div><dt><Term id="mind">Mind</Term></dt><dd><Pips n={a.mind} of={maxMind(a)} tone="mind" /><span>{a.mind}/{maxMind(a)} · breaks at 0</span></dd></div>
        <div><dt><Term id="horror">Horror</Term></dt><dd><Pips n={a.horror} of={HORROR_FLIP} tone="horror" /><span>{a.horror}/{HORROR_FLIP} · {HORROR_FLIP} turn to madness</span></dd></div>
        <div><dt><Term id="insanity">Insanity</Term></dt><dd><Pips n={a.insanity} of={INSANITY_END} tone="insanity" /><span>{a.insanity}/{INSANITY_END} · the story ends at {INSANITY_END}</span></dd></div>
      </dl>

      <div className="char-pair">
        <div className="char-box char-box--gift" style={{ '--calling': CALLING[a.cls].colour } as CSSProperties}><p className="char-box__label">Gift</p><strong>{cls.ability.name}</strong><span>{cls.ability.text}</span></div>
        <div className="char-box"><p className="char-box__label">Weakness</p><strong>{cls.weakness.name}</strong><span>{cls.weakness.text}</span></div>
      </div>

      <p className="char-label">Talents</p>
      <ol className="char-track">
        {TALENTS[a.cls].map((t, i) => (
          <li key={t.id} data-state={i < learned ? 'learned' : i === learned ? 'next' : 'later'}>
            <span className="char-track__node" aria-hidden="true">{i < learned ? '✓' : ''}</span>
            <span className="char-track__level">Level {TALENT_LEVELS[i]}</span>
            <strong>{t.name}</strong>
            <span className="char-track__rule">{t.rule}</span>
          </li>
        ))}
      </ol>

      {a.streak ? <p className="char-streak"><span aria-hidden="true">{streakDots(a.streak.count)}</span> {a.streak.count} walking day{a.streak.count === 1 ? '' : 's'} in a row · one day off is forgiven, the seventh brings a relic</p> : null}
      {relics.map((r) => <p key={r.id} className="char-relic"><span className="char-box__label">Relic</span> <strong>{r.title}.</strong> {r.rule}</p>)}
    </div>
  );
}
