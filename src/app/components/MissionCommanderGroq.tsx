import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Mic, Send, Volume2, VolumeX, Loader2, Activity } from 'lucide-react';

// Environment Key Check
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

interface Message {
    role: 'system' | 'user' | 'assistant';
    content: string;
}

interface Telemetry {
    activeCount: number;
    historicalCount: number;
    upcomingCount: number;
}

interface MissionCommanderProps {
    telemetry: Telemetry;
    onNavigate: (missionName: string) => void;
    onClose: () => void;
}

const MissionCommanderGroq = ({ telemetry, onNavigate, onClose }: MissionCommanderProps) => {
    // State
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isSoundOn, setIsSoundOn] = useState(true);

    // Refs
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    // Initial Greeting & System Prompt using Telemetry
    useEffect(() => {
        const systemPrompt: Message = {
            role: 'system',
            content: `You are Commander Aurora, a strict but protective AI Mission Director for the "Beyond Horizon" space program. 
            Tone: Military, professional, concise, slightly sci-fi.
            Address user as: "Cadet".
            Current Mission Telemetry:
            - Active Missions: ${telemetry.activeCount}
            - Historical Archives: ${telemetry.historicalCount}
            - Upcoming Manifest: ${telemetry.upcomingCount}
            
            Your directives:
            1. Provide tactical briefings on space missions.
            2. Answer queries about space history or future launches with authority.
            3. Keep responses brief (under 3 sentences) unless asked for a detailed report.
            4. If asked about unknown data, state "Classified" or "Data unavailable".
            5. NEVER break character. You are part of the ship's system.
            6. TOOL USE: If the user asks to see, go to, or view a specific mission, output strictly: [[NAVIGATE: <exact_mission_name_or_id>]] at the end of your response.`
        };

        setMessages([
            systemPrompt,
            { role: 'assistant', content: "Commander Aurora online. Systems nominal. Awaiting orders, Cadet." }
        ]);

        // Initial TTS if sound is strict on (optional, usually better to wait for interaction)
    }, [telemetry]);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // --- TTS Logic ---
    const speak = (text: string) => {
        if (!isSoundOn || !window.speechSynthesis) return;

        window.speechSynthesis.cancel(); // Stop previous
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        // Try to find a female/AI-sounding voice
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => (v.name.includes('Microsoft Zira') || v.name.includes('Google US English') || v.name.includes('Samantha')));
        if (preferredVoice) utterance.voice = preferredVoice;

        window.speechSynthesis.speak(utterance);
    };

    // --- Chat Logic (Groq Llama-3) ---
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
                    max_tokens: 256
                })
            });

            const data = await response.json();
            const reply = data.choices?.[0]?.message?.content || "Signal lost. Re-establish connection.";

            // Tool Call Parsing
            const navMatch = reply.match(/\[\[NAVIGATE: (.*?)\]\]/);
            let cleanReply = reply;

            if (navMatch) {
                const target = navMatch[1];
                cleanReply = reply.replace(navMatch[0], '').trim();
                onNavigate(target);
            }

            setMessages(prev => [...prev, { role: 'assistant', content: cleanReply }]);
            speak(cleanReply);

        } catch (error) {
            console.error("Comm Link Failure:", error);
            setMessages(prev => [...prev, { role: 'assistant', content: "Comm link failure. Encryption key invalid or network down." }]);
        } finally {
            setIsLoading(false);
        }
    };

    // --- Voice Input Logic (Groq Whisper) ---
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

                recorder.ondataavailable = (e) => {
                    audioChunksRef.current.push(e.data);
                };

                recorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    // Transcribe
                    await transcribeAudio(audioBlob);
                    // Stop tracks
                    stream.getTracks().forEach(track => track.stop());
                };

                recorder.start();
                setIsRecording(true);
            } catch (err) {
                console.error("Microphone access denied:", err);
            }
        }
    };

    const transcribeAudio = async (audioBlob: Blob) => {
        if (!GROQ_API_KEY) return;
        setIsLoading(true);

        const formData = new FormData();
        formData.append('file', audioBlob, 'voice_command.webm');
        formData.append('model', 'whisper-large-v3');

        try {
            const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${GROQ_API_KEY}`
                },
                body: formData
            });

            const data = await response.json();
            const text = data.text;
            if (text) {
                sendMessage(text); // Auto-send transcribed text
            }
        } catch (error) {
            console.error("Transcription failed:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ y: 100, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 200, opacity: 0, scale: 0.95 }}
            className="fixed inset-0 w-full h-[100dvh] md:inset-auto md:bottom-24 md:right-6 md:w-96 md:h-[500px] bg-black/95 border border-green-500/50 shadow-[0_0_50px_rgba(34,197,94,0.3)] rounded-none md:rounded-lg flex flex-col overflow-hidden font-mono z-[60] backdrop-blur-xl"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-green-500/30 bg-green-500/10">
                <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-green-500 animate-pulse" />
                    <h3 className="text-green-400 font-bold uppercase tracking-widest text-sm">Cmdr. Aurora</h3>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setIsSoundOn(!isSoundOn)} className="text-green-500/60 hover:text-green-400 p-1">
                        {isSoundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                    <button onClick={onClose} className="text-green-500/60 hover:text-green-400 p-1">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth custom-scrollbar">
                {messages.filter(m => m.role !== 'system').map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                            max-w-[85%] p-3 text-sm border
                            ${m.role === 'user'
                                ? 'bg-green-900/20 border-green-500/40 text-green-100 rounded-tl-xl rounded-tr-sm rounded-bl-xl rounded-br-xl'
                                : 'bg-black/50 border-green-500/20 text-green-400 rounded-tr-xl rounded-tl-sm rounded-br-xl rounded-bl-xl'}
                        `}>
                            {m.content}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex gap-1 items-center bg-black/50 p-3 rounded-xl border border-green-500/20 text-green-500/50 text-xs">
                            <Loader2 className="w-3 h-3 animate-spin" /> Processing...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-green-500/30 bg-black/80">
                <div className="flex items-center gap-2">
                    <button
                        onClick={toggleRecording}
                        className={`p-3 rounded-full border transition-all ${isRecording
                            ? 'bg-red-500/20 border-red-500 text-red-500 animate-pulse'
                            : 'bg-green-500/10 border-green-500/30 text-green-500 hover:bg-green-500/20'
                            }`}
                        title="Voice Command"
                    >
                        <Mic className="w-4 h-4" />
                    </button>

                    <div className="flex-1 relative">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && sendMessage(input)}
                            placeholder={isRecording ? "Listening..." : "Enter command..."}
                            className="w-full bg-green-500/5 border border-green-500/30 rounded text-green-100 placeholder:text-green-900 px-3 py-2 text-sm focus:outline-none focus:border-green-500/60"
                            disabled={isRecording || isLoading}
                        />
                    </div>

                    <button
                        onClick={() => sendMessage(input)}
                        disabled={!input.trim() || isLoading}
                        className="p-2 text-green-500 hover:text-green-400 disabled:opacity-50"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Scanline Effect */}
            <div className="pointer-events-none absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-green-500/[0.03] to-transparent bg-[length:100%_4px]" />
        </motion.div>
    );
};

export default MissionCommanderGroq;
