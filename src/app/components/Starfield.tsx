


const Starfield = () => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none">
            <div
                className="absolute inset-0 opacity-70"
                style={{
                    backgroundImage: 'radial-gradient(2px 2px at 20px 30px, white, rgba(0,0,0,0)), radial-gradient(2px 2px at 60px 70px, white, rgba(0,0,0,0)), radial-gradient(1px 1px at 50px 50px, white, rgba(0,0,0,0)), radial-gradient(1px 1px at 130px 80px, white, rgba(0,0,0,0)), radial-gradient(2px 2px at 90px 10px, white, rgba(0,0,0,0))',
                    backgroundSize: '200px 200px',
                    backgroundRepeat: 'repeat',
                }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 via-transparent to-black/60" />
        </div>
    );
};

export default Starfield;
