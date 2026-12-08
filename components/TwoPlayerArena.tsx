import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Trophy,
  Users,
  Gamepad2,
  ClipboardCheck,
  RefreshCw,
  Play,
  Volume2,
  VolumeX,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  AlertCircle,
  Sparkles,
  Grid3X3,
  Brain,
  ArrowLeft
} from 'lucide-react';
import {
  CURRICULUM_QUIZ_BANKS,
  GAME_CATALOG,
  QuizQuestion,
  GameCatalogItem
} from '../data/curriculumQuizzes';

export type ArenaTab = 'quiz' | 'katakli' | 'xotira' | 'games';

interface TwoPlayerArenaProps {
  initialTab?: ArenaTab;
  initialChapterId?: string | null;
  initialGameId?: string | null;
  onBack?: () => void;
}

const playSound = (freq: number, dur = 0.08, type: OscillatorType = 'sine', muted = false, delay = 0) => {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    o.connect(g);
    g.connect(ctx.destination);
    const t = ctx.currentTime + delay;
    g.gain.setValueAtTime(0.14, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch {
    // AudioContext blocked or unsupported
  }
};

const EmbeddedGameFrame = ({
  url,
  force2p = false,
  reloadNonce = 0,
  title
}: {
  url: string;
  force2p?: boolean;
  reloadNonce?: number;
  title: string;
}) => {
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setErr(null);

    fetch(url, { credentials: 'same-origin' })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        let txt = await res.text();
        if (!txt || txt.includes('id="root"')) {
          throw new Error("O'yin fayli topilmadi");
        }
        if (force2p) {
          txt = txt.replace('<head>', '<head><script>window.__GAME_MODE__="2p";</script>');
        }
        if (!cancelled) {
          setHtml(txt);
          setLoading(false);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setErr(e instanceof Error ? e.message : "O'yinni yuklashda xatolik");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url, force2p, reloadNonce]);

  if (loading) {
    return (
      <div className="w-full h-full min-h-[420px] flex flex-col items-center justify-center gap-2 bg-slate-50 text-slate-600 rounded-2xl">
        <Loader2 size={28} className="animate-spin text-emerald-600" />
        <span className="text-sm font-bold">O'yin yuklanmoqda...</span>
      </div>
    );
  }

  if (err || !html) {
    return (
      <div className="w-full h-full min-h-[420px] flex flex-col items-center justify-center gap-3 bg-slate-50 text-slate-700 rounded-2xl p-4 text-center">
        <AlertCircle size={32} className="text-rose-500" />
        <p className="text-sm font-bold">{err || "Yuklab bo'lmadi"}</p>
      </div>
    );
  }

  return (
    <iframe
      key={`${url}-${reloadNonce}-${force2p ? '2p' : '1p'}`}
      srcDoc={html}
      title={title}
      className="w-full h-full border-none rounded-2xl bg-white"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );
};

export const TwoPlayerArena: React.FC<TwoPlayerArenaProps> = ({
  initialTab = 'quiz',
  initialChapterId = null,
  initialGameId = null,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<ArenaTab>(initialTab);
  const [muted, setMuted] = useState(false);

  // Quiz Duel State
  const [gradeFilter, setGradeFilter] = useState<'all' | '3' | '4'>('all');
  const [chapterId, setChapterId] = useState<string>(initialChapterId || 'all');
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [secondsPerQ, setSecondsPerQ] = useState<number>(20);
  const [p1Name, setP1Name] = useState("1-O'quvchi");
  const [p2Name, setP2Name] = useState("2-O'quvchi");

  const [duelPhase, setDuelPhase] = useState<'setup' | 'playing' | 'finished'>('setup');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [p1Score, setP1Score] = useState(0);
  const [p2Score, setP2Score] = useState(0);
  const [p1CorrectCount, setP1CorrectCount] = useState(0);
  const [p2CorrectCount, setP2CorrectCount] = useState(0);
  const [p1Pick, setP1Pick] = useState<number | null>(null);
  const [p2Pick, setP2Pick] = useState<number | null>(null);
  const [firstCorrectPlayer, setFirstCorrectPlayer] = useState<1 | 2 | null>(null);
  const [roundRevealed, setRoundRevealed] = useState(false);

  const p1PickRef = useRef<number | null>(null);
  const p2PickRef = useRef<number | null>(null);
  const firstCorrectRef = useRef<1 | 2 | null>(null);
  const roundRevealedRef = useRef(false);

  // Side-by-side Game Duel State (for all 10+ games)
  const [selectedDuelGame, setSelectedDuelGame] = useState<GameCatalogItem>(
    () => GAME_CATALOG.find((g) => g.id === initialGameId) || GAME_CATALOG[2]
  );
  const [duelGameActive, setDuelGameActive] = useState<boolean>(Boolean(initialGameId));
  const [p1GameWins, setP1GameWins] = useState(0);
  const [p2GameWins, setP2GameWins] = useState(0);
  const [gameReloadNonce, setGameReloadNonce] = useState(0);
  const [nativeReloadNonce, setNativeReloadNonce] = useState(0);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialChapterId) {
      setChapterId(initialChapterId);
      setActiveTab('quiz');
      setDuelPhase('setup');
      const bank = CURRICULUM_QUIZ_BANKS.find((b) => b.id === initialChapterId);
      if (bank) setGradeFilter(String(bank.grade) as '3' | '4');
    }
  }, [initialChapterId]);

  useEffect(() => {
    if (initialGameId) {
      if (initialGameId === 'katakli-naqsh') {
        setActiveTab('katakli');
        return;
      }
      if (initialGameId === 'xotira-matritsasi') {
        setActiveTab('xotira');
        return;
      }
      const found = GAME_CATALOG.find((g) => g.id === initialGameId);
      if (found) {
        setSelectedDuelGame(found);
        setDuelGameActive(true);
        setActiveTab('games');
        setGameReloadNonce((n) => n + 1);
      }
    }
  }, [initialGameId]);

  const buildQuestions = useCallback(() => {
    let pool: QuizQuestion[] = [];
    if (chapterId !== 'all') {
      const bank = CURRICULUM_QUIZ_BANKS.find((b) => b.id === chapterId);
      if (bank) pool = [...bank.questions];
    } else {
      const banks = CURRICULUM_QUIZ_BANKS.filter(
        (b) => gradeFilter === 'all' || String(b.grade) === gradeFilter
      );
      pool = banks.flatMap((b) => b.questions);
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(questionCount, shuffled.length));
  }, [chapterId, gradeFilter, questionCount]);

  const startDuelQuiz = () => {
    const picked = buildQuestions();
    if (!picked.length) return;
    p1PickRef.current = null;
    p2PickRef.current = null;
    firstCorrectRef.current = null;
    roundRevealedRef.current = false;
    setQuestions(picked);
    setQIndex(0);
    setP1Score(0);
    setP2Score(0);
    setP1CorrectCount(0);
    setP2CorrectCount(0);
    setP1Pick(null);
    setP2Pick(null);
    setFirstCorrectPlayer(null);
    setRoundRevealed(false);
    setTimeLeft(secondsPerQ);
    setDuelPhase('playing');
    playSound(523.25, 0.12, 'triangle', muted);
  };

  const revealAndAdvance = useCallback(
    (finalP1: number | null, finalP2: number | null, firstWinner: 1 | 2 | null) => {
      if (roundRevealedRef.current) return;
      roundRevealedRef.current = true;
      setRoundRevealed(true);
      const q = questions[qIndex];
      if (!q) return;

      const p1Ok = finalP1 === q.correct;
      const p2Ok = finalP2 === q.correct;

      if (p1Ok) {
        setP1CorrectCount((c) => c + 1);
        setP1Score((s) => s + 10 + (firstWinner === 1 ? 5 : 0));
      }
      if (p2Ok) {
        setP2CorrectCount((c) => c + 1);
        setP2Score((s) => s + 10 + (firstWinner === 2 ? 5 : 0));
      }

      if (p1Ok || p2Ok) {
        playSound(659.25, 0.12, 'triangle', muted);
        playSound(783.99, 0.18, 'triangle', muted, 0.1);
      } else {
        playSound(220, 0.16, 'sawtooth', muted);
      }

      setTimeout(() => {
        if (qIndex + 1 < questions.length) {
          p1PickRef.current = null;
          p2PickRef.current = null;
          firstCorrectRef.current = null;
          roundRevealedRef.current = false;
          setQIndex((i) => i + 1);
          setP1Pick(null);
          setP2Pick(null);
          setFirstCorrectPlayer(null);
          setRoundRevealed(false);
          setTimeLeft(secondsPerQ);
        } else {
          setDuelPhase('finished');
          playSound(523.25, 0.12, 'triangle', muted);
          playSound(659.25, 0.12, 'triangle', muted, 0.1);
          playSound(783.99, 0.25, 'triangle', muted, 0.2);
        }
      }, 1450);
    },
    [muted, qIndex, questions, secondsPerQ]
  );

  const handlePlayerPick = useCallback(
    (player: 1 | 2, optionIdx: number) => {
      if (duelPhase !== 'playing' || roundRevealedRef.current) return;
      const q = questions[qIndex];
      if (!q || optionIdx < 0 || optionIdx >= q.a.length) return;

      if (player === 1) {
        if (p1PickRef.current !== null) return;
        p1PickRef.current = optionIdx;
        setP1Pick(optionIdx);
        playSound(optionIdx === q.correct ? 620 : 300, 0.07, 'sine', muted);
        if (optionIdx === q.correct && firstCorrectRef.current === null) {
          firstCorrectRef.current = 1;
          setFirstCorrectPlayer(1);
        }
      } else {
        if (p2PickRef.current !== null) return;
        p2PickRef.current = optionIdx;
        setP2Pick(optionIdx);
        playSound(optionIdx === q.correct ? 660 : 300, 0.07, 'sine', muted);
        if (optionIdx === q.correct && firstCorrectRef.current === null) {
          firstCorrectRef.current = 2;
          setFirstCorrectPlayer(2);
        }
      }

      if (p1PickRef.current !== null && p2PickRef.current !== null) {
        revealAndAdvance(p1PickRef.current, p2PickRef.current, firstCorrectRef.current);
      }
    },
    [duelPhase, muted, qIndex, questions, revealAndAdvance]
  );

  // Round countdown timer
  useEffect(() => {
    if (duelPhase !== 'playing' || roundRevealed || secondsPerQ === 0) return;
    if (timeLeft <= 0) {
      revealAndAdvance(p1Pick, p2Pick, firstCorrectPlayer);
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [duelPhase, firstCorrectPlayer, p1Pick, p2Pick, revealAndAdvance, roundRevealed, secondsPerQ, timeLeft]);

  // Keyboard shortcuts for classroom laptops: P1 = 1/2/3/4, P2 = 7/8/9/0
  useEffect(() => {
    if (activeTab !== 'quiz' || duelPhase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === '1') handlePlayerPick(1, 0);
      else if (k === '2') handlePlayerPick(1, 1);
      else if (k === '3') handlePlayerPick(1, 2);
      else if (k === '4') handlePlayerPick(1, 3);
      else if (k === '7') handlePlayerPick(2, 0);
      else if (k === '8') handlePlayerPick(2, 1);
      else if (k === '9') handlePlayerPick(2, 2);
      else if (k === '0') handlePlayerPick(2, 3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTab, duelPhase, handlePlayerPick]);

  const filteredBanks = CURRICULUM_QUIZ_BANKS.filter(
    (b) => gradeFilter === 'all' || String(b.grade) === gradeFilter
  );

  const currentQuestion = questions[qIndex];

  return (
    <div className="max-w-[1400px] mx-auto py-8 px-4 sm:px-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-5 sm:p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
              title="Orqaga"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-600 to-orange-500 text-white flex items-center justify-center shadow-md">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              2 O'quvchi Bellashuvi — Pedagoglar Maydoni
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Doskada yoki ekranda ikki o'quvchi bir vaqtda bellashishi uchun test va o'yinlar
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted((m) => !m)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-bold flex items-center gap-1.5"
          >
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            <span className="hidden sm:inline">{muted ? 'Ovozsiz' : 'Ovoz yoqilgan'}</span>
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 mb-6 w-fit">
        <button
          onClick={() => setActiveTab('quiz')}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'quiz'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ClipboardCheck size={17} className="text-emerald-600" />
          Test Bellashuvi (2 O'quvchi)
        </button>

        <button
          onClick={() => setActiveTab('katakli')}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'katakli'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Grid3X3 size={17} className="text-orange-600" />
          Katakli Naqsh (2 O'quvchi)
        </button>

        <button
          onClick={() => setActiveTab('xotira')}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'xotira'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Brain size={17} className="text-sky-600" />
          Xotira Matritsasi (2 O'quvchi)
        </button>

        <button
          onClick={() => setActiveTab('games')}
          className={`px-4 py-2.5 rounded-xl text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
            activeTab === 'games'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Gamepad2 size={17} className="text-purple-600" />
          Barcha O'yinlarda Bellashuv
        </button>
      </div>

      {/* TAB 1: SPLIT-SCREEN 2-PLAYER QUIZ DUEL */}
      {activeTab === 'quiz' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          {duelPhase === 'setup' && (
            <div className="p-6 sm:p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-2">
                  <label className="block text-xs font-black text-sky-800 uppercase tracking-wider">
                    1-O'quvchi (Chap tomon · Tugmalar 1–4)
                  </label>
                  <input
                    type="text"
                    value={p1Name}
                    onChange={(e) => setP1Name(e.target.value)}
                    placeholder="1-O'quvchi ismi"
                    className="w-full px-4 py-3 rounded-xl border border-sky-200 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 ring-sky-500"
                  />
                </div>
                <div className="p-5 rounded-2xl bg-orange-50/70 border border-orange-200 space-y-2">
                  <label className="block text-xs font-black text-orange-800 uppercase tracking-wider">
                    2-O'quvchi (O'ng tomon · Tugmalar 7–0)
                  </label>
                  <input
                    type="text"
                    value={p2Name}
                    onChange={(e) => setP2Name(e.target.value)}
                    placeholder="2-O'quvchi ismi"
                    className="w-full px-4 py-3 rounded-xl border border-orange-200 bg-white font-bold text-slate-800 focus:outline-none focus:ring-2 ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-extrabold text-slate-700">Sinfni tanlang</label>
                  <div className="flex gap-2">
                    {[
                      { id: 'all' as const, label: '3–4-sinf' },
                      { id: '3' as const, label: '3-sinf' },
                      { id: '4' as const, label: '4-sinf' }
                    ].map((g) => (
                      <button
                        key={g.id}
                        onClick={() => {
                          setGradeFilter(g.id);
                          setChapterId('all');
                        }}
                        className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-bold border transition-all ${
                          gradeFilter === g.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-extrabold text-slate-700">Bob / Mavzu</label>
                  <select
                    value={chapterId}
                    onChange={(e) => setChapterId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800 focus:outline-none focus:ring-2 ring-emerald-500"
                  >
                    <option value="all">Barcha boblardan aralash</option>
                    {filteredBanks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.chapterLabel}: {b.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="block text-sm font-extrabold text-slate-700">Savollar soni</label>
                    <select
                      value={questionCount}
                      onChange={(e) => setQuestionCount(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800"
                    >
                      <option value={5}>5 ta savol</option>
                      <option value={8}>8 ta savol</option>
                      <option value={10}>10 ta savol</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-extrabold text-slate-700">Vaqt</label>
                    <select
                      value={secondsPerQ}
                      onChange={(e) => setSecondsPerQ(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-800"
                    >
                      <option value={15}>15 soniya</option>
                      <option value={20}>20 soniya</option>
                      <option value={0}>Cheksiz</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
                <p className="text-sm text-slate-500 font-medium">
                  To'g'ri javob: <strong>+10 ball</strong> · Birinchi bo'lib to'g'ri javob bergan o'quvchi: <strong>+5 tezkorlik bonusi</strong>
                </p>
                <button
                  onClick={startDuelQuiz}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-base hover:brightness-105 transition-all shadow-lg flex items-center gap-2.5 whitespace-nowrap"
                >
                  <Play size={20} />
                  Bellashuvni Boshlash
                </button>
              </div>
            </div>
          )}

          {duelPhase === 'playing' && currentQuestion && (
            <div className="p-5 sm:p-8 space-y-6">
              {/* Top Duel Scoreboard */}
              <div className="grid grid-cols-3 items-center gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-600 text-white font-black flex items-center justify-center shrink-0">
                    1
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-sky-700 truncate">{p1Name || "1-O'quvchi"}</p>
                    <p className="text-xl font-black text-slate-900 tabular-nums">{p1Score} ball</p>
                  </div>
                </div>

                <div className="text-center space-y-1">
                  <p className="text-xs font-extrabold text-slate-500">
                    Savol {qIndex + 1} / {questions.length}
                  </p>
                  {secondsPerQ > 0 ? (
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl font-black text-sm tabular-nums ${
                        timeLeft <= 5 ? 'bg-rose-100 text-rose-700' : 'bg-white text-slate-800 border border-slate-200'
                      }`}
                    >
                      <Clock size={14} />
                      {timeLeft}s
                    </div>
                  ) : (
                    <span className="text-xs font-bold text-slate-500">Cheksiz vaqt</span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 text-right">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-orange-700 truncate">{p2Name || "2-O'quvchi"}</p>
                    <p className="text-xl font-black text-slate-900 tabular-nums">{p2Score} ball</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-orange-500 text-white font-black flex items-center justify-center shrink-0">
                    2
                  </div>
                </div>
              </div>

              {/* Central Question */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 text-center shadow-md">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-black leading-snug max-w-3xl mx-auto">
                  {currentQuestion.q}
                </h2>
              </div>

              {/* Split-Screen Simultaneous Answer Zones */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Player 1 Zone */}
                <div className="rounded-3xl border-2 border-sky-200 bg-sky-50/40 p-5 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-sky-100">
                    <span className="font-black text-sky-900 text-base">{p1Name || "1-O'quvchi"}</span>
                    <span className="text-xs font-bold text-sky-700">
                      {p1Pick !== null ? (roundRevealed ? (p1Pick === currentQuestion.correct ? '✅ To\'g\'ri!' : '❌ Noto\'g\'ri') : '✓ Tanlandi') : 'Javobni bosing (1–4)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {currentQuestion.a.map((ans, idx) => {
                      const isPicked = p1Pick === idx;
                      const isRight = idx === currentQuestion.correct;
                      let btnStyle = 'bg-white border-sky-200 text-slate-800 hover:border-sky-500 hover:bg-sky-50';
                      if (roundRevealed) {
                        if (isRight) btnStyle = 'bg-emerald-600 border-emerald-600 text-white';
                        else if (isPicked) btnStyle = 'bg-rose-500 border-rose-500 text-white';
                        else btnStyle = 'bg-white/60 border-slate-200 text-slate-400';
                      } else if (isPicked) {
                        btnStyle = 'bg-sky-600 border-sky-600 text-white';
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => handlePlayerPick(1, idx)}
                          disabled={p1Pick !== null || roundRevealed}
                          className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 font-bold text-sm sm:text-base flex items-center gap-3 transition-all ${btnStyle}`}
                        >
                          <span className="w-8 h-8 rounded-lg bg-black/10 flex items-center justify-center font-black shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1">{ans}</span>
                          {roundRevealed && isRight && <CheckCircle2 size={20} />}
                          {roundRevealed && isPicked && !isRight && <XCircle size={20} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Player 2 Zone */}
                <div className="rounded-3xl border-2 border-orange-200 bg-orange-50/40 p-5 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-orange-100">
                    <span className="font-black text-orange-900 text-base">{p2Name || "2-O'quvchi"}</span>
                    <span className="text-xs font-bold text-orange-700">
                      {p2Pick !== null ? (roundRevealed ? (p2Pick === currentQuestion.correct ? '✅ To\'g\'ri!' : '❌ Noto\'g\'ri') : '✓ Tanlandi') : 'Javobni bosing (7–0)'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {currentQuestion.a.map((ans, idx) => {
                      const isPicked = p2Pick === idx;
                      const isRight = idx === currentQuestion.correct;
                      let btnStyle = 'bg-white border-orange-200 text-slate-800 hover:border-orange-500 hover:bg-orange-50';
                      if (roundRevealed) {
                        if (isRight) btnStyle = 'bg-emerald-600 border-emerald-600 text-white';
                        else if (isPicked) btnStyle = 'bg-rose-500 border-rose-500 text-white';
                        else btnStyle = 'bg-white/60 border-slate-200 text-slate-400';
                      } else if (isPicked) {
                        btnStyle = 'bg-orange-500 border-orange-500 text-white';
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => handlePlayerPick(2, idx)}
                          disabled={p2Pick !== null || roundRevealed}
                          className={`w-full text-left px-4 py-3.5 rounded-2xl border-2 font-bold text-sm sm:text-base flex items-center gap-3 transition-all ${btnStyle}`}
                        >
                          <span className="w-8 h-8 rounded-lg bg-black/10 flex items-center justify-center font-black shrink-0">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1">{ans}</span>
                          {roundRevealed && isRight && <CheckCircle2 size={20} />}
                          {roundRevealed && isPicked && !isRight && <XCircle size={20} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setDuelPhase('setup')}
                  className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Sozlamalarga qaytish
                </button>
              </div>
            </div>
          )}

          {duelPhase === 'finished' && (
            <div className="p-8 sm:p-12 text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
                <Trophy size={40} />
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900">
                  {p1Score > p2Score
                    ? `🏆 ${p1Name || "1-O'quvchi"} G'olib!`
                    : p2Score > p1Score
                      ? `🏆 ${p2Name || "2-O'quvchi"} G'olib!`
                      : '🤝 Do‘stlik G‘alaba Qozondi (Durrang)!'}
                </h2>
                <p className="text-slate-500 font-medium mt-1">
                  Jami {questions.length} ta savol bo'yicha yakuniy natijalar
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                <div className={`p-6 rounded-2xl border-2 ${p1Score >= p2Score ? 'bg-sky-50 border-sky-400' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-black text-sky-900 text-lg">{p1Name || "1-O'quvchi"}</p>
                  <p className="text-3xl font-black text-sky-700 mt-1 tabular-nums">{p1Score} ball</p>
                  <p className="text-xs font-bold text-slate-500 mt-1">To'g'ri javoblar: {p1CorrectCount}/{questions.length}</p>
                </div>
                <div className={`p-6 rounded-2xl border-2 ${p2Score >= p1Score ? 'bg-orange-50 border-orange-400' : 'bg-slate-50 border-slate-200'}`}>
                  <p className="font-black text-orange-900 text-lg">{p2Name || "2-O'quvchi"}</p>
                  <p className="text-3xl font-black text-orange-600 mt-1 tabular-nums">{p2Score} ball</p>
                  <p className="text-xs font-bold text-slate-500 mt-1">To'g'ri javoblar: {p2CorrectCount}/{questions.length}</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={startDuelQuiz}
                  className="px-6 py-3.5 rounded-2xl bg-emerald-600 text-white font-black hover:bg-emerald-700 flex items-center gap-2"
                >
                  <RefreshCw size={18} />
                  Yana bellashish
                </button>
                <button
                  onClick={() => setDuelPhase('setup')}
                  className="px-6 py-3.5 rounded-2xl bg-slate-100 text-slate-800 font-bold hover:bg-slate-200"
                >
                  Boshqa mavzu tanlash
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: KATAKLI NAQSH (NATIVE 2P) */}
      {activeTab === 'katakli' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="px-5 py-3 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Grid3X3 size={18} className="text-amber-400" />
              <span>Katakli Naqsh — 2 O'quvchi Bellashuvi</span>
            </div>
            <button
              onClick={() => setNativeReloadNonce((n) => n + 1)}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> Qayta boshlash
            </button>
          </div>
          <div className="h-[76vh] min-h-[600px]">
            <EmbeddedGameFrame
              url="/games/katakli-naqsh.html"
              force2p={true}
              reloadNonce={nativeReloadNonce}
              title="Katakli Naqsh 2 O'quvchi"
            />
          </div>
        </div>
      )}

      {/* TAB 3: XOTIRA MATRITSASI (NATIVE 2P) */}
      {activeTab === 'xotira' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="px-5 py-3 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm">
              <Brain size={18} className="text-cyan-400" />
              <span>Xotira Matritsasi — 2 O'quvchi Bellashuvi</span>
            </div>
            <button
              onClick={() => setNativeReloadNonce((n) => n + 1)}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> Qayta boshlash
            </button>
          </div>
          <div className="h-[76vh] min-h-[600px]">
            <EmbeddedGameFrame
              url="/games/xotira-matritsasi.html"
              force2p={true}
              reloadNonce={nativeReloadNonce}
              title="Xotira Matritsasi 2 O'quvchi"
            />
          </div>
        </div>
      )}

      {/* TAB 4: SIDE-BY-SIDE 2-PLAYER DUEL FOR ALL 12 GAMES */}
      {activeTab === 'games' && (
        <div className="space-y-6">
          {!duelGameActive ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  Istalgan o'yinni 2 o'quvchi uchun yonma-yon oching
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Tanlangan o'yin ekranni ikkiga bo'lib ochiladi: chap tomonda 1-o'quvchi, o'ng tomonda 2-o'quvchi mustaqil ravishda osondan qiyinroqqa o'tib boradi — kim birinchi tugatsa g'olib bo'ladi!
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {GAME_CATALOG.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      if (g.id === 'katakli-naqsh') {
                        setActiveTab('katakli');
                        return;
                      }
                      if (g.id === 'xotira-matritsasi') {
                        setActiveTab('xotira');
                        return;
                      }
                      setSelectedDuelGame(g);
                      setDuelGameActive(true);
                      setGameReloadNonce((n) => n + 1);
                    }}
                    className="text-left p-5 rounded-2xl border-2 border-slate-200 hover:border-emerald-500 hover:shadow-md bg-slate-50/60 hover:bg-white transition-all group"
                  >
                    <p className="text-xs font-extrabold text-emerald-700 mb-1">{g.grade}</p>
                    <h3 className="text-base font-black text-slate-900 group-hover:text-emerald-700 mb-1">
                      {g.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{g.subtitle}</p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-sky-700">
                      <Sparkles size={14} />
                      2 O'quvchi Bellashuvida Ochish →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
              {/* Classroom Score & Control Bar */}
              <div className="bg-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setDuelGameActive(false)}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <ArrowLeft size={14} /> O'yinlar ro'yxati
                  </button>
                  <span className="font-black text-sm sm:text-base">{selectedDuelGame.title}</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 bg-sky-900/60 border border-sky-400/40 px-3 py-1.5 rounded-xl">
                    <span className="text-xs font-bold text-sky-200">1-O'quvchi: {p1GameWins}</span>
                    <button
                      onClick={() => {
                        setP1GameWins((w) => w + 1);
                        playSound(740, 0.12, 'triangle', muted);
                      }}
                      className="px-2 py-0.5 bg-sky-500 hover:bg-sky-400 text-white rounded-lg text-xs font-black"
                    >
                      +1 G'alaba
                    </button>
                  </div>

                  <div className="flex items-center gap-2 bg-orange-900/60 border border-orange-400/40 px-3 py-1.5 rounded-xl">
                    <span className="text-xs font-bold text-orange-200">2-O'quvchi: {p2GameWins}</span>
                    <button
                      onClick={() => {
                        setP2GameWins((w) => w + 1);
                        playSound(740, 0.12, 'triangle', muted);
                      }}
                      className="px-2 py-0.5 bg-orange-500 hover:bg-orange-400 text-white rounded-lg text-xs font-black"
                    >
                      +1 G'alaba
                    </button>
                  </div>

                  <button
                    onClick={() => setGameReloadNonce((n) => n + 1)}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <RefreshCw size={14} /> Ikkalasini yangilash
                  </button>
                </div>
              </div>

              {/* Dual Side-by-Side Iframes */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 p-3 bg-slate-100">
                <div className="flex flex-col rounded-2xl border-4 border-sky-400 bg-white overflow-hidden h-[72vh] min-h-[520px]">
                  <div className="bg-sky-600 text-white px-4 py-2 text-xs font-black flex items-center justify-between">
                    <span>🔵 1-O'QUVCHI MAYDONI</span>
                    <span>G'alabalar: {p1GameWins}</span>
                  </div>
                  <div className="flex-1">
                    <EmbeddedGameFrame
                      url={selectedDuelGame.url}
                      reloadNonce={gameReloadNonce}
                      title={`${selectedDuelGame.title} — 1-O'quvchi`}
                    />
                  </div>
                </div>

                <div className="flex flex-col rounded-2xl border-4 border-orange-400 bg-white overflow-hidden h-[72vh] min-h-[520px]">
                  <div className="bg-orange-500 text-white px-4 py-2 text-xs font-black flex items-center justify-between">
                    <span>🟠 2-O'QUVCHI MAYDONI</span>
                    <span>G'alabalar: {p2GameWins}</span>
                  </div>
                  <div className="flex-1">
                    <EmbeddedGameFrame
                      url={selectedDuelGame.url}
                      reloadNonce={gameReloadNonce}
                      title={`${selectedDuelGame.title} — 2-O'quvchi`}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
