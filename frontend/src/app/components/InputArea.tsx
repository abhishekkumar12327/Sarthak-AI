import { useState, memo, useRef, useEffect, useCallback } from 'react';
import { Send, Mic, MicOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Language } from '../utils/helpers';

interface InputAreaProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  lang: Language;
}

// Chat input for text and voice
function InputArea({ onSend, isLoading, lang }: InputAreaProps) {
  const [text, setText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [audioLevels, setAudioLevels] = useState<number[]>(new Array(24).fill(0));
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Check if voice works
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setVoiceSupported(true);
    }
  }, []);

  // Setup speech recognition for language
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';

    recognition.onstart = () => {
      // Recognition started
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      // Handle speech text
      if (finalTranscript) {
        setText((prev) => prev + finalTranscript);
      } else if (interimTranscript) {
        // Show live text
        setText(interimTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('[Voice] Error:', event.error);
      setIsListening(false);
      stopAudioVisualization();
      
      if (event.error === 'not-allowed') {
        toast.error(lang === 'hi' ? 'माइक्रोफ़ोन की अनुमति नहीं है' : 'Microphone permission denied');
      } else if (event.error === 'no-speech') {
        // No speech detected, silently stop or show minor toast
      } else {
        toast.error(lang === 'hi' ? 'आवाज़ पहचानने में त्रुटि हुई' : 'Voice recognition error occurred');
      }
    };

    recognition.onend = () => {
      // Recognition ended
      setIsListening(false);
      stopAudioVisualization();
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, [lang]);

  // Voice wave animation
  const startAudioVisualization = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.7;
      source.connect(analyser);
      analyserRef.current = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const visualize = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        // Calculate 24 audio bars
        const bars = 24;
        const levels: number[] = [];
        const step = Math.floor(dataArray.length / bars);
        for (let i = 0; i < bars; i++) {
          const value = dataArray[i * step] || 0;
          levels.push(value / 255);
        }
        setAudioLevels(levels);
        animationRef.current = requestAnimationFrame(visualize);
      };

      visualize();
    } catch (e) {
      console.error('[Voice] Audio visualization error:', e);
    }
  }, []);

  const stopAudioVisualization = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    analyserRef.current = null;
    setAudioLevels(new Array(24).fill(0));
  }, []);

  // Start/stop voice
  const toggleVoice = useCallback(() => {
    if (!voiceSupported) {
      toast.error(lang === 'hi' ? 'आपका ब्राउज़र आवाज़ इनपुट का समर्थन नहीं करता है' : 'Your browser does not support voice input');
      return;
    }
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      stopAudioVisualization();
    } else {
      // Set language before listening
      recognitionRef.current.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      try {
        recognitionRef.current.start();
        startAudioVisualization();
      } catch (e) {
        console.error('[Voice] Start error:', e);
        toast.error(lang === 'hi' ? 'माइक्रोफ़ोन शुरू नहीं हो सका' : 'Could not start microphone');
      }
    }
  }, [isListening, lang, startAudioVisualization, stopAudioVisualization, voiceSupported]);

  // Resize input area automatically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [text]);

  const handleSubmit = () => {
    if (text.trim() && !isLoading) {
      // Stop voice when sending
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
        stopAudioVisualization();
      }
      onSend(text.trim());
      setText('');
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto relative group">
      {/* Voice Waveform Visualization */}
      {isListening && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          {/* Waveform bars */}
          <div className="flex items-end gap-[2px] h-8 px-4 py-2 bg-red-50 border border-red-200 rounded-2xl">
            {audioLevels.map((level, i) => (
              <div
                key={i}
                className="w-[3px] rounded-full bg-red-400 transition-all duration-75"
                style={{
                  height: `${Math.max(3, level * 28)}px`,
                  opacity: 0.5 + level * 0.5,
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
            <span className="text-[11px] font-bold text-red-600 uppercase tracking-wider">
              {lang === 'hi' ? 'सुन रहा है...' : 'Listening...'}
            </span>
          </div>
        </div>
      )}

      <div className={`bg-white border rounded-[2.5rem] shadow-xl shadow-zinc-200/40 p-2 flex items-center transition-all focus-within:shadow-2xl ${
        isListening
          ? 'border-red-300 shadow-red-100/40 focus-within:border-red-400'
          : 'border-zinc-200/80 focus-within:border-zinc-400'
      }`}>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder={
            isListening
              ? (lang === 'hi' ? 'बोलिए... मैं सुन रहा हूं' : 'Speak now... I am listening')
              : (lang === 'hi' ? 'किसी भी योजना के बारे में पूछें...' : 'Ask about any government scheme...')
          }
          className="flex-1 bg-transparent px-6 py-4 text-[15px] font-medium text-zinc-900 outline-none placeholder:text-zinc-300 resize-none min-h-[60px]"
          rows={1}
        />
        
        <div className="flex items-center gap-2 pr-4 self-end pb-3">
          <button
            onClick={toggleVoice}
            className={`p-2.5 rounded-xl transition-all ${
              isListening
                ? 'text-white bg-red-500 shadow-lg shadow-red-200'
                : 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50'
            }`}
            style={isListening ? { animation: 'mic-pulse 1.5s ease-in-out infinite' } : {}}
            title={isListening
              ? (lang === 'hi' ? 'रुकें' : 'Stop')
              : (lang === 'hi' ? 'बोलकर पूछें' : 'Speak your question')
            }
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Send button */}
          <button
            onClick={handleSubmit}
            disabled={!text.trim() || isLoading}
            className={`p-3 rounded-2xl flex items-center justify-center transition-all shadow-lg ${
              text.trim() && !isLoading
                ? 'bg-zinc-900 text-white shadow-zinc-900/20'
                : 'bg-zinc-100 text-zinc-300 shadow-none pointer-events-none'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Voice language hint */}
      {voiceSupported && (
        <p className="text-center text-[10px] text-zinc-300 font-medium mt-2">
          {lang === 'hi'
            ? 'हिंदी और अंग्रेज़ी में बोलें या टाइप करें'
            : 'Speak or type in Hindi and English'}
        </p>
      )}
    </div>
  );
}

export default memo(InputArea);
