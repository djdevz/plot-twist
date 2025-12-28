import React, { useState, useEffect, useRef } from 'react';
import { Film, Tv, Star, Play, RotateCcw, Trophy, AlertCircle, CheckCircle2, Share2, XCircle, Lock, Loader2, Calendar, SkipForward, User } from 'lucide-react';
import confetti from 'canvas-confetti';
import CryptoJS from 'crypto-js';
import { createClient } from '@supabase/supabase-js';

// --- CONFIG ---
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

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
  } catch (e) { return "Hidden"; }
};

const getTodayString = () => new Date().toISOString().split('T')[0];

// --- COMPONENTS ---

// 1. LEADERBOARD SCREEN
const LeaderboardScreen = ({ onBack, mode }) => {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchScores() {
      // Fetch top 10 scores for the selected mode
      const { data } = await supabase
        .from('leaderboard')
        .select('*')
        .eq('mode', mode)
        .order('score', { ascending: false })
        .limit(10);
      setScores(data || []);
      setLoading(false);
    }
    fetchScores();
  }, [mode]);

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-900 p-4 animate-fadeIn">
      <div className="flex items-center gap-2 mb-6 text-emerald-400">
        <Trophy size={24} />
        <h2 className="text-xl font-bold text-white uppercase tracking-wider">{mode} Leaders</h2>
      </div>
      
      <div className="flex-grow overflow-y-auto bg-slate-800/50 rounded-xl border border-slate-700 p-4 space-y-3">
        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="animate-spin text-emerald-500"/></div>
        ) : scores.length === 0 ? (
          <p className="text-slate-500 text-center">No scores yet. Be the first!</p>
        ) : (
          scores.map((s, i) => (
            <div key={s.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700/50">
              <div className="flex items-center gap-3">
                <span className={`font-mono font-bold w-6 ${i < 3 ? 'text-yellow-400' : 'text-slate-500'}`}>#{i+1}</span>
                <span className="text-white font-medium truncate max-w-[150px]">{s.username}</span>
              </div>
              <span className="text-emerald-400 font-bold font-mono">{s.score}</span>
            </div>
          ))
        )}
      </div>

      <button onClick={onBack} className="mt-4 w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl">
        Back
      </button>
    </div>
  );
};

// 2. MAIN MENU
const MainMenu = ({ onStartNormal, onStartDaily, onViewLeaderboard }) => (
  <div className="flex flex-col h-[100dvh] items-center justify-center p-6 text-center animate-fadeIn overflow-hidden">
    <div className="bg-slate-800 p-5 rounded-full mb-6 shadow-xl shadow-emerald-500/10">
      <Film size={56} className="text-emerald-400" />
    </div>
    <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">PLOT TWIST</h1>
    <p className="text-slate-400 mb-10 max-w-xs text-sm">The badly explained movie guessing game.</p>
    
    <div className="w-full max-w-xs space-y-3">
      <button onClick={onStartNormal} className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-3">
        <Play size={20} fill="currentColor" /> Play Endless
      </button>

      <button onClick={onStartDaily} className="w-full bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold py-4 rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-3">
        <Calendar size={20} /> Daily Challenge
      </button>

      <button onClick={onViewLeaderboard} className="w-full bg-transparent hover:bg-slate-800/50 text-slate-400 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
        <Trophy size={16} /> View Leaderboard
      </button>
    </div>
  </div>
);

// 3. GAME OVER / SUMMARY
const SummaryScreen = ({ score, correctCount, totalQuestions, mode, dailyWon, onRestart, onViewLeaderboard }) => {
  const [username, setUsername] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const isDaily = mode === 'daily';

  useEffect(() => {
    if (score > 0 || dailyWon) confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  }, []);

  const handleSubmitScore = async () => {
    if (!username.trim()) return;
    await supabase.from('leaderboard').insert([{ username, score, mode }]);
    setSubmitted(true);
  };

  const handleShare = () => {
    const text = isDaily 
      ? `🎬 Plot Twist Daily ${getTodayString()}\n${dailyWon ? '✅ Won' : '❌ Lost'}\nScore: ${score}`
      : `🎬 Plot Twist Endless\n⭐ Score: ${score}\n✅ Streak: ${correctCount}`;
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="flex flex-col h-[100dvh] items-center justify-center p-6 text-center animate-fadeIn">
      <h2 className="text-3xl font-bold text-white mb-6">{isDaily && !dailyWon ? "Game Over 🥀" : "That's a Wrap! 🎬"}</h2>
      
      <div className="bg-slate-800 p-6 rounded-2xl w-full max-w-xs mb-6 border border-slate-700 shadow-2xl">
        <div className="text-xs text-slate-400 uppercase tracking-widest mb-1">Final Score</div>
        <div className="text-5xl font-black text-emerald-400 mb-4">{score}</div>
        {!isDaily && (
          <div className="flex justify-between text-sm text-slate-300 border-t border-slate-700 pt-3">
            <span>Streak</span>
            <span>{correctCount} / {totalQuestions}</span>
          </div>
        )}
      </div>

      {!submitted ? (
        <div className="w-full max-w-xs mb-6 flex gap-2">
          <input 
            className="bg-slate-800 text-white px-4 py-3 rounded-xl flex-grow focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Name for leaderboard"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <button onClick={handleSubmitScore} className="bg-emerald-600 p-3 rounded-xl text-white disabled:opacity-50" disabled={!username}>
            Save
          </button>
        </div>
      ) : (
        <p className="text-emerald-400 mb-6 text-sm">Score Saved!</p>
      )}

      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        <button onClick={handleShare} className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2">
          <Share2 size={18} /> Share
        </button>
        <button onClick={onViewLeaderboard} className="bg-slate-700 text-white font-bold py-3 rounded-xl">
          Leaderboard
        </button>
        {/* Hide Play Again if Daily Mode */}
        {!isDaily ? (
          <button onClick={onRestart} className="bg-emerald-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2">
            <RotateCcw size={18} /> Replay
          </button>
        ) : (
          <button onClick={onRestart} className="bg-slate-800 text-slate-500 cursor-not-allowed font-bold py-3 rounded-xl">
            See you tomorrow
          </button>
        )}
      </div>
    </div>
  );
};

// 4. GAME SCREEN
const GameScreen = ({ data, mode, onFinish, onQuit }) => {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState('');
  const [totalScore, setTotalScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [roundStatus, setRoundStatus] = useState('playing'); 
  const [feedback, setFeedback] = useState('');
  const [timeLeft, setTimeLeft] = useState(30); 
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const timerRef = useRef(null);
  
  const currentItem = data[index];
  const isMovie = currentItem?.type === 'movie';
  const isDaily = mode === 'daily';

  useEffect(() => {
    if (roundStatus === 'playing') {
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
    // If Daily, show the answer on fail
    if (isDaily) setFeedback(`It was: ${decryptTitle(currentItem.encrypted_title)}`);
    else setFeedback("Time's Up!");
  };

  const calculateScore = () => {
    const timePenalty = (30 - timeLeft) * 10; 
    const guessPenalty = wrongGuesses * 200;
    return Math.max(100, 1000 - timePenalty - guessPenalty); 
  };

  const handleGuess = (e) => {
    e?.preventDefault();
    if (!guess.trim() || roundStatus !== 'playing') return;

    const userHash = hashAnswer(guess);
    const isCorrect = currentItem.accepted_hashes.includes(userHash);

    if (isCorrect) {
      clearInterval(timerRef.current);
      const points = calculateScore();
      setTotalScore(prev => prev + points);
      setCorrectCount(prev => prev + 1);
      setRoundStatus('success');
      setFeedback(`+${points} pts`);
      if (isDaily) {
        // Mark as played today in local storage
        localStorage.setItem(`daily_played_${getTodayString()}`, 'true');
      }
    } else {
      setWrongGuesses(prev => prev + 1);
      setFeedback('Incorrect');
      setGuess(''); 
      setTimeout(() => setFeedback(''), 1000);
    }
  };

  const handleSkip = () => {
    setWrongGuesses(prev => prev + 1); // Penalty?
    handleNext();
  };

  const handleNext = () => {
    // If Daily, the game ends after 1 question
    if (isDaily) {
      onFinish(totalScore, correctCount, roundStatus === 'success');
      return;
    }

    if (index + 1 < data.length) {
      setIndex(prev => prev + 1);
      setGuess('');
      setRoundStatus('playing');
      setFeedback('');
      setTimeLeft(30);
      setWrongGuesses(0);
    } else {
      onFinish(totalScore, correctCount, true);
    }
  };

  if (!currentItem) return <div className="p-10 text-white">Loading...</div>;

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-900 animate-fadeIn">
      {/* HEADER (Fixed Height) */}
      <div className="flex-none p-4 flex justify-between items-center text-slate-400 bg-slate-900 z-10">
        <div className="flex items-center gap-2">
          {isDaily ? <Calendar size={18} className="text-emerald-400"/> : (isMovie ? <Film size={18} /> : <Tv size={18} />)}
          <span className="text-xs font-bold tracking-widest uppercase">
            {isDaily ? "Daily Challenge" : `${index + 1} / ${data.length}`}
          </span>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full">
          <Star size={14} className="text-yellow-500 fill-yellow-500" />
          <span className="font-mono text-white">{totalScore}</span>
        </div>
      </div>

      {/* TIMER BAR */}
      <div className="w-full bg-slate-800 h-1 flex-none">
        <div className={`h-full transition-all duration-1000 ease-linear ${timeLeft < 10 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${(timeLeft / 30) * 100}%` }} />
      </div>

      {/* PLOT AREA (Flexible & Scrollable) */}
      <div className="flex-grow overflow-y-auto p-6 flex flex-col justify-center items-center text-center">
        <h2 className="text-2xl md:text-3xl font-medium text-white leading-relaxed">
          "{currentItem.plot}"
        </h2>
      </div>

      {/* INPUT AREA (Fixed Bottom) */}
      <div className="flex-none p-4 bg-slate-900 border-t border-slate-800">
        {roundStatus === 'success' || (roundStatus === 'fail' && isDaily) ? (
          <div className={`rounded-xl p-4 text-center animate-slideUp border ${roundStatus === 'success' ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-rose-500/10 border-rose-500/50'}`}>
            <h3 className="text-xl font-bold text-white mb-1">
              {roundStatus === 'success' ? decryptTitle(currentItem.encrypted_title) : "Game Over"}
            </h3>
            <p className={`${roundStatus === 'success' ? 'text-emerald-400' : 'text-rose-400'} font-mono text-sm mb-3`}>{feedback}</p>
            <button onClick={handleNext} className={`w-full text-white font-bold py-3 rounded-lg ${roundStatus === 'success' ? 'bg-emerald-500' : 'bg-slate-700'}`}>
              {isDaily ? "See Results" : "Next Challenge"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleGuess} className="flex gap-2">
             <div className="relative flex-grow">
              <input 
                type="text" 
                value={guess} 
                onChange={(e) => setGuess(e.target.value)} 
                placeholder="Guess..." 
                className={`w-full bg-slate-800 text-white p-4 rounded-xl border-2 focus:outline-none focus:ring-2 transition-all ${feedback === 'Incorrect' ? 'border-rose-500 animate-shake' : 'border-slate-700 focus:border-emerald-500'}`}
                autoFocus
              />
            </div>
            {/* Skip Button (Only visible if not daily or up to you) */}
            {!isDaily && (
              <button type="button" onClick={handleSkip} className="bg-slate-800 text-slate-400 p-4 rounded-xl hover:bg-slate-700 transition-colors">
                <SkipForward size={24} />
              </button>
            )}
            <button type="submit" className="bg-emerald-600 text-white p-4 rounded-xl font-bold hover:bg-emerald-500 transition-colors">
              Go
            </button>
          </form>
        )}
         {feedback === 'Incorrect' && <p className="text-center text-rose-500 text-xs mt-2 absolute bottom-1 left-0 w-full">Try again!</p>}
      </div>
    </div>
  );
};

// --- APP ORCHESTRATOR ---
export default function App() {
  const [view, setView] = useState('menu'); 
  const [mode, setMode] = useState('normal'); // 'normal' or 'daily'
  const [gameData, setGameData] = useState([]);
  
  // Score State
  const [lastScore, setLastScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [dailyWon, setDailyWon] = useState(false);

  const startNormalGame = async () => {
    const { data } = await supabase.from('questions').select('*').is('play_date', null); // Fetch non-daily questions
    if (data) {
      setGameData(data.sort(() => 0.5 - Math.random()));
      setMode('normal');
      setView('game');
    }
  };

  const startDailyGame = async () => {
    const today = getTodayString();
    // Check if played
    if (localStorage.getItem(`daily_played_${today}`)) {
      alert("You already played today! Come back tomorrow.");
      return;
    }
    
    // Fetch today's question
    const { data } = await supabase.from('questions').select('*').eq('play_date', today);
    
    if (data && data.length > 0) {
      setGameData(data); // Should be array of 1
      setMode('daily');
      setView('game');
    } else {
      alert("No daily movie set for today. Try Normal mode!");
    }
  };

  const finishGame = (score, count, won) => {
    setLastScore(score);
    setCorrectCount(count);
    setDailyWon(won);
    setView('summary');
  };

  return (
    <div className="bg-slate-900 font-sans selection:bg-emerald-500/30">
      {view === 'menu' && (
        <MainMenu 
          onStartNormal={startNormalGame} 
          onStartDaily={startDailyGame} 
          onViewLeaderboard={() => setView('leaderboard')}
        />
      )}
      {view === 'leaderboard' && (
        <LeaderboardScreen 
          mode={mode} 
          onBack={() => setView('menu')} 
        />
      )}
      {view === 'game' && (
        <GameScreen 
          data={gameData} 
          mode={mode} 
          onFinish={finishGame} 
          onQuit={() => setView('menu')} 
        />
      )}
      {view === 'summary' && (
        <SummaryScreen 
          score={lastScore} 
          correctCount={correctCount} 
          totalQuestions={gameData.length} 
          mode={mode}
          dailyWon={dailyWon}
          onRestart={() => setView('menu')} 
          onViewLeaderboard={() => setView('leaderboard')}
        />
      )}
    </div>
  );
}