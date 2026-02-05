import { ArrowLeft } from 'lucide-react';
import CosmicWeather from '../components/CosmicWeatherDashboard';
import Starfield from '../components/Starfield';
import Aurora from '../components/Aurora';

interface CosmicWeatherPageProps {
    onBack: () => void;
}

const CosmicWeatherPage: React.FC<CosmicWeatherPageProps> = ({ onBack }) => {
    return (
        <div className="min-h-screen bg-[#000814] text-white relative overflow-x-hidden">
            {/* Background elements */}
            <Starfield />
            <Aurora />

            <div className="relative z-10 pt-8 px-8">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-4 group"
                    style={{ fontFamily: 'Montserrat, sans-serif' }}
                >
                    <div className="p-2 rounded-full border border-white/20 group-hover:bg-white/10 transition-all">
                        <ArrowLeft size={18} />
                    </div>
                    <span className="text-sm font-medium tracking-wide">BACK TO DASHBOARD</span>
                </button>

                {/* Render the core component */}
                <CosmicWeather />
            </div>
        </div>
    );
};

export default CosmicWeatherPage;
