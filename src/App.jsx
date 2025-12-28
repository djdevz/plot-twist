import React, { useState, useEffect, useRef } from 'react';
import { Film, Tv, Star, Play, RotateCcw, Trophy, AlertCircle, CheckCircle2, Share2, XCircle, Lock, Loader2, Calendar, SkipForward, Book, Globe } from 'lucide-react';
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

const dismissKeyboard = () => {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
};

// --- COMPONENTS ---

// 1. LEADERBOARD SCREEN (Updated with Categories)
const LeaderboardScreen = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('normal'); // 'normal' or 'daily'
  const [subTab, setSubTab] = useState('movie'); // 'movie' or 'tv' (only for normal)
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchScores() {
      setLoading(true);
      let query = supabase
        .from('leaderboard')
        .select('*')
        .eq('mode', activeTab)
        .order('score', { ascending: false })
        .limit(20);

      // Apply category filter only if in Endless mode
      if (activeTab === 'normal') {
        query = query.eq('category', subTab);
      }

      const { data } = await query;
      setScores(data || []);
      setLoading(false);
    }
    fetchScores();
  }, [activeTab, subTab]);

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-900 p-4 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-4">
        <div className="flex items-center gap-2 text-white">
          <button onClick={onBack} className="p-2 rounded-full hover:bg-slate-800"><RotateCcw size={20}/></button>
          <h2 className="text-xl font-bold uppercase tracking-wider">Hall of Fame</h2>
        </div>

        {/* MAIN TABS */}
        <div className="flex bg-slate-800 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('normal')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'normal' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            ENDLESS
          </button>
          <button 
            onClick={() => setActiveTab('daily')}
            className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'daily' ? 'bg-emerald-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
          >
            DAILY
          </button>
        </div>

        {/* SUB TABS (Only for Endless) */}
        {activeTab === 'normal' && (
          <div className="flex gap-2 justify-center">
             <button 
               onClick={() => setSubTab('movie')}
               className={`px-4 py-1 rounded-full text-xs font-bold border transition-all ${subTab === 'movie' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'border-slate-700 text-slate-500'}`}
             >
               MOVIES
             </button>
             <button 
               onClick={() => setSubTab('tv')}
               className={`px-4 py-1 rounded-full text-xs font-bold border transition-all ${subTab === 'tv' ? 'bg-blue-500/20 border-blue-500 text-blue-400' : 'border-slate-700 text-slate-500'}`}
             >
               TV SHOWS
             </button>
          </div>
        )}
      </div>
      
      {/* List */}
      <div className="flex-grow overflow-y-auto bg-slate-800/30 rounded-xl border border-slate-700 p-2 space-y-2">
        {loading ? (
          <div className="flex justify-center p-8"><Loader2 className="animate-spin text-emerald-500"/></div>
        ) : scores.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-slate-500 text-sm">
             <Trophy size={32} className="mb-2 opacity-50"/>
             <p>No scores yet.</p>
          </div>
        ) : (
          scores.map((s, i) => (
            <div key={s.id} className="flex justify-between items-center p-3 bg-slate-800 rounded-lg border border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className={`flex items-center justify-center font-black w-8 h-8 rounded-full text-xs ${i === 0 ? 'bg-yellow-500 text-yellow-900' : i === 1 ? 'bg-slate-400 text-slate-900' : i === 2 ? 'bg-orange-700 text-orange-200' : 'bg-slate-700 text-slate-400'}`}>
                  {i+1}
                </div>
                <div className="flex flex-col">
                  <span className="text-white font-medium truncate max-w-[140px]">{s.username}</span>
                  {activeTab === 'daily' && <span className="text-[10px] text-slate-500 uppercase">{s.category}</span>}
                </div>
              </div>
              <span className="text-emerald-400 font-bold font-mono">{s.score}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// 2. CATEGORY SELECT SCREEN
const CategorySelectScreen = ({ onSelectCategory, onBack }) => {
  const categories = [
    { id: 'movie', label: 'Movies', icon: Film, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/50' },
    { id: 'tv', label: 'TV Shows', icon: Tv, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/50' },
  ];

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-900 p-6 animate-fadeIn">
      <button onClick={onBack} className="self-start mb-8 text-slate-400 hover:text-white flex gap-2 items-center font-bold">
        <RotateCcw size={18}/> Back
      </button>
      <h2 className="text-2xl font-black text-white mb-6 text-center">Pick a Category</h2>
      <div className="grid grid-cols-1 gap-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(cat.id)}
            className={`p-6 rounded-2xl border-2 flex items-center gap-4 transition-all active:scale-95 ${cat.bg} hover:brightness-110`}
          >
            <cat.icon size={32} className={cat.color} />
            <span className="text-xl font-bold text-white">{cat.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// 3. MAIN MENU
const MainMenu = ({ onPlayEndless, onStartDaily, onViewLeaderboard }) => (
  <div className="flex flex-col h-[100dvh] items-center justify-center p-6 text-center animate-fadeIn overflow-hidden">
    <div className="bg-slate-800 p-5 rounded-full mb-6 shadow-xl shadow-emerald-500/10">
      <Film size={56} className="text-emerald-400" />
    </div>
    <h1 className="text-4xl font-black text-white mb-2 tracking-tighter">PLOT TWIST</h1>
    <p className="text-slate-400 mb-10 max-w-xs text-sm">The badly explained movie guessing game.</p>
    
    <div className="w-full max-w-xs space-y-3">
      <button onClick={onPlayEndless} className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-3">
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

// 4. SUMMARY SCREEN (Updated Share Link & Category Saving)
const SummaryScreen = ({ score, correctCount, totalQuestions, mode, category, dailyWon, onRestart, onViewLeaderboard }) => {
  const [username, setUsername] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const isDaily = mode === 'daily';

  useEffect(() => {
    if (score > 0 || dailyWon) confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  }, []);

  const handleSubmitScore = async () => {
    if (!username.trim()) return;
    // Save Category as well!
    await supabase.from('leaderboard').insert([{ username, score, mode, category }]);
    setSubmitted(true);
  };

  const handleShare = () => {
    const link = "https://plot-twist-beta.vercel.app/";
    const text = isDaily 
      ? `🎬 Plot Twist Daily ${getTodayString()}\n${dailyWon ? '✅ Won' : '❌ Lost'}\nScore: ${score}\nPlay here: ${link}`
      : `🎬 Plot Twist Endless\n⭐ Score: ${score}\n✅ Streak: ${correctCount}\nPlay here: ${link}`;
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
          <button onClick={handleSubmitScore} className="bg-emerald-600 p-3 rounded-xl text-white disabled:opacity-50" disabled={!username}>Save</button>
        </div>
      ) : (
        <p className="text-emerald-400 mb-6 text-sm">Score Saved!</p>
      )}

      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        <button onClick={handleShare} className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2">
          <Share2 size={18} /> Share
        </button>
        <button onClick={onViewLeaderboard} className="bg-slate-700 text-white font-bold py-3 rounded-xl">Leaderboard</button>
        {!isDaily ? (
          <button onClick={onRestart} className="bg-emerald-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2"><RotateCcw size={18} /> Replay</button>
        ) : (
          <button onClick={onRestart} className="bg-slate-800 text-slate-500 cursor-not-allowed font-bold py-3 rounded-xl">See you tomorrow</button>
        )}
      </div>
    </div>
  );
};

// 5. GAME SCREEN (Updated Enter Key Logic)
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
  const inputRef = useRef(null);
  const nextBtnRef = useRef(null); // Ref for auto-focusing next button
  
  const currentItem = data[index];
  const isDaily = mode === 'daily';

  // Enter Key Listener for Success Screen
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' && roundStatus === 'success') {
        handleNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [roundStatus, index]); // Re-bind when status changes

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
    dismissKeyboard();
    setRoundStatus('fail');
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
      dismissKeyboard();
      clearInterval(timerRef.current);
      const points = calculateScore();
      setTotalScore(prev => prev + points);
      setCorrectCount(prev => prev + 1);
      setRoundStatus('success');
      setFeedback(`+${points} pts`);
      if (isDaily) localStorage.setItem(`daily_played_${getTodayString()}`, 'true');
    } else {
      setWrongGuesses(prev => prev + 1);
      setFeedback('Incorrect');
      setGuess(''); 
      setTimeout(() => setFeedback(''), 1000);
    }
  };

  const handleSkip = () => { dismissKeyboard(); handleNext(); };
  const handleEndGame = () => { dismissKeyboard(); onFinish(totalScore, correctCount, false); };

  const handleNext = () => {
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
      {/* HEADER */}
      <div className="flex-none p-4 flex justify-between items-center bg-slate-900 z-10 border-b border-slate-800">
        <div className="flex items-center gap-3">
          {!isDaily ? (
            <button onClick={handleEndGame} className="flex items-center gap-1 text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded hover:bg-rose-500/20 transition-colors">
              <XCircle size={14} /> END RUN
            </button>
          ) : (
             <div className="flex items-center gap-2 text-emerald-400">
                <Calendar size={18}/> 
                <span className="text-xs font-bold tracking-widest uppercase">DAILY</span>
             </div>
          )}
        </div>
        <div className="text-slate-500 text-xs font-bold tracking-widest">
          {isDaily ? getTodayString() : `${index + 1} / ${data.length}`}
        </div>
        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded-full">
          <Star size={14} className="text-yellow-500 fill-yellow-500" />
          <span className="font-mono text-white text-sm">{totalScore}</span>
        </div>
      </div>

      <div className="w-full bg-slate-800 h-1 flex-none">
        <div className={`h-full transition-all duration-1000 ease-linear ${timeLeft < 10 ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${(timeLeft / 30) * 100}%` }} />
      </div>

      {!isDaily && roundStatus === 'playing' && (
        <div className="flex justify-end px-4 py-2">
           <button onClick={handleSkip} className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1 transition-colors">SKIP <SkipForward size={14} /></button>
        </div>
      )}

      <div className="flex-grow overflow-y-auto px-6 py-2 flex flex-col justify-center items-center text-center">
        <h2 className="text-xl md:text-3xl font-medium text-white leading-relaxed animate-fadeIn">"{currentItem.plot}"</h2>
      </div>

      <div className="flex-none p-4 bg-slate-900 border-t border-slate-800">
        {roundStatus === 'success' || (roundStatus === 'fail' && isDaily) ? (
          <div className={`rounded-xl p-4 text-center animate-slideUp border ${roundStatus === 'success' ? 'bg-emerald-500/10 border-emerald-500/50' : 'bg-rose-500/10 border-rose-500/50'}`}>
            <h3 className="text-xl font-bold text-white mb-1">
              {roundStatus === 'success' ? decryptTitle(currentItem.encrypted_title) : "Game Over"}
            </h3>
            <p className={`${roundStatus === 'success' ? 'text-emerald-400' : 'text-rose-400'} font-mono text-sm mb-3`}>{feedback}</p>
            <button ref={nextBtnRef} onClick={handleNext} className={`w-full text-white font-bold py-3 rounded-lg ${roundStatus === 'success' ? 'bg-emerald-500' : 'bg-slate-700'}`}>
              {isDaily ? "See Results" : "Next Challenge (Enter ↵)"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleGuess} className="flex gap-2">
             <div className="relative flex-grow">
              <input ref={inputRef} type="text" value={guess} onChange={(e) => setGuess(e.target.value)} placeholder="Guess the movie..." className={`w-full bg-slate-800 text-white p-4 rounded-xl border-2 focus:outline-none focus:ring-2 transition-all ${feedback === 'Incorrect' ? 'border-rose-500 animate-shake' : 'border-slate-700 focus:border-emerald-500'}`} autoFocus />
            </div>
            <button type="submit" className="bg-emerald-600 text-white px-6 rounded-xl font-bold hover:bg-emerald-500 transition-colors">Go</button>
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
  const [mode, setMode] = useState('normal'); 
  const [category, setCategory] = useState('movie'); // Track which category we are playing
  const [gameData, setGameData] = useState([]);
  
  // Score State
  const [lastScore, setLastScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [dailyWon, setDailyWon] = useState(false);

  const startNormalGame = async (selectedCategory) => {
    setCategory(selectedCategory); // Remember category
    const { data } = await supabase
      .from('questions')
      .select('*')
      .is('play_date', null)
      .eq('type', selectedCategory); 
      
    if (data && data.length > 0) {
      setGameData(data.sort(() => 0.5 - Math.random()));
      setMode('normal');
      setView('game');
    } else {
      alert(`No questions found for ${selectedCategory} yet!`);
    }
  };

  const startDailyGame = async () => {
    const today = getTodayString();
    if (localStorage.getItem(`daily_played_${today}`)) {
      alert("You already played today! Come back tomorrow.");
      return;
    }
    
    const { data } = await supabase.from('questions').select('*').eq('play_date', today);
    
    if (data && data.length > 0) {
      setGameData(data);
      setCategory(data[0].type); // Set category based on today's movie/show
      setMode('daily');
      setView('game');
    } else {
      alert("No daily challenge set for today! (I'm fixing it!)");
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
          onPlayEndless={() => setView('category_select')}
          onStartDaily={startDailyGame} 
          onViewLeaderboard={() => setView('leaderboard')}
        />
      )}
      {view === 'category_select' && (
        <CategorySelectScreen 
          onSelectCategory={startNormalGame}
          onBack={() => setView('menu')}
        />
      )}
      {view === 'leaderboard' && (
        <LeaderboardScreen 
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
          category={category} // Pass category so we can save it to leaderboard
          dailyWon={dailyWon}
          onRestart={() => setView('menu')} 
          onViewLeaderboard={() => setView('leaderboard')}
        />
      )}
    </div>
  );
}