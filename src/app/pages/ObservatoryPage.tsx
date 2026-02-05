import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import Planetarium from '../components/Planetarium';

interface ObservatoryPageProps {
    onBack: () => void;
}

export default function ObservatoryPage({ onBack }: ObservatoryPageProps) {
    return (
        <div className="min-h-screen bg-[#000814]">
            {/* Header */}
            <motion.header
                className="fixed top-0 left-0 right-0 z-50 px-8 py-6 bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                <div className="max-w-[1400px] mx-auto flex items-center justify-between">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-3 text-white/80 hover:text-white transition-colors"
                        style={{ fontFamily: 'Montserrat, sans-serif', fontWeight: 300 }}
                    >
                        <ArrowLeft size={20} />
                        Back to Dashboard
                    </button>
                    
                    <div className="w-20" /> {/* Spacer for centering */}
                </div>
            </motion.header>

            {/* Planetarium Content */}
            <div className="pt-20">
                <Planetarium />
            </div>
        </div>
    );
}
