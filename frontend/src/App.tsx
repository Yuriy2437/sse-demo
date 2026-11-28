import { useTokenStream } from './useEventSource';

export default function App() {
  const { text, status, start, stop } = useTokenStream('/api/stream');
  const busy = status === 'connecting' || status === 'streaming' || status === 'reconnecting';

  return (
    <main style={{ maxWidth: 640, margin: '40px auto', fontFamily: 'system-ui' }}>
      <h1>SSE token streaming</h1>
      <p>
        Status: <b>{status}</b>
      </p>
      <button onClick={start} disabled={busy}>Start</button>{' '}
      <button onClick={stop} disabled={!busy}>Stop</button>
      <p style={{ minHeight: 120, whiteSpace: 'pre-wrap', lineHeight: 1.6 }} aria-live="polite">
        {text}
      </p>
    </main>
  );
}
