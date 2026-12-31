import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

export default function VoiceSearchButton({
  onTranscript,
  onStatusChange,
  variant = 'icon',
  className = '',
}) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const notify = (msg) => {
    if (onStatusChange) onStatusChange(msg);
  };

  const handleToggle = () => {
    if (!SpeechRecognition) {
      notify('Voice search is not supported in this browser. Try Chrome or Edge, or type a city.');
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      notify('');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setListening(true);
        notify('Listening... say a city name (e.g., “Kolkata” or “Tokyo”)');
      };

      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript?.trim() || '';
        setListening(false);
        if (spoken) {
          notify(`Voice heard: “${spoken}”`);
          onTranscript(spoken);
        } else {
          notify('Did not catch a city name. Please try again.');
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error === 'not-allowed') {
          notify('Microphone permission was denied. Allow mic access or type a city.');
        } else if (event.error === 'no-speech') {
          notify('No speech detected. Tap the mic and try again.');
        } else {
          notify('Voice recognition stopped. Please type a city name instead.');
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognition.start();
    } catch {
      setListening(false);
      notify('Could not start voice search. Please type a city name.');
    }
  };

  const baseStyle =
    variant === 'inline'
      ? `relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
          listening
            ? 'bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.65)]'
            : 'text-slate-500 hover:bg-cyan-500/15 hover:text-cyan-600 dark:text-cyan-300/80 dark:hover:text-cyan-200'
        }`
      : `relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
          listening
            ? 'border-cyan-400 bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.55)]'
            : 'border-slate-200 bg-white text-slate-600 hover:border-cyan-500/40 hover:text-cyan-600 dark:border-cyan-500/25 dark:bg-[#061c2c]/80 dark:text-cyan-100 dark:hover:border-cyan-400/50 dark:hover:bg-[#0a273c]'
        }`;

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={listening ? 'Stop voice search' : 'Search city by voice'}
      title={listening ? 'Listening... click to stop' : 'Voice search'}
      className={`${baseStyle} ${className}`}
    >
      {listening && (
        <span className="absolute inset-0 animate-ping rounded-full bg-cyan-400/40" />
      )}
      {SpeechRecognition ? (
        <Mic className="relative h-4 w-4" />
      ) : (
        <MicOff className="relative h-4 w-4 opacity-70" />
      )}
    </button>
  );
}
