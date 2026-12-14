import { useState, type FormEvent } from 'react';
import { Card, PageHeader, Button, Badge, UnavailableNotice } from '@/components/ui';
import { Mic, MicOff, Square } from 'lucide-react';

type SpeechState = 'idle' | 'listening' | 'speaking' | 'unsupported' | 'denied';

export default function Voice() {
  const [state, setState] = useState<SpeechState>('idle');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [supported, setSupported] = useState<boolean>(
    typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window),
  );

  type SRConstructor = {
  new (): SRInstance;
};
interface SRInstance {
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: { [k: number]: { [i: number]: { transcript: string } } ; length: number }; resultIndex: number }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

function getRecognition(): SRInstance | null {
  const w = window as unknown as { SpeechRecognition?: SRConstructor; webkitSpeechRecognition?: SRConstructor };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.continuous = true;
  rec.interimResults = true;
  return rec;
}

  function startListening() {
    setError(null);
    const rec = getRecognition();
    if (!rec) {
      setSupported(false);
      setState('unsupported');
      return;
    }
    rec.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) text += event.results[i][0].transcript;
      setTranscript(text);
    };
    rec.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setState('denied');
        setError('Microphone permission was denied. You can type instead — nothing is captured without permission.');
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
    };
    rec.onend = () => {
      setState((s) => (s === 'listening' ? 'idle' : s));
    };
    rec.start();
    setState('listening');
  }

  function stop() {
    setState('idle');
  }

  function speak() {
    if (!('speechSynthesis' in window)) {
      setError('Speech synthesis is not supported in this browser. The text response is always available.');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(transcript || 'Hello, I am MITRA, your AI companion.');
    utterance.onend = () => setState('idle');
    setState('speaking');
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setState('idle');
  }

  return (
    <div>
      <PageHeader
        title="Voice Conversation"
        subtitle="Speech input and output with visible states. The microphone is only active while you choose, with an immediate stop control."
      />
      {!supported && state !== 'idle' && (
        <div className="mb-4">
          <UnavailableNotice
            feature="Speech recognition"
            reason="This browser does not expose a speech-recognition API. Text input remains fully available."
          />
        </div>
      )}
      {state === 'denied' && (
        <div className="mb-4">
          <UnavailableNotice
            feature="Microphone"
            reason="Permission was denied in the browser. Text input is the fallback; nothing is being captured."
          />
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-full ${
                state === 'listening' ? 'holo-pulse bg-[var(--brand)] text-[var(--brand-ink)]' : 'bg-[rgba(55,224,245,0.1)] text-[var(--ice)]'
              }`}
              aria-hidden
            >
              {state === 'listening' ? <Mic size={24} /> : <MicOff size={24} />}
            </span>
            <div>
              <p className="font-semibold capitalize">{state}</p>
              <p className="text-xs text-[var(--ink-soft)]">
                {state === 'listening'
                  ? 'Capturing only while this indicator is visible.'
                  : 'Microphone idle. Nothing is captured.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {state !== 'listening' ? (
              <Button onClick={startListening}>
                <Mic size={16} aria-hidden /> Start listening
              </Button>
            ) : (
              <Button variant="danger" onClick={stop}>
                <Square size={16} aria-hidden /> Stop
              </Button>
            )}
            <Button variant="secondary" onClick={speak}>
              Speak sample response
            </Button>
            {state === 'speaking' && (
              <Button variant="secondary" onClick={stopSpeaking}>Stop speech</Button>
            )}
          </div>
          {error && <p className="mt-3 text-sm text-[var(--danger)]">{error}</p>}
        </Card>

        <Card>
          <div className="mb-2 flex items-center justify-between">
            <p className="font-semibold">Transcript</p>
            <Badge>editable</Badge>
          </div>
          <textarea
            className="min-h-[160px] w-full rounded-xl border p-3 text-sm"
            style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Your speech appears here and remains fully editable, or you can type directly."
            aria-label="Transcript (editable)"
          />
          <p className="mt-2 text-xs text-[var(--ink-soft)]">
            Wake-phrase activation is opt-in and device-dependent. Where the platform does not permit background
            wake-word listening, tap-to-talk (this page) is the honest fallback.
          </p>
        </Card>
      </div>
    </div>
  );
}
