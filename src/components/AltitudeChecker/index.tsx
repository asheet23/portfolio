import React, { useState } from 'react';
import styles from './styles.module.css';

// Rule of thumb used in the guide: above 3,000 m, raise your sleeping altitude
// by no more than 500 m per night.
const HIGH_ALTITUDE_M = 3000;
const MAX_NIGHTLY_GAIN_M = 500;

type Props = {
  /** Sleeping altitudes in metres, one per line. */
  defaultValue?: string;
};

export default function AltitudeChecker({ defaultValue = '2200\n2670\n3800\n4300' }: Props) {
  const [text, setText] = useState(defaultValue);

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const altitudes = lines.map(Number);
  const hasInvalid = altitudes.some((n) => !Number.isFinite(n) || n < 0);

  const rows = altitudes.map((alt, i) => {
    const gain = i === 0 ? null : alt - altitudes[i - 1];
    const warning = gain !== null && alt > HIGH_ALTITUDE_M && gain > MAX_NIGHTLY_GAIN_M;
    return { night: i + 1, alt, gain, warning };
  });

  return (
    <div className={styles.box}>
      <label htmlFor="altitude-input" className={styles.label}>
        Sleeping altitude for each night, in meters (one per line)
      </label>
      <textarea
        id="altitude-input"
        className={styles.input}
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {hasInvalid ? (
        <p role="alert" className={styles.error}>
          Enter whole numbers only, one altitude per line.
        </p>
      ) : (
        rows.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Night</th>
                <th>Altitude (m)</th>
                <th>Gain (m)</th>
                <th>Check</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.night}>
                  <td>{r.night}</td>
                  <td>{r.alt}</td>
                  <td>{r.gain === null ? '-' : r.gain}</td>
                  <td>{r.warning ? `Gain is above ${MAX_NIGHTLY_GAIN_M} m. Add a night.` : 'OK'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      )}
      <p className={styles.note}>
        This is a planning aid based on a rule of thumb, not medical advice.
      </p>
    </div>
  );
}
