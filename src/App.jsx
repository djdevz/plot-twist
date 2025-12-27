import React, { useState, useEffect, useRef } from 'react';
import { Film, Tv, Star, Play, RotateCcw, Trophy, AlertCircle, CheckCircle2, Share2, XCircle, Lock, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import CryptoJS from 'crypto-js';
import { createClient } from '@supabase/supabase-js';

// --- SUPABASE CONFIG ---
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// --- SECURITY CONFIG ---
const SALT = "MY_WIFE_IS_THE_BEST_FILM_BUFF_123"; 
const SECRET_KEY = "SUPER_SECRET_FAMILY_KEY"; 

// --- UTILS ---
const hashAnswer = (text) => {
  const normalized = text.toLowerCase().replace(/[^a-z0-9]/g, '');
  return CryptoJS.SHA256(normalized + SALT).toString();
};

const decryptTitle = (cipherText) => {
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch (e) { return "Error Decrypting"; }
};

// --- COMPONENTS ---

const MainMenu = ({ onStart, highScore, loading }) => (
  <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center animate-fadeIn">
    <div className="bg-slate-800 p-4 rounded-full mb-6 shadow-lg shadow-emerald-500/20">
      <Film size={48} className="text-emerald-400" />
    </div>
    <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">PLOT TWIST</h1>
    <p className="text-slate-400 mb-8 max-w-xs">The badly explained movie guessing game.</p>
    
    <button 
      onClick={onStart}
      disabled={loading}
      className="w-full max-w-xs bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-wait text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
    >
      {loading ? <Loader2 className="animate-spin"/> : <Play size={20} />} 
      {loading ? "Loading Movies..." : "Play Now"}
    </button>

    {highScore > 0 && (
      <div className="mt-8 flex items-center gap-2 text-slate-500 bg-slate-800/50 px-4 py-2 rounded-full">
        <Trophy size={16} className="text-yellow-500" />
        <span className="text-sm font-medium">Session High: {highScore}</span>
      </div>
    )}
  </div>
);

const SummaryScreen = ({ score, correctCount, totalQuestions, onRestart }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (score > 0) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#34d399', '#fbbf24', '#ffffff'] });
    }
  }, [score]);

  const handleShare = () => {
    const text = `🎬 Plot Twist Result\n⭐ Score: ${score}\n✅ Correct: ${correctCount}/${totalQuestions}\n\nCan you beat me?`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center animate-fadeIn">
      <h2 className="text-3xl font-bold text-white mb-2">That's a Wrap! 🎬</h2>
      <div className="bg-slate-800 p-8 rounded-2xl w-full max-w-xs mb-6 border border-slate-700 shadow-2xl">
        <div className="text-sm text-slate-400 uppercase tracking-wider mb-1">Final Score</div>
        <div className="text-5xl font-black text-emerald-400 mb-4">{score}</div>
        <div className="h-px bg-slate-700 w-full mb-4"></div>
        <div className="flex justify-between text-sm text-slate-300">
          <span>Streak</span>
          <span>{correctCount} / {totalQuestions}</span>
        </div>
      </div>
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button onClick={handleShare} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center justify-center gap-2">
          {copied ? <CheckCircle2 size={20} /> : <Share2 size={20} />} {copied ? "Copied!" : "Share Result"}
        </button>
        <button onClick={onRestart} className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-xl transition-all flex items-center justify-center gap-2">
          <RotateCcw size={20} /> Back to Menu
        </button>
      </div>
    </div>
  );
};

const GameScreen = ({ data, onFinish, onQuit }) => {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState('');
  const [totalScore, setTotalScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundStatus, setRoundStatus] = useState('playing'); 
  const [feedback, setFeedback] = useState('');
  const [timeLeft, setTimeLeft] = useState(30); 
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const timerRef = useRef(null);
  const inputRef = useRef(null);

  const currentItem = data[index];
  const isMovie = currentItem.type === 'movie';

  useEffect(() => {
    if (roundStatus === 'playing') {
      inputRef.current?.focus();
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleTimeOut();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [index, roundStatus]);

  const handleTimeOut = () => {
    setRoundStatus('fail');
    setFeedback("Time's Up!");
  };

  const calculateRoundScore = () => {
    const timePenalty = (30 - timeLeft) * 10; 
    const guessPenalty = wrongGuesses * 200;
    return Math.max(100, 1000 - timePenalty - guessPenalty); 
  };

  const handleGuess = (e) => {
    e.preventDefault();
    if (!guess.trim() || roundStatus !== 'playing') return;

    const userHash = hashAnswer(guess);
    // Note: Supabase returns JSONB as an array, so .includes works perfectly
    const isCorrect = currentItem.accepted_hashes.includes(userHash);

    if (isCorrect) {
      clearInterval(timerRef.current);
      const points = calculateRoundScore();
      setTotalScore(prev => prev + points);
      setCorrectCount(prev => prev + 1);
      setRoundStatus('success');
      setFeedback(`+${points} pts`);
      if (navigator.vibrate) navigator.vibrate(50);
    } else {
      setWrongGuesses(prev => prev + 1);
      setFeedback('Incorrect');
      setGuess(''); 
      setTimeout(() => setFeedback(''), 1000);
    }
  };

  const handleNext = () => {
    if (index + 1 < data.length) {
      setIndex(prev => prev + 1);
      setGuess('');
      setRoundStatus('playing');
      setFeedback('');
      setTimeLeft(30);
      setWrongGuesses(0);
    } else {
      onFinish(totalScore, correctCount);
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto p-4 animate-fadeIn">
      <div className="flex justify-between items-center mb-6 text-slate-400">
        <div className="flex items-center gap-2">
          {isMovie ? <Film size={18} /> : <Tv size={18} />}
          <span className="text-xs font-bold tracking-widest uppercase">{isMovie ? 'Movie' : 'TV Show'} {index + 1}/{data.length}</span>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full">
          <Star size={14} className="text-yellow-500 fill-yellow-500" />
          <span className="font-mono text-white">{totalScore}</span>
        </div>
      </div>
      <div className="w-full bg-slate-800 h-2 rounded-full mb-8 overflow-hidden">
        <div className={`h-full transition-all duration-1000 ease-linear ${timeLeft < 10 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${(timeLeft / 30) * 100}%` }} />
      </div>
      <div className="flex-grow flex flex-col justify-center mb-8">
        <h2 className="text-2xl md:text-3xl font-medium text-white text-center leading-relaxed">"{currentItem.plot}"</h2>
      </div>
      <div className="mt-auto">
        {roundStatus === 'success' && (
          <div className="bg-emerald-500/10 border border-emerald-500/50 rounded-xl p-6 text-center animate-slideUp">
            <div className="flex justify-center mb-2 text-emerald-400"><CheckCircle2 size={40} /></div>
            <h3 className="text-xl font-bold text-white mb-1">{decryptTitle(currentItem.encrypted_title)}</h3>
            <p className="text-emerald-400 font-mono text-sm mb-4">{feedback}</p>
            <button onClick={handleNext} className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg">Next Challenge</button>
          </div>
        )}
        {roundStatus === 'fail' && (
          <div className="bg-rose-500/10 border border-rose-500/50 rounded-xl p-6 text-center animate-slideUp">
            <div className="flex justify-center mb-2 text-rose-500"><XCircle size={40} /></div>
            <h3 className="text-xl font-bold text-white mb-1">Time's Up!</h3>
            <p className="text-rose-400 text-sm mb-4">The answer remains a mystery...</p>
            <div className="flex gap-2">
              <button onClick={onQuit} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-lg">Quit</button>
              <button onClick={handleNext} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-3 rounded-lg">Next Movie</button>
            </div>
          </div>
        )}
        {roundStatus === 'playing' && (
          <form onSubmit={handleGuess} className="relative">
             <div className="relative">
              <input ref={inputRef} type="text" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Type your guess..." className={`w-full bg-slate-800 text-white p-4 pl-4 pr-12 rounded-xl border-2 focus:outline-none focus:ring-2 transition-all ${feedback === 'Incorrect' ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20 animate-shake' : 'border-slate-700 focus:border-emerald-500 focus:ring-emerald-500/20'}`} autoFocus />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">{timeLeft < 10 && <AlertCircle className="text-rose-500 animate-pulse"/>}</div>
            </div>
            <button type="submit" className="mt-4 w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl transition-colors">Guess</button>
            {feedback === 'Incorrect' && <p className="text-center text-rose-500 text-sm mt-3 font-medium animate-pulse">Not quite! Try again (-200 pts)</p>}
          </form>
        )}
      </div>
    </div>
  );
};

// --- DATA GENERATOR (Use this to create JSON for Supabase) ---
const DevEncoder = () => {
  const [inputTitle, setInputTitle] = useState('');
  const [inputVariations, setInputVariations] = useState('');
  const [result, setResult] = useState(null);

  const generate = () => {
    if(!inputTitle) return;
    const encryptedTitle = CryptoJS.AES.encrypt(inputTitle, SECRET_KEY).toString();
    const variations = inputVariations.split(',').map(v => v.trim());
    const hashes = variations.map(v => hashAnswer(v));
    setResult({ encrypted_title: encryptedTitle, accepted_hashes: hashes });
  };

  return (
    <div className="mt-20 p-6 border-t border-slate-800 text-slate-400 text-xs bg-slate-900/50">
      <p className="font-bold mb-4 flex items-center gap-2 text-emerald-400 uppercase tracking-widest"><Lock size={14}/> Secure Data Generator</p>
      <div className="flex flex-col gap-3">
        <input className="bg-slate-800 p-3 rounded w-full text-white border border-slate-700" placeholder="Display Title (e.g. Batman)" value={inputTitle} onChange={e => setInputTitle(e.target.value)}/>
        <input className="bg-slate-800 p-3 rounded w-full text-white border border-slate-700" placeholder="Accepted Answers (comma separated)" value={inputVariations} onChange={e => setInputVariations(e.target.value)}/>
        <button onClick={generate} className="bg-emerald-600 text-white p-2 rounded font-bold">Generate for Supabase</button>
      </div>
      {result && <pre className="mt-4 bg-black p-4 rounded text-emerald-500 overflow-x-auto whitespace-pre-wrap font-mono select-all">{JSON.stringify(result, null, 2)}</pre>}
    </div>
  );
};

// --- MAIN APP ---

export default function App() {
  const [view, setView] = useState('menu'); 
  const [lastScore, setLastScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // Data State
  const [gameData, setGameData] = useState([]);
  const [loading, setLoading] = useState(true);

  // FETCH DATA FROM SUPABASE
  useEffect(() => {
    async function fetchData() {
      const { data, error } = await supabase.from('questions').select('*');
      if (error) console.error('Error:', error);
      else {
        // Randomize the order (Fisher-Yates Shuffle)
        const shuffled = data.sort(() => 0.5 - Math.random());
        setGameData(shuffled);
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const startGame = () => setView('game');
  const finishGame = (score, count) => {
    setLastScore(score);
    setCorrectCount(count);
    if (score > highScore) setHighScore(score);
    setView('summary');
  };
  const goToMenu = () => setView('menu');

  return (
    <div className="min-h-screen bg-slate-900 font-sans selection:bg-emerald-500/30">
      {view === 'menu' && (
        <>
          <MainMenu onStart={startGame} highScore={highScore} loading={loading} />
          {/* Uncomment this line below when YOU need to add movies, otherwise keep it hidden! */}
          {/* <div className="max-w-md mx-auto"><DevEncoder /></div> */}
        </>
      )}
      {view === 'game' && <GameScreen data={gameData} onFinish={finishGame} onQuit={goToMenu} />}
      {view === 'summary' && <SummaryScreen score={lastScore} correctCount={correctCount} totalQuestions={gameData.length} onRestart={goToMenu} />}
    </div>
  );
}