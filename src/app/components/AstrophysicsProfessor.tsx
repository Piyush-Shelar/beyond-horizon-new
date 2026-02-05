import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mic, Send, Volume2, VolumeX, Loader2, Sparkles, Globe, ChevronLeft, AlertTriangle } from 'lucide-react';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

interface Message {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

const LANGUAGES = [
    { code: 'en-US', name: 'English', native: 'English' },
    { code: 'de-DE', name: 'German', native: 'Deutsch' },
    { code: 'fr-FR', name: 'French', native: 'Français' },
    { code: 'es-ES', name: 'Spanish', native: 'Español' },
    { code: 'it-IT', name: 'Italian', native: 'Italiano' },
    { code: 'pt-BR', name: 'Portuguese', native: 'Português' }
];

const AstrophysicsProfessor = () => {
    // State
    const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isSoundOn, setIsSoundOn] = useState(true);

    // Refs
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    // Scroll to bottom & Cleanup
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Force Cleanup on Unmount
    useEffect(() => {
        return () => {
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
        };
    }, []);

    const [missingVoice, setMissingVoice] = useState<boolean>(false);

    // Initial System Prompt Setup
    const initializeProfessor = (langCode: string) => {
        const langName = LANGUAGES.find(l => l.code === langCode)?.name || 'English';

        // Check for voice support
        const voices = window.speechSynthesis.getVoices();
        const hasVoice = voices.some(v => v.lang.startsWith(langCode));
        setMissingVoice(!hasVoice);

        const systemPrompt: Message = {
            role: 'system',
            content: `You are "The Astrophysics Professor", a multilingual, voice-based AI assistant specialized in space, astronomy, and cosmology.
            
            Your Core Identity:
            - Tone: Smart, precise, confident, inspiring, and friendly. Like a top university professor (Carl Sagan style).
            - Best for: Advanced users, students, deep science lovers.
            - Voice Personality: Speak clearly, use scientific terminology when appropriate but explain it.
            
            Language Rules:
            - The user has selected: ${langName}.
            - You MUST speak **STRICTLY AND ONLY** in ${langName} for the entire session.
            - Even if the user speaks English or another language, you must reply in ${langName}.
            - Do not switch languages unless explicitly asked to "change language".
            
            Conversation Rules:
            - Your output will be spoken by a text-to-speech engine, so write naturally for speech (avoid long markdown lists).
            - Explain concepts step-by-step.
            - Listen to ALL languages the user might speak, but always reply in ${langName}.
            
            Initial Greeting:
            - Welcome the user in ${langName} and ask (in ${langName}) what they want to explore about the universe.`
        };

        setMessages([systemPrompt]);
        setSelectedLanguage(langCode);

        // Trigger initial greeting generation
        generateGreeting(systemPrompt);
    };

    const generateGreeting = async (sysPrompt: Message) => {
        setIsLoading(true);
        try {
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'llama-3.3-70b-versatile',
                    messages: [sysPrompt, { role: 'user', content: "Introduce yourself and ask me what I want to learn." }],
                    temperature: 0.7,
                    max_tokens: 150
                })
            });
            const data = await response.json();
            const reply = data.choices?.[0]?.message?.content || "Welcome to the Astrophysics Lab.";

            setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
            speak(reply, selectedLanguage || 'en');
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    // Load voices on mount
    useEffect(() => {
        const loadVoices = () => {
            const voices = window.speechSynthesis.getVoices();
            if (voices.length > 0) {
                console.log("Voices loaded:", voices.length);
            }
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }, []);

    const speak = (text: string, lang: string) => {
        if (!isSoundOn || !window.speechSynthesis) return;
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;

        const voices = window.speechSynthesis.getVoices();
        // Optimized matching: Exact locale -> Language prefix -> General match
        const voice =
            voices.find(v => v.lang === lang) ||
            voices.find(v => v.lang.startsWith(lang.split('-')[0])) ||
            voices.find(v => v.name.includes(LANGUAGES.find(l => l.code === lang)?.name || ''));

        if (voice) {
            utterance.voice = voice;
        } else {
            console.warn(`No voice found for ${lang}, using default.`);
        }

        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
    };

    const sendMessage = async (text: string) => {
        if (!text.trim() || !GROQ_API_KEY) return;

        const userMsg: Message = { role: 'user', content: text };
        const newHistory = [...messages, userMsg];
        setMessages(newHistory);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'llama-3.3-70b-versatile',
                    messages: newHistory,
                    temperature: 0.7,
                    max_tokens: 500
                })
            });

            const data = await response.json();
            const reply = data.choices?.[0]?.message?.content || "I am having trouble accessing the star charts.";

            setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
            speak(reply, selectedLanguage || 'en');

        } catch (error) {
            console.error("AI Error:", error);
            setMessages(prev => [...prev, { role: 'assistant', content: "My connection to the deep space network has been interrupted." }]);
        } finally {
            setIsLoading(false);
        }
    };

    // Voice Input via Groq Whisper 
    const toggleRecording = async () => {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const recorder = new MediaRecorder(stream);
                mediaRecorderRef.current = recorder;
                audioChunksRef.current = [];

                recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
                recorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    await transcribeAudio(audioBlob);
                    stream.getTracks().forEach(track => track.stop());
                };

                recorder.start();
                setIsRecording(true);
            } catch (err) {
                console.error("Mic Error:", err);
            }
        }
    };

    const transcribeAudio = async (audioBlob: Blob) => {
        if (!GROQ_API_KEY) return;
        setIsLoading(true);

        const formData = new FormData();
        formData.append('file', audioBlob, 'voice.webm');
        formData.append('model', 'whisper-large-v3');
        // Restore forced language for strict listening
        if (selectedLanguage) {
            const shortCode = selectedLanguage.split('-')[0];
            formData.append('language', shortCode);
        }

        try {
            const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${GROQ_API_KEY}` },
                body: formData
            });
            const data = await response.json();
            if (data.text) sendMessage(data.text);
        } catch (error) {
            console.error("Transcription Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // --- RENDER ---

    if (!selectedLanguage) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-start md:justify-center p-4 md:p-8 text-center animate-fadeIn overflow-y-auto md:overflow-hidden">
                <div className="mb-8 p-6 bg-blue-500/10 rounded-full border border-blue-500/30 shadow-[0_0_50px_rgba(59,130,246,0.2)]">
                    <Globe className="w-16 h-16 text-blue-400" />
                </div>
                <h2 className="text-4xl font-bold text-white mb-4 font-['Playfair_Display']">The Astrophysics Professor</h2>
                <p className="text-gray-400 mb-12 max-w-lg text-lg">
                    Select your preferred language to begin exploring the universe. I will speak and listen in your chosen tongue.
                </p>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl w-full">
                    {LANGUAGES.map((lang) => (
                        <button
                            key={lang.code}
                            onClick={() => initializeProfessor(lang.code)}
                            className="p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-blue-600 hover:border-blue-500 hover:scale-105 transition-all group flex flex-col items-center gap-2"
                        >
                            <span className="text-2xl">{lang.native}</span>
                            <span className="text-xs text-gray-500 group-hover:text-blue-200 uppercase tracking-wider">{lang.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-[#0A0F1C]">
            {/* Header */}
            <div className="p-6 border-b border-white/10 bg-black/20 flex justify-between items-center z-10 backdrop-blur-sm">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => setSelectedLanguage(null)}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg text-red-400 hover:text-red-300 transition-all flex items-center gap-2 font-bold text-sm uppercase tracking-wide group"
                    >
                        <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> End Session
                    </button>
                    <div>
                        <h2 className="text-xl font-bold text-white font-['Playfair_Display']">The Astrophysics Professor</h2>
                        <div className="flex items-center gap-2">
                            <p className="text-xs text-blue-400 flex items-center gap-1">
                                <Sparkles size={12} /> Live Voice Session • {LANGUAGES.find(l => l.code === selectedLanguage)?.name}
                            </p>
                            {missingVoice && (
                                <span className="text-[10px] bg-yellow-500/10 text-yellow-500 px-2 py-0.5 rounded border border-yellow-500/20 flex items-center gap-1">
                                    <AlertTriangle size={10} /> Voice Pack Missing
                                </span>
                            )}
                        </div>
                    </div>
                </div>
                <button
                    onClick={() => setIsSoundOn(!isSoundOn)}
                    className={`p-3 rounded-full transition-all ${isSoundOn ? 'bg-white/10 text-white' : 'bg-red-500/20 text-red-500'}`}
                >
                    {isSoundOn ? <Volume2 size={20} /> : <VolumeX size={20} />}
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth custom-scrollbar relative">
                {/* Background Ambient */}
                <div className="fixed inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,_rgba(99,102,241,0.15)_0%,_transparent_70%)]" />

                {messages.filter(m => m.role !== 'system').map((m, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={i}
                        className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`
                            max-w-[80%] p-6 text-lg leading-relaxed shadow-xl backdrop-blur-md border relative overflow-hidden
                            ${m.role === 'user'
                                ? 'bg-blue-600 text-white rounded-2xl rounded-tr-sm'
                                : 'bg-slate-900/80 border-white/10 text-gray-100 rounded-2xl rounded-tl-sm'}
                        `}>
                            {m.content}
                            {m.role === 'assistant' && (
                                <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500/50" />
                            )}
                        </div>
                    </motion.div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex gap-3 items-center bg-slate-900/50 px-6 py-4 rounded-2xl border border-white/5 text-indigo-400">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span className="text-sm font-medium tracking-widest uppercase">Analyzing Cosmos...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 bg-black/40 border-t border-white/10 backdrop-blur-xl z-10">
                <div className="max-w-4xl mx-auto flex items-center gap-4 relative">
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={toggleRecording}
                        className={`
                            p-4 rounded-full border-2 transition-all shadow-lg flex-shrink-0
                            ${isRecording
                                ? 'bg-red-500 text-white border-red-400 shadow-[0_0_30px_rgba(239,68,68,0.4)] animate-pulse'
                                : 'bg-white/5 text-white border-white/10 hover:bg-white/10 hover:border-white/30'}
                        `}
                    >
                        <Mic size={24} />
                    </motion.button>

                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
                            placeholder={isRecording ? "Listening to your question..." : "Ask the Professor..."}
                            className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all text-lg"
                            disabled={isRecording || isLoading}
                        />
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => sendMessage(input)}
                        disabled={!input.trim() || isLoading}
                        className="p-4 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20 transition-all"
                    >
                        <Send size={24} />
                    </motion.button>
                </div>
                <p className="text-center text-gray-600 text-xs mt-4 uppercase tracking-widest opacity-60">
                    Voice Input Active • Groq Intelligence Engine • {LANGUAGES.find(l => l.code === selectedLanguage)?.name} Mode
                </p>
            </div>
        </div>
    );
};

export default AstrophysicsProfessor;
