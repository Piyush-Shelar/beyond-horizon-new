import { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { motion } from 'motion/react';
import styled from 'styled-components';
import { Loader2, Mail, Lock, ArrowRight, User } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import logo from '../../assets/logo.png';
import Starfield from '../components/Starfield';

const avatars = [
    "https://images.unsplash.com/photo-1541873676-a18131494184?auto=format&fit=crop&q=80&w=200",
    "/avatars/avatar_1.jpg",
    "/avatars/avatar_2.jpg",
    "/avatars/avatar_3.jpg"
];

export default function Login() {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(avatars[0]);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
            } else {
                if (!fullName) { toast.error("Please enter your name"); setLoading(false); return; }
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName,
                            avatar_url: selectedAvatar
                        }
                    }
                });
                if (error) throw error;
                toast.success('Check your email for the confirmation link!');
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#000814] flex items-center justify-center p-4 relative overflow-hidden">
            <Toaster position="top-center" theme="dark" />

            <Starfield />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md z-10"
            >
                <GlassCard>
                    <div className="text-center mb-8">
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="inline-block mb-4"
                        >
                            <div className="w-32 h-32 flex items-center justify-center">
                                <img
                                    src={logo}
                                    alt="Beyond Horizon Logo"
                                    className="w-full h-full object-contain"
                                    style={{ filter: 'drop-shadow(0 0 20px rgba(59, 130, 246, 0.5))' }}
                                />
                            </div>
                        </motion.div>
                        <motion.h1
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="text-3xl font-bold text-white mb-2 tracking-wide"
                            style={{ fontFamily: 'Playfair Display, serif' }}
                        >
                            {isLogin ? 'Welcome Back' : 'Join the Mission'}
                        </motion.h1>
                        <motion.p
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="text-white/60 text-sm"
                            style={{ fontFamily: 'Montserrat, sans-serif' }}
                        >
                            {isLogin ? 'Enter your credentials to access the bridge.' : 'Begin your journey beyond the horizon.'}
                        </motion.p>
                    </div>

                    <form onSubmit={handleAuth} className="space-y-4">
                        <div className="space-y-4">
                            <InputGroup delay={0.5}>
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                                    <Mail size={18} />
                                </div>
                                <StyledInput
                                    type="email"
                                    placeholder="Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </InputGroup>

                            {!isLogin && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="space-y-4"
                                >
                                    <InputGroup delay={0.55}>
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                                            <User size={18} />
                                        </div>
                                        <StyledInput
                                            type="text"
                                            placeholder="Full Name"
                                            value={fullName}
                                            onChange={(e) => setFullName(e.target.value)}
                                            required={!isLogin}
                                        />
                                    </InputGroup>

                                    <div className="space-y-3">
                                        <label className="text-sm text-white/60 font-medium ml-1">Select Identity</label>
                                        <div className="flex gap-4 justify-center py-2 flex-wrap">
                                            {avatars.map((url, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setSelectedAvatar(url)}
                                                    className={`w-16 h-16 rounded-full border-2 overflow-hidden transition-all duration-300 ${selectedAvatar === url ? 'border-blue-500 scale-110 shadow-[0_0_20px_rgba(59,130,246,0.6)] ring-2 ring-blue-500/20' : 'border-white/10 opacity-40 hover:opacity-100 hover:scale-105 hover:border-white/30 grayscale hover:grayscale-0'}`}
                                                >
                                                    <img src={url} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            <InputGroup delay={0.6}>
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40">
                                    <Lock size={18} />
                                </div>
                                <StyledInput
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </InputGroup>
                        </div>

                        <motion.button
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7 }}
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium py-3 rounded-xl hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] transition-all flex items-center justify-center gap-2 group relative overflow-hidden"
                            disabled={loading}
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            {loading ? <Loader2 className="animate-spin" size={20} /> : (
                                <>
                                    <span>{isLogin ? 'Initialize Sequence' : 'Register ID'}</span>
                                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </motion.button>
                    </form>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        className="mt-6 text-center"
                    >
                        <p className="text-white/60 text-sm">
                            {isLogin ? "New to the crew?" : "Already have access?"}{" "}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="text-blue-400 hover:text-blue-300 font-medium hover:underline transition-all"
                            >
                                {isLogin ? 'Apply for Transfer' : 'Login Here'}
                            </button>
                        </p>
                    </motion.div>
                </GlassCard>
            </motion.div>
        </div>
    );
}



const GlassCard = styled.div`
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  padding: 40px;
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  }
`;

const InputGroup = ({ children, delay }: { children: React.ReactNode; delay: number }) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay }}
        className="relative"
    >
        {children}
    </motion.div>
);

const StyledInput = styled.input`
  width: 100%;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 14px 16px 14px 44px;
  border-radius: 12px;
  color: white;
  outline: none;
  font-family: 'Montserrat', sans-serif;
  transition: all 0.3s ease;

  &:focus {
    border-color: rgba(59, 130, 246, 0.5);
    background: rgba(0, 0, 0, 0.5);
    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
  }

  &::placeholder {
    color: rgba(255, 255, 255, 0.3);
  }
`;
