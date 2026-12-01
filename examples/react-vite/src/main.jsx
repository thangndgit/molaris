import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import '@matitmui/molaris';

function App() {
  const [value, setValue] = useState('Xanh Dương');

  return (
    <main style={{ fontFamily: 'system-ui', maxWidth: 28 * 16, margin: '2rem auto', padding: 16 }}>
      <h1>Molaris + React</h1>
      <p>Plain JavaScript JSX — no wrapper components.</p>
      <m-text-field
        label="Option value"
        tone="magic"
        indicator
        indicator-label="Added by Magic fill"
        value={value}
        oninput={(event) => setValue(event.target.value)}
      />
      <p>
        Value: <code>{value}</code>
      </p>
      <m-badge tone="success">Synced</m-badge>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
