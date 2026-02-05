import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, X, Send, ChevronUp } from 'lucide-react';
import { chatWithGroq } from '../../utils/grokService';
import { getUpcomingEvents } from '../../utils/celestialEventsService';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

const CosmicChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "Greetings, explorer! I am Astro. I can guide you through the app or answer any cosmic questions. How can I help?" }
    ]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user' as const, content: input.trim() };
        setMessages(prev => [...prev, userMsg]);
        const userInput = input.trim().toLowerCase();
        setInput("");
        setIsTyping(true);

        try {

            // Check for celestial events queries
            if (userInput.includes('events') || userInput.includes('upcoming') || userInput.includes('celestial')) {
                await handleEventsQuery();
                return;
            }

            // Prepare history for API (map internal type to simple object)
            // Limit history to last 10 messages to save context/mess
            const recentHistory = [...messages, userMsg].slice(-10).map(m => ({
                role: m.role,
                content: m.content
            }));

            const responseText = await chatWithGroq(recentHistory);

            setMessages(prev => [...prev, { role: 'assistant', content: responseText }]);
        } catch (error) {
            console.error("Chat error", error);
            setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting to the Deep Space Network. Please try again later. 📡" }]);
        } finally {
            setIsTyping(false);
        }
    };


    const handleEventsQuery = async () => {
        const upcomingEvents = getUpcomingEvents(30);

        if (upcomingEvents.length === 0) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "No major celestial events are scheduled in the next 30 days. Check back later for cosmic updates! 🌌"
            }]);
            return;
        }

        const eventList = upcomingEvents.map((event: any, index: number) =>
            `${index + 1}. **${event.name}** - ${event.date} at ${event.time}\n   ${event.description}\n   Visibility: ${event.visibility}`
        ).join('\n\n');

        setMessages(prev => [...prev, {
            role: 'assistant',
            content: `🌟 **Upcoming Celestial Events:**\n\n${eventList}`
        }]);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="fixed bottom-6 left-6 z-50 font-['Montserrat'] flex flex-col items-start">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 w-full h-full md:relative md:inset-auto md:w-[400px] md:h-[500px] bg-[#0F1623]/95 md:bg-[#0F1623]/90 backdrop-blur-xl border-none md:border md:border-blue-500/30 md:rounded-2xl rounded-none shadow-2xl flex flex-col overflow-hidden z-[60]"
                    >
                        {/* Header */}
                        <div className="p-4 bg-gradient-to-r from-blue-900/50 to-purple-900/50 border-b border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center border border-blue-400/50">
                                    <Bot size={18} className="text-blue-300" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-sm">Astro Guide</h3>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">Online</span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-track]:bg-transparent">
                            {messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`
                                            max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed
                                            ${msg.role === 'user'
                                                ? 'bg-blue-600/80 text-white rounded-br-none border border-blue-500/50'
                                                : 'bg-white/10 text-gray-100 rounded-bl-none border border-white/5'}
                                        `}
                                    >
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {isTyping && (
                                <div className="flex justify-start">
                                    <div className="bg-white/10 p-3 rounded-2xl rounded-bl-none flex gap-1 items-center">
                                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t border-white/10 bg-black/20">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask about space or the app..."
                                    className="w-full bg-white/5 border border-white/10 rounded-full pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-all placeholder:text-gray-500"
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={!input.trim() || isTyping}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 hover:bg-blue-500 rounded-full text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                >
                                    <Send size={14} />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsOpen(!isOpen)}
                className={`
                    w-14 h-14 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.5)] 
                    flex items-center justify-center border border-white/20 backdrop-blur-md transition-all duration-300
                    ${isOpen ? 'bg-red-500/80 hover:bg-red-600' : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:brightness-110'}
                `}
            >
                {isOpen ? (
                    <ChevronUp size={24} className="text-white rotate-180" />
                ) : (
                    <div className="relative">
                        <Bot size={28} className="text-white" />
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                    </div>
                )}
            </motion.button>
        </div>
    );
};

export default CosmicChatbot;
