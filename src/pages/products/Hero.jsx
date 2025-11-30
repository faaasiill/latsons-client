import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

const Hero = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0.5, y: 0.5 });
  const [isHovering, setIsHovering] = useState(false);
  const [rotatingCards, setRotatingCards] = useState([]);

  const demoImages = [
    {
      id: "1",
      src: "https://i.pinimg.com/1200x/d1/6c/97/d16c978daebfa053b3c893b18c4a1bc2.jpg",
      alt: "Mountain landscape",
      rotation: -15,
    },
    {
      id: "2",
      src: "https://i.pinimg.com/1200x/7d/81/1b/7d811b3a401051ae38ccf15d39e3c4a2.jpg",
      alt: "Abstract art",
      rotation: -8,
    },
    {
      id: "3",
      src: "https://i.pinimg.com/1200x/18/c9/c9/18c9c9188272ceada6040c02829076cf.jpg",
      alt: "City skyline",
      rotation: 5,
    },
    {
      id: "4",
      src: "https://i.pinimg.com/736x/5e/3c/5d/5e3c5dcddeca1798f4a911a52b32e553.jpg",
      alt: "Nature photography",
      rotation: 12,
    },
    {
      id: "5",
      src: "https://i.pinimg.com/736x/4c/32/32/4c3232c0316a3c37ec94afb0284aa4e9.jpg",
      alt: "Digital art",
      rotation: -12,
    },
    {
      id: "6",
      src: "https://i.pinimg.com/1200x/51/1e/7b/511e7b3e0ab39b7d55e3e68a62470f3d.jpg",
      alt: "Tropical leaves",
      rotation: 8,
    },
    {
      id: "7",
      src: "https://i.pinimg.com/1200x/5a/09/cf/5a09cf9b844b75dcc75454f545b713db.jpg",
      alt: "Architecture",
      rotation: 8,
    },
    {
      id: "8",
      src: "https://i.pinimg.com/736x/db/96/9a/db969ab149a660403848c3462da4075c.jpg",
      alt: "Technology",
      rotation: 8,
    },
  ];

  const features = [
    {
      title: "Realistic Results",
      description: "Photos that look professionally crafted",
    },
    {
      title: "Fast Generation",
      description: "Turn ideas into images in seconds.",
    },
    {
      title: "Diverse Styles",
      description: "Choose from a wide range of artistic options.",
    },
  ];

  // Initialize rotating cards
  useEffect(() => {
    setRotatingCards(demoImages.map((_, i) => i * (360 / demoImages.length)));
  }, []);

  // Continuous rotation animation
  useEffect(() => {
    const interval = setInterval(() => {
      setRotatingCards((prev) => {
        if (prev.length === 0) return prev;
        return prev.map((angle) => (angle + 0.3) % 360);
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  };

  return (
    <div className="relative w-full min-h-screen mt-20 bg-black overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(147, 51, 234, 0.3) 0%, transparent 70%)',
            animation: 'pulse 4s ease-in-out infinite'
          }}
        />
        <div 
          className="absolute bottom-0 left-0 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)',
            animation: 'pulse 4s ease-in-out infinite 2s'
          }}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8">
        {/* Carousel Container */}
        <div
          className="relative w-full z-10 mt-10 max-w-6xl h-96 sm:h-[500px] mb-12 sm:mb-16"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          style={{ perspective: '1000px' }}
        >
          {/* Rotating Image Cards */}
          <div className="absolute inset-0 flex items-center justify-center">
            {demoImages.map((image, index) => {
              const angle = (rotatingCards[index] || 0) * (Math.PI / 180);
              const radius = 180;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;

              const perspectiveX = (mousePosition.x - 0.5) * 20;
              const perspectiveY = (mousePosition.y - 0.5) * 20;

              return (
                <div
                  key={image.id}
                  className="absolute w-32 h-40 sm:w-40 sm:h-48"
                  style={{
                    transform: `
                      translate(${x}px, ${y}px)
                      rotateX(${perspectiveY}deg)
                      rotateY(${perspectiveX}deg)
                      rotateZ(${image.rotation}deg)
                    `,
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.3s ease-out',
                    willChange: 'transform'
                  }}
                >
                  <div
                    className="relative w-full h-full rounded-2xl overflow-hidden shadow-2xl cursor-pointer group"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="w-full h-full object-cover transition-transform  duration-500 group-hover:scale-110"
                      loading={index < 3 ? "eager" : "lazy"}
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content Section */}
        <div className="relative z-20 text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <h1 className="text-4xl tracking-tighter sm:text-5xl lg:text-6xl font-medium text-white mb-4 sm:mb-6 leading-tight">
            Reliable Devices and Accessories for Modern Users
          </h1>

        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 0.2;
            transform: scale(1);
          }
          50% {
            opacity: 0.3;
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
};

export default Hero;