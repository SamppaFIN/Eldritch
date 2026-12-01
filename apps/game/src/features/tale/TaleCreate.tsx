/**
 * Your adventurer: one of six callings, and a name (BRDC-ADVENTURER-001).
 */
import { useState } from 'react';
import { RitualButton } from '@es3/ui';
import { ATTRIBUTES, ATTRIBUTE_NAME, CLASSES, KEEP_CARDS, maxMind } from '@es3/core';
import type { ClassId } from '@es3/core';

export interface TaleCreateProps {
  onCreate: (name: string, cls: ClassId) => void;
  onClose: () => void;
}

export function TaleCreate({ onCreate, onClose }: TaleCreateProps) {
  const [name, setName] = useState('');
  const [cls, setCls] = useState<ClassId | null>(null);
  const chosen = CLASSES.find((c) => c.id === cls);

  return (
    <section className="es-glass tale-sheet" aria-labelledby="tale-create-title">
      <p className="tale-kind">Season 4 · preview</p>
      <h2 id="tale-create-title" className="tale-title">Who walks tonight?</h2>
      <p className="tale-text">One walk is one tale. Cards arrive as you walk, about every three minutes, and your phone buzzes when one comes.</p>
      <div className="tale-classes" role="radiogroup" aria-label="Calling">
        {CLASSES.map((c) => (
          <button key={c.id} type="button" role="radio" aria-checked={cls === c.id} className="tale-class" onClick={() => setCls(c.id)}>
            <strong>{c.name}</strong>
            <span className="tale-class__stats">
              {ATTRIBUTES.map((k) => `${ATTRIBUTE_NAME[k].slice(0, 3)} ${c.attrs[k]}`).join(' · ')} · Mind {maxMind({ attrs: c.attrs, cls: c.id })}
            </span>
          </button>
        ))}
      </div>
      {chosen ? (
        <div className="tale-class-detail">
          <p className="tale-text">{chosen.lore}</p>
          <p className="tale-note"><strong>{chosen.ability.name}.</strong> {chosen.ability.text}</p>
          <p className="tale-note"><strong>{chosen.weakness.name}.</strong> {chosen.weakness.text}</p>
          <p className="tale-note">Starts with: {KEEP_CARDS.find((k) => k.id === chosen.start)?.title}</p>
        </div>
      ) : null}
      <label className="tale-field">
        <span>Your name</span>
        <input value={name} maxLength={32} onChange={(e) => setName(e.target.value)} placeholder={chosen?.name ?? 'The Walker'} autoComplete="off" />
      </label>
      <div className="tale-actions">
        <RitualButton onClick={() => cls && onCreate(name, cls)} disabled={!cls}>Begin your story</RitualButton>
        <RitualButton variant="ghost" onClick={onClose}>Close</RitualButton>
      </div>
    </section>
  );
}
