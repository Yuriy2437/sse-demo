import { useCallback, useEffect, useRef, useState } from 'react';

export type Status = 'idle' | 'connecting' | 'streaming' | 'reconnecting' | 'done' | 'error';

export function useTokenStream(url: string) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const esRef = useRef<EventSource | null>(null);
  const buffer = useRef('');
  const timer = useRef<number | undefined>(undefined);

  const flush = useCallback(() => {
    if (buffer.current) {
      const chunk = buffer.current;
      buffer.current = '';
      setText((t) => t + chunk); // one state update per batch, not per token
    }
  }, []);

  const stop = useCallback(() => {
    esRef.current?.close();
    esRef.current = null;
    window.clearInterval(timer.current);
    flush();
  }, [flush]);

  const start = useCallback(() => {
    stop();
    setText('');
    setStatus('connecting');
    const es = new EventSource(url);
    esRef.current = es;
    timer.current = window.setInterval(flush, 50); // batch UI updates every 50 ms

    es.onopen = () => setStatus('streaming');
    es.addEventListener('token', (e) => {
      buffer.current += JSON.parse((e as MessageEvent).data).text;
    });
    es.addEventListener('done', () => {
      stop(); // without close() the browser would reconnect and restart the stream
      setStatus('done');
    });
    es.onerror = () => {
      // the browser retries by itself and sends Last-Event-ID
      setStatus(es.readyState === EventSource.CLOSED ? 'error' : 'reconnecting');
    };
  }, [url, stop, flush]);

  useEffect(() => stop, [stop]); // cleanup on unmount (also needed for StrictMode)

  return { text, status, start, stop };
}
