
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    fallback?: ReactNode;
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(_: Error): State {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }
            return (
                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-200 text-center text-xs">
                    <strong>Components Failed to Load</strong>
                    <br />
                    Telemetry data unavailable.
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
