/**
 * Browser, web app or Android app — the player's choice, in Settings → Advanced
 * (Infinite 2026-12-11). The way in use is marked; the others say how to get there.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { APK_URL, canPrompt, installPwa, isAndroid, isIphone, modeNow, onPromptChange, type Mode } from './install.js';
import './install.css';

const NAME: Readonly<Record<Mode, string>> = { browser: 'In the browser', pwa: 'As a web app', apk: 'Android app' };

/** On an iPhone: how it gets its own icon, in three steps, and what it cannot do (BRDC-IOS-001). */
function OnIphone({ mode }: { mode: Mode }): ReactNode {
  return (
    <>
      <div className="install__row" data-on={mode === 'pwa' || undefined}>
        <strong>On your home screen{mode === 'pwa' ? ' · in use' : ''}</strong>
        {mode === 'pwa' ? <small>Full screen, works offline, updates itself.</small> : (
          <>
            <small>Its own icon, full screen, works offline, updates itself.</small>
            <ol className="install__steps">
              <li>Open this page in Safari.</li>
              <li>Tap Share, the square with an arrow.</li>
              <li>Choose Add to Home Screen, then Add.</li>
            </ol>
            <small>It starts its own saved game, so do this before you begin a story.</small>
          </>
        )}
      </div>
      <div className="install__row">
        <strong>In your pocket: not on an iPhone yet</strong>
        <small>On an iPhone the walk counts only while the screen is on and the game is open. Keep the phone in your hand.</small>
      </div>
    </>
  );
}

export function InstallChoice(): ReactNode {
  const mode = modeNow();
  const [prompt, setPrompt] = useState(canPrompt);
  const [note, setNote] = useState('');
  useEffect(() => onPromptChange(() => setPrompt(canPrompt())), []);
  const here = (m: Mode) => (m === mode ? ' · in use' : '');
  const pwa = async () => {
    if (await installPwa()) setNote('Installed: open it from your home screen.');
    else if (!canPrompt()) setNote('Your browser installs it from its own menu: Share → Add to Home Screen on an iPhone, ⋮ → Install app on Android.');
  };
  return (
    <div className="install" role="group" aria-label="How to play on this device">
      <p className="install__head">How you play</p>
      <div className="install__row" data-on={mode === 'browser' || undefined}>
        <strong>{NAME.browser}{here('browser')}</strong>
        <small>Nothing to install. The walk counts only while the screen is on and this page open, and some browsers clear a site’s saved game after weeks unused.</small>
      </div>
      {isIphone() ? <OnIphone mode={mode} /> : (
        <>
          <button type="button" className="install__row" data-on={mode === 'pwa' || undefined} disabled={mode !== 'browser'} onClick={() => void pwa()}>
            <strong>{NAME.pwa}{here('pwa')}</strong>
            <small>{mode === 'pwa' ? 'Opened from your home screen, full screen, works offline.' : prompt ? 'Tap to add it to your home screen: its own icon, full screen, works offline, updates itself. The screen still has to be on while you walk.' : 'Add to Home Screen from the browser’s menu: its own icon, full screen, works offline, updates itself. The screen still has to be on while you walk.'}</small>
          </button>
          {mode === 'apk' ? (
            <div className="install__row" data-on>
              <strong>{NAME.apk}{here('apk')}</strong>
              <small>Walks in the pocket, with the screen off.</small>
            </div>
          ) : (
            <a className="install__row" href={APK_URL} rel="noopener" aria-disabled={!isAndroid() || undefined}>
              <strong>{NAME.apk}</strong>
              <small>{isAndroid() ? 'The only way that counts the walk with the screen off, phone in the pocket: cards wait in a stack and the phone buzzes. Download from GitHub, open it, and allow installing when Android asks. A new version is installed from here again; it does not update itself.' : 'For Android phones: open this menu on the phone to install.'}</small>
            </a>
          )}
        </>
      )}
      {note ? <p className="install__note" role="status">{note}</p> : null}
      <details className="install__privacy">
        <summary>What is saved, and where</summary>
        <ul>
          <li>Your walks, character, journal and map marks are saved only on this phone. No account, no ads, no tracking.</li>
          <li>Your position never leaves the phone in the card season. Sent to the game’s server: how many clues you gathered tonight, under a random id with no name or place.</li>
          <li>In the realm seasons, the hexes you claimed leave the phone only when you choose to publish them — and they are places you walked.</li>
          <li>The map’s pictures come from OpenFreeMap, which sees which part of the map is loaded, as any map service does.</li>
          <li>Uninstall the app or clear the browser’s data for this site, and the game is gone from the phone.</li>
        </ul>
      </details>
    </div>
  );
}
