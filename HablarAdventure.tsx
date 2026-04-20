import React, { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { 
  Compass, 
  Map as MapIcon, 
  Trophy, 
  Anchor, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  RotateCcw,
  Sparkles,
  Search,
  Package
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SeaScene } from './SeaScene';

// --- Types & Data ---

interface Scenario {
  id: number;
  sentence: string;
  options: string[];
  correct: string;
  translation: string;
}

const HABLAR_SCENARIOS: Scenario[] = [
  { id: 1, sentence: "(Yo) ___ con mi madre todas las mañanas.", options: ["hablo", "habla", "hablas"], correct: "hablo", translation: "Ես ամեն առավոտ խոսում եմ մորս հետ:" },
  { id: 2, sentence: "¿___ tú español o inglés?", options: ["Hablas", "Hablan", "Hablo"], correct: "Hablas", translation: "Դու իսպաներե՞ն ես խոսում, թե՞ անգլերեն:" },
  { id: 3, sentence: "Mi hermano ___ muy rápido.", options: ["habla", "hablas", "hablamos"], correct: "habla", translation: "Եղբայրս շատ արագ է խոսում:" },
  { id: 4, sentence: "Nosotros no ___ de temas tristes.", options: ["hablamos", "hablos", "hablan"], correct: "hablamos", translation: "Մենք տխուր թեմաներից չենք խոսում:" },
  { id: 5, sentence: "¿(Vosotros) ___ por teléfono ahora?", options: ["Habláis", "Hablan", "Hablas"], correct: "Habláis", translation: "Դուք հիմա հեռախոսո՞վ եք խոսում:" },
  { id: 6, sentence: "Ellos ___ sobre el nuevo proyecto.", options: ["hablan", "habla", "hablo"], correct: "hablan", translation: "Նրանք խոսում են նոր նախագծի մասին:" },
  { id: 7, sentence: "Usted ___ muy claramente, gracias.", options: ["habla", "hablas", "hablo"], correct: "habla", translation: "Դուք շատ հստակ եք խոսում, շնորհակալություն:" },
  { id: 8, sentence: "Ana y Sofía ___ mucho en clase.", options: ["hablan", "hablo", "hablamos"], correct: "hablan", translation: "Անան և Սոֆիան շատ են խոսում դասի ժամանակ:" },
  { id: 9, sentence: "Mi padre y yo ___ de deportes.", options: ["hablamos", "hablo", "hablan"], correct: "hablamos", translation: "Հայրս և ես սպորտից ենք խոսում:" },
  { id: 10, sentence: "¿___ ustedes con el director?", options: ["Hablan", "Habla", "Hablas"], correct: "Hablan", translation: "Դուք խոսո՞ւմ եք տնօրենի հետ:" },
  { id: 11, sentence: "Yo nunca ___ mal de los demás.", options: ["hablo", "habla", "hablas"], correct: "hablo", translation: "Ես երբեք վատ չեմ խոսում (չեմ բամբասում) ուրիշներից:" },
  { id: 12, sentence: "¿___ ella italiano perfectamente?", options: ["Habla", "Hablo", "Hablas"], correct: "Habla", translation: "Նա կատարյալ իտալերե՞ն է խոսում:" },
  { id: 13, sentence: "Pablo y yo ___ por Skype a veces.", options: ["hablamos", "habla", "hablan"], correct: "hablamos", translation: "Պաբլոն և ես երբեմն խոսում ենք Skype-ով:" },
  { id: 14, sentence: "¿Por qué (tú) ___ tan bajito?", options: ["hablas", "hablo", "habla"], correct: "hablas", translation: "Ինչո՞ւ ես այդքան կամաց խոսում:" },
  { id: 15, sentence: "Los turistas ___ en voz alta.", options: ["hablan", "habla", "hablo"], correct: "hablan", translation: "Զբոսաշրջիկները բարձրաձայն են խոսում:" },
  { id: 16, sentence: "(Yo) ___ un poco de alemán.", options: ["hablo", "hablas", "habláis"], correct: "hablo", translation: "Ես մի փոքր գերմաներեն եմ խոսում:" },
  { id: 17, sentence: "Mi vecina ___ sola a veces.", options: ["habla", "hablo", "hablas"], correct: "habla", translation: "Հարևանուհիս երբեմն ինքն իր հետ է խոսում:" },
  { id: 18, sentence: "Nosotros ___ de nuestros planes de futuro.", options: ["hablamos", "hablan", "habla"], correct: "hablamos", translation: "Մենք մեր ապագա ծրագրերից ենք խոսում:" },
  { id: 19, sentence: "¿___ vosotros con vuestros abuelos?", options: ["Habláis", "Habla", "Hablan"], correct: "Habláis", translation: "Դուք ձեր տատիկ-պապիկների հետ խոսո՞ւմ եք:" },
  { id: 20, sentence: "El loro ___ un poco por la tarde.", options: ["habla", "hablo", "hablas"], correct: "habla", translation: "Թութակը մի փոքր խոսում է կեսօրին:" },
];

const REWARD_WORDS = [
  { sp: "Hola", ar: "Ողջույն" },
  { sp: "Gracias", ar: "Շնորհակալություն" },
  { sp: "Por favor", ar: "Խնդրում եմ" },
  { sp: "Adiós", ar: "Հաջողություն" },
  { sp: "Amigo", ar: "Ընկեր" },
  { sp: "Familia", ar: "Ընտանիք" },
  { sp: "Libro", ar: "Գիրք" },
  { sp: "Mar", ar: "Ծով" },
  { sp: "Sol", ar: "Արև" },
  { sp: "Luna", ar: "Լուսին" },
  { sp: "Agua", ar: "Ջուր" },
  { sp: "Comida", ar: "Ուտելիք" },
  { sp: "Tiempo", ar: "Ժամանակ" },
  { sp: "Casa", ar: "Տուն" },
  { sp: "Escuela", ar: "Դպրոց" },
  { sp: "Ciudad", ar: "Քաղաք" },
  { sp: "Viaje", ar: "Ճանապարհորդություն" },
  { sp: "Sueño", ar: "Երազ" },
  { sp: "Amor", ar: "Սեր" },
  { sp: "Vida", ar: "Կյանք" },
];

// --- Components ---

const Chest = ({ id, onOpen, isOpen, word }: { id: number, onOpen: (id: number) => void, isOpen: boolean, word?: string }) => {
  return (
    <motion.div
      whileHover={!isOpen ? { scale: 1.1, rotate: [0, -5, 5, 0] } : {}}
      whileTap={!isOpen ? { scale: 0.95 } : {}}
      onClick={() => !isOpen && onOpen(id)}
      className="relative cursor-pointer group"
    >
      <div className={`
        w-24 h-24 md:w-32 md:h-32 transition-colors duration-500 rounded-2xl flex items-center justify-center
        ${isOpen ? 'bg-amber-400 border-4 border-amber-600 shadow-[0_0_30px_rgba(251,191,36,0.5)]' : 'bg-stone-800 border-4 border-stone-600 shadow-xl'}
      `}>
        {isOpen ? (
          <Package className="w-12 h-12 md:w-16 md:h-16 text-amber-900 animate-bounce" />
        ) : (
          <Anchor className="w-10 h-10 md:w-14 md:h-14 text-stone-400 group-hover:text-amber-500 transition-colors" />
        )}
      </div>
      
      <AnimatePresence>
        {isOpen && word && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: -40 }}
            className="absolute top-0 left-1/2 -translate-x-1/2 bg-white text-stone-900 px-4 py-2 rounded-lg font-bold text-center w-max z-50 shadow-2xl"
          >
            <p className="text-sm md:text-base">{word}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default function HablarAdventure() {
  const [view, setView] = useState<'intro' | 'map' | 'game' | 'reward' | 'finish'>('intro');
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [openedChestId, setOpenedChestId] = useState<number | null>(null);
  const [rewardWord, setRewardWord] = useState<{sp: string, ar: string} | null>(null);
  const [collectedWords, setCollectedWords] = useState<{sp: string, ar: string}[]>([]);

  const handleStart = () => setView('map');

  const handleNodeClick = (index: number) => {
    if (index === currentStep) {
      setView('game');
      setSelectedOption(null);
      setIsCorrect(null);
    }
  };

  const handleAnswer = (option: string) => {
    setSelectedOption(option);
    const correct = option === HABLAR_SCENARIOS[currentStep].correct;
    setIsCorrect(correct);
    
    if (correct) {
      setScore(s => s + 1);
      confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
      setTimeout(() => {
        setView('reward');
        setOpenedChestId(null);
        setRewardWord(REWARD_WORDS[Math.floor(Math.random() * REWARD_WORDS.length)]);
      }, 1500);
    } else {
      setTimeout(() => {
        if (currentStep + 1 >= HABLAR_SCENARIOS.length) {
          setView('finish');
        } else {
          setCurrentStep(s => s + 1);
          setView('map');
        }
      }, 2000);
    }
  };

  const handleOpenChest = (id: number) => {
    setOpenedChestId(id);
    if (rewardWord) {
      setCollectedWords(prev => [...prev, rewardWord]);
    }
    setTimeout(() => {
      if (currentStep + 1 >= HABLAR_SCENARIOS.length) {
        setView('finish');
      } else {
        setCurrentStep(s => s + 1);
        setView('map');
      }
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-stone-900 text-stone-100 font-sans overflow-hidden relative">
      
      {/* 3D Background */}
      <div className="absolute inset-0 pointer-events-none">
        <Canvas shadows camera={{ position: [0, 5, 20], fov: 45 }}>
          <Suspense fallback={null}>
            <SeaScene />
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
            <fog attach="fog" args={['#006994', 15, 45]} />
          </Suspense>
        </Canvas>
      </div>

      {/* Main UI Overlay */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="p-6 flex justify-between items-center bg-gradient-to-b from-stone-900/80 to-transparent backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
              <Compass className="text-amber-500 w-8 h-8" />
            </motion.div>
            <h1 className="text-xl md:text-2xl font-black tracking-tighter uppercase italic">
              Hablar <span className="text-amber-500">Adventure</span>
            </h1>
          </div>
          <div className="flex gap-4">
            <div className="bg-stone-800/80 px-4 py-2 rounded-xl border border-stone-700 flex items-center gap-2">
              <Trophy className="text-amber-400 w-4 h-4" />
              <span className="font-bold">{score}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 flex flex-col p-4 md:p-8">
          <AnimatePresence mode="wait">
            
            {view === 'intro' && (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-2xl mx-auto my-auto text-center space-y-8"
              >
                <div className="bg-stone-800/60 backdrop-blur-xl border border-stone-700 p-10 rounded-[3rem] shadow-2xl">
                  <div className="flex justify-center mb-6">
                    <motion.div 
                      animate={{ y: [0, -10, 0] }} 
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <MapIcon className="w-20 h-20 text-amber-500" />
                    </motion.div>
                  </div>
                  <h2 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-none mb-4">
                    ԳՏԻ՛Ր <br/><span className="text-amber-500">ԳԱՆՁԸ</span>
                  </h2>
                  <p className="text-lg md:text-xl font-medium text-stone-400 mb-8 leading-relaxed italic">
                    Բացահայտիր «Hablar» բայի բոլոր գաղտնիքները ծովային արկածախնդրության միջոցով: Ճիշտ պատասխանիր և ստացիր նոր բառեր:
                  </p>
                  <button
                    onClick={handleStart}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-stone-900 py-6 rounded-2xl font-black text-2xl uppercase italic transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_10px_40px_rgba(245,158,11,0.3)] flex items-center justify-center gap-3"
                  >
                    ՍԿՍԵԼ ԱՐԿԱԾԸ <ChevronRight />
                  </button>
                </div>
              </motion.div>
            )}

            {view === 'map' && (
              <motion.div
                key="map"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col"
              >
                <div className="relative flex-1 flex flex-col items-center justify-center space-y-12 py-10">
                  <div className="absolute inset-0 flex items-center justify-center opacity-30">
                    <div className="w-[80%] h-[80%] border-4 border-dashed border-stone-500 rounded-full animate-[spin_60s_linear_infinite]" />
                  </div>

                  <div className="grid grid-cols-4 md:grid-cols-5 gap-6 md:gap-12 relative z-10 w-full max-w-4xl mx-auto">
                    {HABLAR_SCENARIOS.map((scenario, index) => {
                      const isCompleted = index < currentStep;
                      const isCurrent = index === currentStep;
                      const isLocked = index > currentStep;

                      return (
                        <motion.button
                          key={scenario.id}
                          whileHover={isCurrent ? { scale: 1.2 } : {}}
                          whileTap={isCurrent ? { scale: 0.9 } : {}}
                          onClick={() => handleNodeClick(index)}
                          className="relative flex flex-col items-center gap-2"
                        >
                          <div className={`
                            w-12 h-12 md:w-20 md:h-20 rounded-full flex items-center justify-center border-4 transition-all duration-500
                            ${isCompleted ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.4)]' : ''}
                            ${isCurrent ? 'bg-amber-500 border-white animate-pulse shadow-[0_0_30px_rgba(245,158,11,0.8)]' : ''}
                            ${isLocked ? 'bg-stone-800 border-stone-700 opacity-50 grayscale' : ''}
                          `}>
                            {isCompleted ? <CheckCircle2 className="w-6 h-6 md:w-10 md:h-10 text-white" /> : 
                             isCurrent ? <Search className="w-6 h-6 md:w-10 md:h-10 text-stone-900" /> : 
                             <Anchor className="w-5 h-5 md:w-8 md:h-8 text-stone-600" />}
                          </div>
                          <span className={`text-[10px] md:text-sm font-black italic uppercase ${isCurrent ? 'text-amber-500' : 'text-stone-500'}`}>
                            {index + 1}
                          </span>
                          
                          {/* Path Line */}
                          {index < HABLAR_SCENARIOS.length - 1 && (
                             <div className={`absolute left-full top-[30%] md:top-[40%] w-[150%] h-1 border-t-2 border-dashed border-stone-700 -z-10 hidden md:block`} />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 bg-stone-800/40 backdrop-blur rounded-3xl border border-stone-700 mt-auto">
                  <div className="flex justify-between items-center max-w-lg mx-auto">
                    <p className="text-sm font-black italic text-stone-500 uppercase tracking-widest">Առաջընթաց</p>
                    <p className="text-xl font-black italic text-amber-500 uppercase">{currentStep} / {HABLAR_SCENARIOS.length}</p>
                  </div>
                  <div className="w-full bg-stone-700 h-2 rounded-full overflow-hidden mt-4">
                    <motion.div 
                      className="bg-amber-500 h-full shadow-[0_0_15px_rgba(245,158,11,0.5)]"
                      initial={{ width: 0 }}
                      animate={{ width: `${(currentStep / HABLAR_SCENARIOS.length) * 100}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'game' && (
              <motion.div
                key="game"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="max-w-2xl mx-auto my-auto w-full space-y-8"
              >
                <div className="bg-stone-800/80 backdrop-blur-2xl border border-stone-700 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
                  <div className="text-xs font-black text-amber-500 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" /> Մակարդակ {currentStep + 1}
                  </div>
                  
                  <h2 className="text-3xl md:text-5xl font-black italic leading-tight text-white mb-4">
                    {HABLAR_SCENARIOS[currentStep].sentence.split('___')[0]}
                    <span className="text-amber-500 underline decoration-dotted decoration-4 underline-offset-8"> ___ </span>
                    {HABLAR_SCENARIOS[currentStep].sentence.split('___')[1]}
                  </h2>
                  <p className="text-lg md:text-2xl font-bold opacity-60 italic text-stone-400">
                    {HABLAR_SCENARIOS[currentStep].translation}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {HABLAR_SCENARIOS[currentStep].options.map((opt) => (
                    <motion.button
                      key={opt}
                      whileHover={selectedOption === null ? { scale: 1.02 } : {}}
                      whileTap={selectedOption === null ? { scale: 0.98 } : {}}
                      onClick={() => handleAnswer(opt)}
                      disabled={selectedOption !== null}
                      className={`
                        p-6 rounded-2xl font-black text-xl italic uppercase transition-all shadow-xl
                        ${selectedOption === opt 
                          ? (isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white')
                          : 'bg-white text-stone-900 hover:bg-amber-400'
                        }
                        ${selectedOption !== null && opt === HABLAR_SCENARIOS[currentStep].correct ? 'ring-4 ring-emerald-400' : ''}
                      `}
                    >
                      {opt}
                    </motion.button>
                  ))}
                </div>

                {isCorrect === false && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 justify-center text-rose-500 font-black italic uppercase"
                  >
                    <XCircle /> Սխալ է! Պետք էր ընտրել՝ {HABLAR_SCENARIOS[currentStep].correct}
                  </motion.div>
                )}
              </motion.div>
            )}

            {view === 'reward' && (
              <motion.div
                key="reward"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-3xl mx-auto my-auto text-center space-y-12"
              >
                <div className="space-y-4">
                  <h2 className="text-4xl md:text-6xl font-black italic uppercase tracking-tighter">ՃԻՇՏ Է:</h2>
                  <p className="text-xl md:text-2xl text-amber-500 font-bold italic animate-pulse">ԸՆՏՐԻ՛Ր ԳԱՆՁԸ</p>
                </div>

                <div className="flex justify-center gap-6 md:gap-12">
                  {[1, 2, 3].map((id) => (
                    <Chest 
                      key={id} 
                      id={id} 
                      onOpen={handleOpenChest} 
                      isOpen={openedChestId === id}
                      word={openedChestId === id ? `${rewardWord?.sp} - ${rewardWord?.ar}` : undefined}
                    />
                  ))}
                </div>
              </motion.div>
            )}

            {view === 'finish' && (
              <motion.div
                key="finish"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-4xl mx-auto my-auto text-center space-y-12 py-10"
              >
                <div className="relative inline-block">
                  <div className="absolute inset-0 bg-amber-500/20 blur-[100px] animate-pulse" />
                  <Trophy size={160} className="text-amber-500 relative z-10" />
                </div>

                <div className="space-y-4">
                  <h2 className="text-6xl md:text-8xl font-black italic uppercase tracking-tighter">ԱՐԿԱԾԸ <span className="text-amber-500">ԱՎԱՐՏՎԱԾ Է</span></h2>
                  <p className="text-3xl font-black opacity-60 italic">Դուք բացահայտեցիք բոլոր գաղտնիքները!</p>
                  <p className="text-5xl font-black text-amber-500 italic">Միավոր՝ {score} / {HABLAR_SCENARIOS.length}</p>
                </div>

                <div className="bg-stone-800/60 backdrop-blur-xl p-8 rounded-[3rem] border border-stone-700 max-w-2xl mx-auto">
                  <h3 className="text-xl font-black italic uppercase mb-6 text-stone-500 tracking-widest flex items-center justify-center gap-3">
                    <Sparkles className="w-5 h-5" /> Հավաքված Բառեր
                  </h3>
                  <div className="flex flex-wrap justify-center gap-3">
                    {Array.from(new Set(collectedWords.map(w => w.sp))).map(spWord => {
                      const word = collectedWords.find(w => w.sp === spWord);
                      return (
                        <div key={spWord} className="bg-amber-500 text-stone-900 px-4 py-2 rounded-xl font-bold text-sm">
                          {word?.sp} - {word?.ar}
                        </div>
                      );
                    })}
                    {collectedWords.length === 0 && <p className="opacity-40 italic">Դեռ բառեր չեք հավաքել</p>}
                  </div>
                </div>

                <button
                  onClick={() => { setView('intro'); setCurrentStep(0); setScore(0); setCollectedWords([]); }}
                  className="bg-white text-stone-900 px-16 py-6 rounded-full font-black uppercase text-xl italic shadow-2xl hover:bg-amber-500 transition-colors"
                >
                  <RotateCcw className="inline-block mr-2" /> ՆՈՐԻՑ
                </button>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

        <footer className="p-6 text-center opacity-30 text-[10px] font-black uppercase tracking-[0.5em] italic">
           NAVIGATING THE WORLD OF HABLAR • V2.0 ADVENTURE
        </footer>

      </div>
    </div>
  );
}
