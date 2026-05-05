import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const cardImages = [
  { src: '/Sense_MSD.png', name: 'sensehub' },
  { src: '/Logotipo_Herdvision.png', name: 'herdvision' },
  { src: '/ADF_MILKING.png', name: 'adf' },
  { src: '/Logo_VN_tech_Color_(1).png', name: 'villanueva' },
];

const BACK_CARD_IMAGE = '/todolactea.png';

const shuffleCards = () => {
  const selectedLogos = cardImages.slice(0, 4);
  return [...selectedLogos, ...selectedLogos]
    .map((card, index) => ({ ...card, id: index, isMatched: false }))
    .sort(() => Math.random() - 0.5);
};

// Explosión mejorada: Z-INDEX 50 para que vuele sobre las cartas
const Explosion = () => {
  const particles = Array.from({ length: 25 });
  const colors = ['#fde047', '#3b82f6', '#ef4444', '#10b981', '#ffffff'];
  return (
    <div className="absolute inset-0 z-[100] pointer-events-none flex items-center justify-center">
      {particles.map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, x: 0, y: 0, rotate: 0 }}
          animate={{ 
            scale: [0, 1.5, 0], 
            x: (Math.random() - 0.5) * 600, 
            y: (Math.random() - 0.5) * 600,
            rotate: Math.random() * 720
          }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute w-4 h-4 rounded-sm shadow-[0_0_10px_rgba(255,255,255,0.8)]"
          style={{ backgroundColor: colors[i % colors.length] }}
        />
      ))}
    </div>
  );
};

export default function App() {
  const [cards, setCards] = useState(shuffleCards());
  const [flippedCards, setFlippedCards] = useState([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('highScore')) || 0);
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [showExplosion, setShowExplosion] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  // 1. Cronómetro
  useEffect(() => {
    let interval = null;
    if (isActive && !gameWon) {
      interval = setInterval(() => setTimer((t) => t + 1), 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, gameWon]);

  // 2. Lógica de volteo y comparación
  useEffect(() => {
    if (flippedCards.length === 2) {
      const [first, second] = flippedCards;
      setMoves((m) => m + 1);
      if (!isActive) setIsActive(true);

      if (cards[first].name === cards[second].name) {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((card) =>
              card.name === cards[first].name ? { ...card, isMatched: true } : card
            )
          );
          const bonus = Math.max(10, 150 - timer);
          setScore((s) => s + bonus);
          setShowExplosion(true);
          setFlippedCards([]);
          setTimeout(() => setShowExplosion(false), 1000);
        }, 400);
      } else {
        setTimeout(() => setFlippedCards([]), 1000);
      }
    }
  }, [flippedCards]);

  // 3. Condición de victoria
  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.isMatched)) {
      setGameWon(true);
      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('highScore', score);
      }
    }
  }, [cards, score, highScore]);

  // Funciones de control
  const handleFlip = (index) => {
    if (flippedCards.length < 2 && !flippedCards.includes(index) && !cards[index].isMatched) {
      setFlippedCards([...flippedCards, index]);
    }
  };

  const resetGame = () => {
    setCards(shuffleCards());
    setFlippedCards([]);
    setMoves(0);
    setScore(0);
    setTimer(0);
    setIsActive(false);
    setGameWon(false);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden bg-gradient-to-br from-blue-900 via-blue-600 to-cyan-500 font-sans">
      
      {/* HUD de información */}
      <div className="relative z-20 w-full max-w-xl mb-6">
        <h1 className="text-3xl md:text-5xl font-black text-white text-center mb-6 italic tracking-tighter drop-shadow-lg">
          TODO LÁCTEA MEMORY
        </h1>
        
        <div className="grid grid-cols-4 gap-2">
          <Stat label="Tiempo" value={formatTime(timer)} />
          <Stat label="Movs" value={moves} />
          <Stat label="Puntos" value={score} />
          <Stat label="Récord" value={highScore} highlight />
        </div>
      </div>

      {/* Tablero de juego */}
      <div className="relative z-10 p-4 bg-white/20 backdrop-blur-md rounded-[2.5rem] border border-white/30 shadow-2xl">
        <AnimatePresence>
          {showExplosion && <Explosion />}
        </AnimatePresence>

        <div className="grid grid-cols-4 gap-3">
          {cards.map((card, index) => {
            const isRevealed = flippedCards.includes(index) || card.isMatched;
            return (
              <div 
                key={card.id} 
                className="relative w-20 h-28 sm:w-40 sm:h-40 cursor-pointer" 
                onClick={() => handleFlip(index)}
              >
                <motion.div
                  className="w-full h-full"
                  animate={{ rotateY: isRevealed ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 25 }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Dorso */}
                  <div className="absolute w-full h-full rounded-2xl overflow-hidden border-2 border-white/50 shadow-lg" style={{ backfaceVisibility: 'hidden' }}>
                    <img src={BACK_CARD_IMAGE} className="w-full h-full object-cover" alt="Dorso" />
                  </div>
                  {/* Cara Frontal */}
                  <div className="absolute w-full h-full bg-white rounded-2xl shadow-lg flex items-center justify-center p-3" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <img src={card.src} className="max-w-full max-h-full object-contain" alt="Logo" />
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>

      <motion.button 
        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
        onClick={resetGame}
        className="mt-8 px-12 py-3 bg-yellow-400 text-blue-900 font-black hover:cursor-pointer rounded-full shadow-xl hover:bg-white transition-all uppercase"
      >
        {gameWon ? '¡Jugar de nuevo!' : 'Reiniciar'}
      </motion.button>
    </div>
  );
}

// Pequeño componente para las estadísticas
const Stat = ({ label, value, highlight }) => (
  <div className="bg-white/10 p-2 rounded-xl border border-white/20 text-center">
    <p className="text-[10px] text-white/70 uppercase font-bold">{label}</p>
    <p className={`text-lg font-black ${highlight ? 'text-yellow-300' : 'text-white'}`}>{value}</p>
  </div>
);