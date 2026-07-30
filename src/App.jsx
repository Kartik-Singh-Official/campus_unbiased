import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { 
  Sliders, Sparkles, MapPin, IndianRupee, 
  TrendingUp, Compass, X, Search, Maximize2,
  ChevronRight, ShieldAlert, Layers, Activity,
  Trophy, Star, Flame, Zap, Info, MessageSquare, AlertTriangle, ThumbsUp, CreditCard,
  ExternalLink, BookOpen, Plus, Scale, Trash2, CheckCircle2, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { collegesData } from './data/colleges';
import { BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Bar, Cell, ResponsiveContainer, LineChart, Line } from 'recharts';

// STANDARDIZED MATHEMATICAL SCORING SYSTEM:
// Placement Score (P) based strictly on verified BTech average (LPA):
// >= 20.0 = 10.0 | 16.0-19.9 = 9.5 | 14.0-15.9 = 9.0 | 12.0-13.9 = 8.5 | 10.0-11.9 = 8.0 
// 9.0-9.9 = 7.5  | 8.0-8.9 = 7.0   | 7.0-7.9 = 6.5   | 6.0-6.9 = 6.0   | 5.0-5.9 = 5.5
// Freedom Score (F):
// 10=Zero limits | 9-9.5=Highly liberal | 8-8.5=Standard uni | 7-7.5=Moderate curfews | 6-6.5=Strict attendance but decent vibe | 4-5=Very strict 85% | 2-3=School-like discipline


// --- Animation Variants ---
const fadeInSlideUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 200, damping: 20 } }
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 300, damping: 25 } },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } }
};

// --- Memoized College Card Component ---
const CollegeCard = React.memo(function CollegeCard({
  col,
  isSelectedForCompare,
  compareListLength,
  predictorJee,
  predictorBoard,
  onSelectCollege,
  onToggleCompare,
  getRoiColor,
  getTierBadgeColor,
  cardVariants
}) {
  return (
    <motion.div 
      variants={cardVariants}
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      key={col.id} 
      onClick={() => onSelectCollege(col)}
      className={`group relative border rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between overflow-visible ${isSelectedForCompare ? 'bg-indigo-900/40 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.2)]' : 'bg-slate-950/60 border-slate-800/80 hover:border-cyan-500/50 hover:shadow-[0_8px_30px_rgb(8,145,178,0.15)]'}`}
    >
      <div>
        <div className="flex justify-between items-start mb-1">
          <h3 className={`font-bold text-sm transition-colors line-clamp-1 pr-2 ${isSelectedForCompare ? 'text-indigo-300' : 'text-slate-200 group-hover:text-cyan-400'}`}>{col.name}</h3>
          <span className="text-xs font-black bg-gradient-to-br from-slate-700 to-slate-800 text-white px-2 py-0.5 rounded shadow-inner border border-slate-600/50">
            {col.overallScore}
          </span>
        </div>
        <div className="flex items-center gap-2 mb-4">
          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${getTierBadgeColor(col.officialTier)} flex items-center gap-1`}>
             <Award className="w-2.5 h-2.5" /> Official: {col.officialTier}
          </span>
          <p className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-slate-700"/> {col.location.split(',')[0]}
          </p>
        </div>

        <div className="space-y-3 mb-5 bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Placements</span>
              <span className="text-amber-400 font-black">{col.placementScore}/10</span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden shadow-inner border border-slate-800">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${col.placementScore * 10}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full" 
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span>Freedom Score</span>
              <span className="text-rose-400 font-black">{col.freedomScore}/10</span>
            </div>
            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden shadow-inner border border-slate-800">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${col.freedomScore * 10}%` }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                className="h-full bg-gradient-to-r from-rose-600 to-rose-400 rounded-full" 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Predictor Badge */}
      {(predictorJee || predictorBoard) && col.predictor && (
        <div className="mt-3">
          {(() => {
            const hasJeeInput = predictorJee !== "" && !isNaN(parseInt(predictorJee));
            const hasBoardInput = predictorBoard !== "" && !isNaN(parseInt(predictorBoard));
            const jR = hasJeeInput ? parseInt(predictorJee) : 9999999;
            const bR = hasBoardInput ? parseInt(predictorBoard) : 0;
            let status = "N/A";
            let color = "bg-slate-800 text-slate-400 border-slate-700";
            
            const isSpecialExam = ["BITSAT", "MET", "VITEEE", "SRMJEEE", "COMEDK"].some(ex => 
              col.predictor.exam && col.predictor.exam.toUpperCase().includes(ex)
            );
            
            if (isSpecialExam) {
              status = "Requires " + col.predictor.exam;
              color = "bg-indigo-950/80 text-indigo-300 border-indigo-500/40";
            } else {
              const reqRank = col.predictor.jeeRank;
              const reqBoard = col.predictor.board;
              
              if (reqRank !== -1) {
                if (hasJeeInput) {
                  const boardOk = reqBoard === -1 || bR >= reqBoard;
                  if (jR <= reqRank && boardOk) {
                    status = "Safe / Likely";
                    color = "bg-emerald-950/80 text-emerald-400 border-emerald-500/40";
                  } else if (jR <= reqRank * 1.35 && (reqBoard === -1 || bR >= reqBoard - 5)) {
                    status = "Reach / Spot Round";
                    color = "bg-amber-950/80 text-amber-400 border-amber-500/40";
                  } else {
                    status = "Out of Reach";
                    color = "bg-rose-950/80 text-rose-400 border-rose-500/40";
                  }
                } else if (hasBoardInput) {
                  if (reqBoard !== -1 && bR < reqBoard) {
                    status = "Board % Low (<" + reqBoard + "%)";
                    color = "bg-rose-950/80 text-rose-400 border-rose-500/40";
                  } else {
                    status = "Needs JEE Rank (<= " + reqRank.toLocaleString() + ")";
                    color = "bg-indigo-950/80 text-indigo-300 border-indigo-500/40";
                  }
                }
              } else if (reqBoard !== -1) {
                if (hasBoardInput) {
                  if (bR >= reqBoard) {
                    status = "Safe / Likely";
                    color = "bg-emerald-950/80 text-emerald-400 border-emerald-500/40";
                  } else if (bR >= reqBoard - 5) {
                    status = "Reach / Spot Round";
                    color = "bg-amber-950/80 text-amber-400 border-amber-500/40";
                  } else {
                    status = "Out of Reach";
                    color = "bg-rose-950/80 text-rose-400 border-rose-500/40";
                  }
                } else {
                  status = "Needs Board % (>= " + reqBoard + "%)";
                  color = "bg-indigo-950/80 text-indigo-300 border-indigo-500/40";
                }
              }
            }
            return (
              <div className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg border ${color} inline-flex items-center gap-1 shadow-sm`}>
                <span>🎯 Predictor:</span> <span>{status}</span>
              </div>
            )
          })()}
        </div>
      )}
      
      {/* Tech Skew Warning */}
      {col.techSkew === "High" && (
        <div className="mt-2 text-[9px] font-bold text-amber-400 flex items-center gap-1">
           <AlertTriangle className="w-3 h-3"/> {col.avgPackage} heavily carried by IT/CS.
        </div>
      )}

      <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <IndianRupee className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-bold text-slate-200">{col.avgPackage}</span>
        </div>
        
        <div className="relative group/tooltip">
          <div className={`text-[10px] font-black px-2.5 py-1 rounded-full border shadow-sm flex items-center gap-1 cursor-help ${getRoiColor(col.roi)}`}>
            {col.roi}x ROI
            <Info className="w-3 h-3 opacity-60" />
          </div>
          <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-slate-800 border border-slate-700 text-[10px] text-slate-300 rounded-lg shadow-xl opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-30">
            <strong className="text-white block mb-1">ROI Multiplier:</strong>
            Median Package ÷ Base Tuition. 
            <br/>Higher is better!
          </div>
        </div>
      </div>

      <div className="absolute top-3 right-3 opacity-100 xl:opacity-0 xl:group-hover:opacity-100 transition-opacity flex gap-2">
        <button 
          onClick={(e) => onToggleCompare(e, col)}
          className={`p-1.5 rounded-lg border shadow-lg transition-colors ${isSelectedForCompare ? 'bg-indigo-500 border-indigo-400 text-white' : 'bg-slate-900 border-slate-700/50 text-slate-400 hover:text-indigo-400'}`}
          title={isSelectedForCompare ? "Remove from Compare" : compareListLength >= 10 ? "Compare limit reached" : "Add to Compare"}
          disabled={!isSelectedForCompare && compareListLength >= 10}
        >
          {isSelectedForCompare ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
        </button>
        <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-700/50 shadow-lg text-slate-400 hover:text-cyan-400">
          <Maximize2 className="w-3.5 h-3.5" />
        </div>
      </div>
    </motion.div>
  );
});

export default function App() {
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("All");
  const [affiliationFilter, setAffiliationFilter] = useState("All");
  const [vibeFilter, setVibeFilter] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  
  useEffect(() => {
    document.body.className = `theme-cyberpunk`;
  }, []);
  
  const [freedomWeight, setFreedomWeight] = useState(30); 
  const [listKey, setListKey] = useState(Date.now());
  const [predictorJee, setPredictorJee] = useState("");
  const [predictorBoard, setPredictorBoard] = useState("");
  const [tempPredictorJee, setTempPredictorJee] = useState("");
  const [tempPredictorBoard, setTempPredictorBoard] = useState("");
  const [isPredicting, setIsPredicting] = useState(false);
  
  const handlePredict = useCallback(() => {
    setIsPredicting(true);
    setTimeout(() => {
      setPredictorJee(tempPredictorJee);
      setPredictorBoard(tempPredictorBoard);
      setIsPredicting(false);
    }, 800);
  }, [tempPredictorJee, tempPredictorBoard]);
  
  const [compareList, setCompareList] = useState(() => {
    try {
      const saved = localStorage.getItem('compareList');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse compare list from local storage:", e);
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('compareList', JSON.stringify(compareList));
  }, [compareList]);

  const [showCompareModal, setShowCompareModal] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const handleSelectCollege = useCallback((col) => {
    setSelectedCollege(col);
  }, []);

  const toggleCompare = useCallback((e, col) => {
    e.stopPropagation();
    setCompareList(prev => {
      if (prev.find(c => c.id === col.id)) {
        return prev.filter(c => c.id !== col.id);
      } else if (prev.length < 10) {
        return [...prev, col];
      }
      return prev;
    });
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (regionFilter !== "All") count++;
    if (affiliationFilter !== "All") count++;
    if (vibeFilter !== "All") count++;
    if (sortBy !== "default") count++;
    if (searchQuery.trim() !== "") count++;
    if (freedomWeight !== 30) count++;
    if (predictorJee || predictorBoard) count++;
    return count;
  }, [regionFilter, affiliationFilter, vibeFilter, sortBy, searchQuery, freedomWeight, predictorJee, predictorBoard]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('fw')) setFreedomWeight(Number(params.get('fw')));
    if (params.has('rf')) setRegionFilter(params.get('rf'));
    if (params.has('af')) setAffiliationFilter(params.get('af'));
    if (params.has('vf')) setVibeFilter(params.get('vf'));
    if (params.has('sb')) setSortBy(params.get('sb'));
    if (params.has('sq')) setSearchQuery(params.get('sq'));
    if (params.has('pj')) { setPredictorJee(params.get('pj')); setTempPredictorJee(params.get('pj')); }
    if (params.has('pb')) { setPredictorBoard(params.get('pb')); setTempPredictorBoard(params.get('pb')); }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCollege(null);
        setShowCompareModal(false);
        setShowTerms(false);
        setMobileFilterOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    params.set('fw', freedomWeight);
    if (regionFilter !== 'All') params.set('rf', regionFilter);
    if (affiliationFilter !== 'All') params.set('af', affiliationFilter);
    if (vibeFilter !== 'All') params.set('vf', vibeFilter);
    if (sortBy !== 'default') params.set('sb', sortBy);
    if (searchQuery) params.set('sq', searchQuery);
    if (predictorJee) params.set('pj', predictorJee);
    if (predictorBoard) params.set('pb', predictorBoard);
    
    window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
    setListKey(Date.now());
  }, [freedomWeight, regionFilter, affiliationFilter, vibeFilter, searchQuery, sortBy, predictorJee, predictorBoard]);

  const regions = useMemo(() => ["All", "NCR/Delhi", "Punjab/Hills", "South", "West/Pune", "Bengaluru", "Odisha", "Gujarat"], []);
  const affiliations = useMemo(() => ["All", "IPU", "AKTU", "Private/Deemed", "VTU/State"], []);

  const getRegionGroup = useCallback((loc) => {
    const l = loc.toLowerCase();
    if (l.includes("noida") || l.includes("ghaziabad") || l.includes("gurgaon") || l.includes("delhi")) return "NCR/Delhi";
    if (l.includes("punjab") || l.includes("patiala") || l.includes("mohal") || l.includes("rajasthan") || l.includes("jaipur") || l.includes("chandigarh") || l.includes("dehradun")) return "Punjab/Hills";
    if (l.includes("tamil nadu") || l.includes("ap") || l.includes("chennai") || l.includes("vellore") || l.includes("coimbatore") || l.includes("thanjavur")) return "South";
    if (l.includes("pune") || l.includes("maharashtra")) return "West/Pune";
    if (l.includes("bengaluru") || l.includes("karnataka") || l.includes("manipal")) return "Bengaluru";
    if (l.includes("odisha") || l.includes("bhubaneswar")) return "Odisha";
    if (l.includes("gujarat") || l.includes("gandhinagar") || l.includes("ahmedabad")) return "Gujarat";
    return "Other";
  }, []);

  const getAffiliationGroup = useCallback((type) => {
    const t = type.toLowerCase();
    if (t.includes("ipu")) return "IPU";
    if (t.includes("aktu")) return "AKTU";
    if (t.includes("vtu") || t.includes("anna univ")) return "VTU/State";
    return "Private/Deemed";
  }, []);

  const getRoiColor = useCallback((roi) => {
    if (roi >= 4.0) return "text-emerald-400 bg-emerald-400/10 border-emerald-400/30 shadow-emerald-400/10";
    if (roi >= 2.5) return "text-amber-400 bg-amber-400/10 border-amber-400/30 shadow-amber-400/10";
    return "text-rose-400 bg-rose-400/10 border-rose-400/30 shadow-rose-400/10";
  }, []);
  
  const getSentimentStyle = useCallback((sentiment) => {
    if (sentiment === 'positive') return "text-emerald-400 border-emerald-400/20 bg-emerald-400/5";
    if (sentiment === 'negative') return "text-rose-400 border-rose-400/20 bg-rose-400/5";
    return "text-amber-400 border-amber-400/20 bg-amber-400/5";
  }, []);
  
  const getSentimentIcon = useCallback((sentiment) => {
    if (sentiment === 'positive') return <ThumbsUp className="w-3.5 h-3.5" />;
    if (sentiment === 'negative') return <AlertTriangle className="w-3.5 h-3.5" />;
    return <MessageSquare className="w-3.5 h-3.5" />;
  }, []);

  const getTierBadgeColor = useCallback((tier) => {
    if (tier === "Tier 1") return "bg-rose-500/20 text-rose-400 border-rose-500/50";
    if (tier === "Tier 1.5") return "bg-amber-500/20 text-amber-400 border-amber-500/50";
    if (tier === "Tier 2") return "bg-blue-500/20 text-blue-400 border-blue-500/50";
    if (tier === "Tier 2.5") return "bg-emerald-500/20 text-emerald-400 border-emerald-500/50";
    return "bg-slate-700/50 text-slate-300 border-slate-600/50"; // Tier 3
  }, []);

  const scoredColleges = useMemo(() => {
    const fw = freedomWeight / 100;
    const pw = (100 - freedomWeight) / 100;
    return collegesData.map(c => {
      const score = (c.freedomScore * fw) + (c.placementScore * pw);
      const roi = (c.pkgNumber / c.costNumber).toFixed(1);
      return { ...c, overallScore: Number(score.toFixed(2)), roi: Number(roi) };
    });
  }, [freedomWeight]);

  const filteredColleges = useMemo(() => {
    let result = scoredColleges.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchRegion = regionFilter === "All" || getRegionGroup(c.location) === regionFilter;
      const matchAffiliation = affiliationFilter === "All" || getAffiliationGroup(c.type) === affiliationFilter;
      const matchVibe = vibeFilter === "All" || c.vibeCategory === vibeFilter;
      return matchSearch && matchRegion && matchAffiliation && matchVibe;
    });

    switch(sortBy) {
      case 'fees_low': result.sort((a, b) => a.costNumber - b.costNumber); break;
      case 'placement_high': result.sort((a, b) => b.placementScore - a.placementScore); break;
      case 'roi_high': result.sort((a, b) => b.roi - a.roi); break;
      case 'freedom_high': result.sort((a, b) => b.freedomScore - a.freedomScore); break;
      case 'default':
      default: result.sort((a, b) => b.overallScore - a.overallScore); break;
    }

    return result;
  }, [scoredColleges, searchQuery, regionFilter, affiliationFilter, vibeFilter, sortBy, getRegionGroup, getAffiliationGroup]);

  const tiers = useMemo(() => {
    const categories = {
      S: { label: "System S-Rank", icon: <Trophy className="w-6 h-6 mb-1"/>, color: "from-rose-500/20 to-orange-500/5 border-rose-500/50 text-rose-400", list: [] },
      A: { label: "System A-Rank", icon: <Star className="w-6 h-6 mb-1"/>, color: "from-amber-500/20 to-yellow-500/5 border-amber-500/50 text-amber-400", list: [] },
      B: { label: "System B-Rank", icon: <Flame className="w-6 h-6 mb-1"/>, color: "from-blue-500/20 to-cyan-500/5 border-blue-500/50 text-blue-400", list: [] },
      C: { label: "System C-Rank", icon: <Zap className="w-6 h-6 mb-1"/>, color: "from-emerald-500/20 to-teal-500/5 border-emerald-500/50 text-emerald-400", list: [] },
      D: { label: "System D-Rank", icon: <Activity className="w-6 h-6 mb-1"/>, color: "from-slate-600/20 to-slate-800/5 border-slate-600/50 text-slate-400", list: [] }
    };

    if (sortBy === 'default') {
      filteredColleges.forEach(col => {
        if (col.overallScore >= 8.5) categories.S.list.push(col);
        else if (col.overallScore >= 7.0) categories.A.list.push(col);
        else if (col.overallScore >= 6.0) categories.B.list.push(col);
        else if (col.overallScore >= 5.0) categories.C.list.push(col);
        else categories.D.list.push(col);
      });
    }
    return categories;
  }, [filteredColleges, sortBy]);

  const renderCard = useCallback((col) => {
    const isSelectedForCompare = Boolean(compareList.find(c => c.id === col.id));
    return (
      <CollegeCard 
        key={col.id}
        col={col}
        isSelectedForCompare={isSelectedForCompare}
        compareListLength={compareList.length}
        predictorJee={predictorJee}
        predictorBoard={predictorBoard}
        onSelectCollege={handleSelectCollege}
        onToggleCompare={toggleCompare}
        getRoiColor={getRoiColor}
        getTierBadgeColor={getTierBadgeColor}
        cardVariants={cardVariants}
      />
    );
  }, [compareList, predictorJee, predictorBoard, handleSelectCollege, toggleCompare, getRoiColor, getTierBadgeColor]);

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 font-sans selection:bg-cyan-500/30 selection:text-cyan-100 pb-20 relative overflow-hidden flex flex-col">
      <div className="flex-1">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-600/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none" />

        <motion.div 
          initial="hidden" animate="visible" variants={fadeInSlideUp}
          className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40"
        >
          <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  CampusUnbiased™ <span className="text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded-full uppercase tracking-widest relative -top-2">V6.0</span>
                </h1>
                <p className="text-[10px] uppercase tracking-wider text-cyan-400 font-bold">The Engineering Tier List</p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-80 group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
              <input 
                type="text" placeholder="Search colleges, cities..." 
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700/60 rounded-full py-2 pl-9 pr-4 text-sm text-slate-200 focus:outline-none focus:border-cyan-500/70 focus:ring-1 focus:ring-cyan-500/70 transition-all shadow-inner"
              />
            </div>
          </div>
        </div>
        </motion.div>

        {/* Mobile Quick Action Control Bar */}
        <div className="xl:hidden sticky top-[73px] z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-2.5 flex items-center justify-between gap-2 shadow-lg">
          <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar no-scrollbar py-0.5">
            <button 
              onClick={() => setMobileFilterOpen(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 border ${activeFilterCount > 0 ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-900 border-slate-700/60 text-slate-300 hover:bg-slate-800'}`}
            >
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span>Filter & Predict</span>
              {activeFilterCount > 0 && (
                <span className="w-4.5 h-4.5 rounded-full bg-indigo-500 text-white text-[10px] font-black flex items-center justify-center px-1">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <button 
              onClick={() => setMobileFilterOpen(true)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 border ${freedomWeight !== 30 ? 'bg-cyan-600/30 border-cyan-500 text-cyan-300' : 'bg-slate-900 border-slate-700/60 text-slate-300 hover:bg-slate-800'}`}
            >
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>Weights ({100 - freedomWeight}% / {freedomWeight}%)</span>
            </button>
          </div>

          {activeFilterCount > 0 && (
            <button 
              onClick={() => {
                setSearchQuery("");
                setRegionFilter("All");
                setAffiliationFilter("All");
                setVibeFilter("All");
                setSortBy("default");
                setFreedomWeight(30);
                setPredictorJee("");
                setPredictorBoard("");
                setTempPredictorJee("");
                setTempPredictorBoard("");
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0 flex items-center gap-1 text-[11px] font-bold"
              title="Reset all filters"
            >
              <Trash2 className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>

        <main id="tier-list-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 grid grid-cols-1 xl:grid-cols-12 gap-8 relative">
          <motion.div 
            initial="hidden" animate="visible" variants={fadeInSlideUp} 
            className="xl:col-span-3 space-y-6 hidden xl:block xl:sticky xl:top-24 xl:self-start z-20"
          >
            {/* Predictor Panel */}
            <div id="predictor-panel" className="bg-indigo-950/40 border border-indigo-500/30 rounded-3xl p-4 md:p-5 shadow-xl backdrop-blur-md">
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-300 mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" /> "My Chances" Predictor
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] text-indigo-200/70 font-bold uppercase tracking-wider mb-1 block">JEE Main Rank (CRL)</label>
                  <input 
                    type="number" placeholder="e.g. 45000"
                    value={tempPredictorJee} onChange={e => setTempPredictorJee(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handlePredict()}
                    className="w-full bg-slate-900/80 border border-indigo-500/30 rounded-xl py-2 px-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-400 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-indigo-200/70 font-bold uppercase tracking-wider mb-1 block">Class 12th Board % (PCM)</label>
                  <input 
                    type="number" placeholder="e.g. 85"
                    value={tempPredictorBoard} onChange={e => setTempPredictorBoard(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handlePredict()}
                    className="w-full bg-slate-900/80 border border-indigo-500/30 rounded-xl py-2 px-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-400 transition-all"
                  />
                </div>
                <button 
                  onClick={handlePredict}
                  disabled={isPredicting}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(79,70,229,0.3)]"
                >
                  {isPredicting ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      Predicting...
                    </span>
                  ) : "Predict Chances"}
                </button>
              </div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-6 shadow-2xl backdrop-blur-md relative overflow-hidden group hover:border-slate-700/80 transition-colors">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-indigo-500 to-rose-500" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-6 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" /> Algorithm Weights
              </h3>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-xs font-bold mb-3">
                    <span className="text-amber-400 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5"/> Placements</span>
                    <span className="text-rose-400 flex items-center gap-1">Freedom <Compass className="w-3.5 h-3.5"/></span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={freedomWeight} 
                    onChange={(e) => setFreedomWeight(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-cyan-500 focus:outline-none hover:accent-cyan-400 transition-all shadow-inner"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-2 font-medium">
                    <span>Grind (0%)</span>
                    <span>Balanced (30%)</span>
                    <span>Chill (100%)</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/60 space-y-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">Quick Presets</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setFreedomWeight(10)} className="py-2 rounded-xl text-xs font-bold border border-slate-700 bg-slate-800/50 hover:bg-amber-500/10 hover:border-amber-500/50 hover:text-amber-400 transition-all text-slate-400 active:scale-95">🏫 Strict ROI</button>
                    <button onClick={() => setFreedomWeight(30)} className="py-2 rounded-xl text-xs font-bold border border-slate-700 bg-slate-800/50 hover:bg-cyan-500/10 hover:border-cyan-500/50 hover:text-cyan-400 transition-all text-slate-400 active:scale-95">⚖️ Balanced</button>
                    <button onClick={() => setFreedomWeight(90)} className="py-2 rounded-xl text-xs font-bold border border-slate-700 bg-slate-800/50 hover:bg-rose-500/10 hover:border-rose-500/50 hover:text-rose-400 transition-all text-slate-400 col-span-2 active:scale-95">🔥 Max Freedom</button>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 rounded-3xl p-5 shadow-xl backdrop-blur-md space-y-5 hover:border-slate-700/80 transition-colors">
               <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5"><Sliders className="w-3 h-3"/> Sort By</span>
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                  >
                    <option value="default">Default (System Rank)</option>
                    <option value="placement_high">Highest Placements</option>
                    <option value="fees_low">Lowest Fees</option>
                    <option value="roi_high">Highest ROI Multiplier</option>
                    <option value="freedom_high">Maximum Freedom</option>
                  </select>
               </div>
               <div className="border-t border-slate-800/60 pt-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5"><Layers className="w-3 h-3"/> University Type</span>
                  <div className="flex flex-wrap gap-1.5">
                    {affiliations.map(aff => (
                      <button key={aff} onClick={() => setAffiliationFilter(aff)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all active:scale-95 ${affiliationFilter === aff ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}>
                        {aff}
                      </button>
                    ))}
                  </div>
               </div>
               <div className="border-t border-slate-800/60 pt-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5"><Activity className="w-3 h-3"/> Campus Vibe</span>
                  <div className="flex flex-wrap gap-1.5">
                    {["All", "Grind", "Chill", "Balanced", "Strict", "Party"].map(v => (
                      <button key={v} onClick={() => setVibeFilter(v)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all active:scale-95 ${vibeFilter === v ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}>
                        {v}
                      </button>
                    ))}
                  </div>
               </div>
               <div className="border-t border-slate-800/60 pt-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5"><MapPin className="w-3 h-3"/> Region</span>
                  <div className="flex flex-wrap gap-1.5">
                    {regions.map(reg => (
                      <button key={reg} onClick={() => setRegionFilter(reg)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all active:scale-95 ${regionFilter === reg ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/25' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}>
                        {reg}
                      </button>
                    ))}
                  </div>
               </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-900/40 to-purple-900/20 border border-indigo-500/30 rounded-3xl p-5 shadow-xl backdrop-blur-md relative overflow-hidden group">
              <div className="absolute top-[-20%] right-[-10%] w-24 h-24 bg-purple-500/20 blur-[30px] rounded-full pointer-events-none" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-300 mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Helpful Resources
              </h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Check official counselling portals for cutoffs & deadlines:
              </p>
              <div className="space-y-2">
                <a href="https://josaa.nic.in" target="_blank" rel="noreferrer" className="flex items-center justify-between p-2 rounded-lg bg-slate-900/50 hover:bg-indigo-500/20 border border-slate-700/50 hover:border-indigo-500/50 transition-all text-xs text-slate-300 hover:text-indigo-200 font-medium group/link">
                  JoSAA (NIT/IIT/IIIT) <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover/link:opacity-100" />
                </a>
                <a href="https://csab.nic.in" target="_blank" rel="noreferrer" className="flex items-center justify-between p-2 rounded-lg bg-slate-900/50 hover:bg-indigo-500/20 border border-slate-700/50 hover:border-indigo-500/50 transition-all text-xs text-slate-300 hover:text-indigo-200 font-medium group/link">
                  CSAB (Special Rounds) <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover/link:opacity-100" />
                </a>
                <a href="https://www.comedk.org/" target="_blank" rel="noreferrer" className="flex items-center justify-between p-2 rounded-lg bg-slate-900/50 hover:bg-indigo-500/20 border border-slate-700/50 hover:border-indigo-500/50 transition-all text-xs text-slate-300 hover:text-indigo-200 font-medium group/link">
                  COMEDK (Karnataka) <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover/link:opacity-100" />
                </a>
              </div>
            </div>
          </motion.div>

          <div className="xl:col-span-9 space-y-8 pb-32">
            {isPredicting ? (
              [1, 2, 3].map(i => (
                <div key={i} className="animate-pulse bg-slate-900/40 border border-slate-800/60 rounded-3xl h-32 md:h-[220px] w-full" />
              ))
            ) : sortBy === 'default' ? (
              Object.entries(tiers).map(([tierKey, tierData]) => (
                <motion.div 
                  key={tierKey}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5 }}
                  className="relative bg-slate-900/40 border border-slate-800/60 rounded-3xl overflow-hidden backdrop-blur-sm"
                >
                  <div className={`absolute top-0 bottom-0 left-0 w-24 md:w-32 bg-gradient-to-b ${tierData.color} opacity-20 pointer-events-none`} />
                  
                  <div className="flex flex-col md:flex-row">
                    <div className={`md:w-32 p-4 md:p-6 flex flex-row md:flex-col items-center justify-between md:justify-center border-b md:border-b-0 md:border-r border-slate-800/60 z-10 ${tierData.color.split(' ').pop()}`}>
                      <div className="flex flex-col items-center">
                        {tierData.icon}
                        <span className="text-3xl md:text-4xl font-black tracking-tight">{tierKey}</span>
                        <span className="text-[9px] font-black uppercase tracking-widest opacity-80 mt-1 whitespace-nowrap">System Rank</span>
                      </div>
                      <div className="md:mt-4 px-3 py-1 rounded-full bg-slate-950/80 border border-current text-xs font-bold shadow-lg">
                        {tierData.list.length}
                      </div>
                    </div>

                    <div className="p-4 md:p-6 flex-1">
                      {tierData.list.length === 0 ? (
                        <div className="h-full flex items-center justify-center min-h-[120px] text-slate-500 text-sm font-medium border-2 border-dashed border-slate-800/60 rounded-2xl bg-slate-950/20">
                          No matches in this tier
                        </div>
                      ) : (
                        <motion.div 
                          key={listKey}
                          variants={containerVariants}
                          initial="hidden"
                          animate="visible"
                          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4"
                        >
                          {tierData.list.map(col => renderCard(col))}
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div 
                key={listKey}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filteredColleges.length === 0 ? (
                  <div className="col-span-full h-full flex flex-col items-center justify-center py-20 text-slate-500 text-sm font-medium border-2 border-dashed border-slate-800/60 rounded-3xl bg-slate-950/20">
                    <Search className="w-10 h-10 mb-4 opacity-50" />
                    No colleges match your current filters.
                  </div>
                ) : (
                  filteredColleges.map(col => renderCard(col))
                )}
              </motion.div>
            )}
          </div>
        </main>
      </div>

      {/* Floating Compare Tray */}
      <AnimatePresence>
        {compareList.length > 0 && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-4"
          >
            <div className="bg-slate-900/90 backdrop-blur-xl border border-indigo-500/50 shadow-[0_0_40px_rgba(99,102,241,0.2)] rounded-3xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 overflow-x-auto custom-scrollbar pr-2">
                {compareList.map((col, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-700/50 min-w-fit">
                    <span className="text-xs font-bold text-slate-200 line-clamp-1">{col.name}</span>
                    <button onClick={() => setCompareList(compareList.filter(c => c.id !== col.id))} className="text-slate-500 hover:text-rose-400 transition-colors">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {compareList.length === 1 && (
                  <div className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-700/80 rounded-xl text-slate-500 text-xs font-medium min-w-fit">
                    <Plus className="w-3.5 h-3.5" /> Select one more to compare
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 border-l border-slate-800/80 pl-4">
                <button 
                  onClick={() => setCompareList([])}
                  className="p-2 text-slate-400 hover:text-rose-400 transition-colors rounded-xl hover:bg-slate-800"
                  title="Clear Compare List"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button 
                  disabled={compareList.length < 2}
                  onClick={() => setShowCompareModal(true)}
                  className="px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white transition-all shadow-lg flex items-center gap-2"
                >
                  <Scale className="w-4 h-4" /> Compare Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 bg-slate-950 mt-10 relative z-30">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500 font-medium">© {new Date().getFullYear()} CampusUnbiased™. All verified metrics.</p>
          <button onClick={() => setShowTerms(true)} className="text-xs text-slate-400 hover:text-cyan-400 transition-colors underline decoration-slate-700 underline-offset-4">
            Terms & Conditions
          </button>
        </div>
      </footer>

      {/* College Info Modal */}
      <AnimatePresence>
        {selectedCollege && !showCompareModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSelectedCollege(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            
            <motion.div 
              variants={modalVariants}
              initial="hidden" animate="visible" exit="exit"
              className="bg-slate-900 border border-slate-700/60 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-cyan-900/20 relative z-10 custom-scrollbar"
            >
              <div className="p-4 md:p-8 border-b border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 relative overflow-hidden">
                <div className="absolute top-[-50%] right-[-10%] w-64 h-64 bg-cyan-500/10 blur-[80px] rounded-full pointer-events-none" />
                
                <button 
                  onClick={() => setSelectedCollege(null)} 
                  className="absolute top-6 right-6 p-2 bg-slate-800 hover:bg-rose-500 hover:text-white text-slate-400 rounded-full transition-all z-20 shadow-lg"
                >
                  <X className="w-5 h-5" />
                </button>
                
                <div className="flex flex-col gap-3 relative z-10">
                  <div className="flex flex-wrap gap-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-cyan-400 bg-cyan-400/10 px-3 py-1 rounded-full border border-cyan-400/20">
                      {selectedCollege.type}
                    </span>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${getRoiColor(selectedCollege.roi)}`}>
                      {selectedCollege.roi}x ROI Rating
                    </span>
                    <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${getTierBadgeColor(selectedCollege.officialTier)} flex items-center gap-1`}>
                      <Award className="w-3 h-3" /> Official: {selectedCollege.officialTier}
                    </span>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black text-white mt-2 tracking-tight drop-shadow-md">{selectedCollege.name}</h2>
                  <p className="text-sm text-slate-400 flex items-center gap-1.5 font-medium">
                    <MapPin className="w-4 h-4 text-cyan-500" /> {selectedCollege.location}
                  </p>
                </div>
              </div>

              <div className="p-4 md:p-8 space-y-8 bg-slate-900/50">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 text-center hover:border-slate-700 transition-colors shadow-inner flex flex-col justify-center items-center">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2">Median Package</span>
                    <span className="text-xl lg:text-2xl font-black text-emerald-400 flex justify-center items-center gap-1"><IndianRupee className="w-5 h-5"/> {selectedCollege.avgPackage.replace(' LPA', '')} <span className="text-xs uppercase">LPA</span></span>
                  </div>
                  <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 text-center hover:border-slate-700 transition-colors shadow-inner flex flex-col justify-center items-center">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2">Base Tuition</span>
                    <span className="text-lg lg:text-xl font-black text-indigo-400">{selectedCollege.fee}</span>
                  </div>
                  <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 text-center hover:border-slate-700 transition-colors shadow-inner relative overflow-hidden flex flex-col justify-center items-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none" />
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2 relative z-10">Overall System Score</span>
                    <span className="text-2xl lg:text-3xl font-black text-white relative z-10">{selectedCollege.overallScore}</span>
                  </div>
                  <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800/80 text-center flex flex-col justify-center items-center hover:border-slate-700 transition-colors shadow-inner">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2">Admissions</span>
                    <span className="text-xs lg:text-sm font-bold text-slate-300 text-center leading-tight">{selectedCollege.minBoard}</span>
                  </div>
                </div>

                {selectedCollege.packageNote && (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex gap-3 items-start">
                    <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">Data Verification Note</h4>
                      <p className="text-sm text-slate-300 leading-relaxed font-medium">{selectedCollege.packageNote}</p>
                    </div>
                  </div>
                )}

                {/* 5-Axis Metric Breakdown (radarStats) */}
                {selectedCollege.radarStats && (
                  <div className="bg-slate-950 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-48 h-48 bg-cyan-500/5 blur-[60px] rounded-full pointer-events-none" />
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 border-b border-slate-800/80 pb-4 mb-4 flex items-center gap-2">
                      <Award className="w-4 h-4 text-cyan-400" /> 5-Axis Performance Matrix
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 relative z-10">
                      {[
                        { label: "Placements", value: selectedCollege.radarStats.placements, icon: <TrendingUp className="w-3.5 h-3.5 text-amber-400" />, color: "from-amber-500 to-yellow-400", textColor: "text-amber-400" },
                        { label: "Freedom", value: selectedCollege.radarStats.freedom, icon: <Compass className="w-3.5 h-3.5 text-rose-400" />, color: "from-rose-500 to-pink-400", textColor: "text-rose-400" },
                        { label: "ROI Value", value: selectedCollege.radarStats.roi, icon: <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />, color: "from-emerald-500 to-teal-400", textColor: "text-emerald-400" },
                        { label: "Brand Equity", value: selectedCollege.radarStats.brand, icon: <Trophy className="w-3.5 h-3.5 text-indigo-400" />, color: "from-indigo-500 to-purple-400", textColor: "text-indigo-400" },
                        { label: "Infra & Labs", value: selectedCollege.radarStats.infra, icon: <Sparkles className="w-3.5 h-3.5 text-cyan-400" />, color: "from-cyan-500 to-blue-400", textColor: "text-cyan-400" }
                      ].map((stat, i) => (
                        <div key={i} className="bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800/80 flex flex-col justify-between hover:border-slate-700/80 transition-colors">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 mb-2">
                            <span className="flex items-center gap-1.5">{stat.icon} {stat.label}</span>
                            <span className={`font-black ${stat.textColor}`}>{stat.value}/10</span>
                          </div>
                          <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                            <div className={`h-full bg-gradient-to-r ${stat.color} rounded-full transition-all duration-500`} style={{ width: `${(stat.value / 10) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCollege.feesBreakdown && (
                  <div className="bg-slate-950 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 blur-[60px] rounded-full pointer-events-none" />
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 border-b border-slate-800/80 pb-4 mb-4 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-indigo-400" /> Detailed Fee Structure
                    </h3>
                    
                    <div className="relative z-10 overflow-x-auto">
                      <table className="w-full text-left text-sm text-slate-400">
                        <thead className="text-xs text-slate-500 uppercase bg-slate-900/50">
                          <tr>
                            <th scope="col" className="px-4 py-3 rounded-l-lg">Component</th>
                            <th scope="col" className="px-4 py-3 text-right rounded-r-lg">Estimated Amount</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedCollege.feesBreakdown.map((fee, idx) => (
                            <tr key={idx} className={`${idx !== selectedCollege.feesBreakdown.length - 1 ? 'border-b border-slate-800/50' : ''}`}>
                              <td className={`px-4 py-3 font-medium ${idx === selectedCollege.feesBreakdown.length - 1 ? 'text-white' : 'text-slate-300'}`}>
                                {fee.component}
                              </td>
                              <td className={`px-4 py-3 text-right font-black ${idx === selectedCollege.feesBreakdown.length - 1 ? 'text-indigo-400 text-base flex justify-end items-center gap-1' : 'text-slate-200 flex justify-end items-center gap-0.5'}`}>
                                {idx === selectedCollege.feesBreakdown.length - 1 ? <IndianRupee className="w-4 h-4"/> : <IndianRupee className="w-3 h-3"/>} {fee.amount.replace('₹', '')}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="text-[10px] text-slate-500 mt-3 text-right italic">*Fees are approximate and subject to institutional changes.</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-slate-950 border border-slate-800/80 rounded-3xl p-6 relative shadow-2xl col-span-1 lg:col-span-2">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 border-b border-slate-800/80 pb-4 mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-400" /> Salary Velocity Matrix
                    </h3>
                    <div className="h-64 w-full text-xs">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[
                            { name: 'Median', LPA: parseFloat(selectedCollege.pkgNumber) || 0, fill: '#3b82f6' },
                            { name: 'Average', LPA: parseFloat(selectedCollege.overallAvg) || 0, fill: '#8b5cf6' },
                            { name: 'Top 25%', LPA: parseFloat(selectedCollege.top25Avg) || 0, fill: '#10b981' },
                            { name: 'Highest', LPA: parseFloat(selectedCollege.highestDomestic) || 0, fill: '#f59e0b' }
                          ]}
                          layout="vertical"
                          margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" />
                          <XAxis type="number" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
                          <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontWeight: 600 }} width={70} />
                          <Tooltip 
                            cursor={{fill: '#1e293b'}}
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontWeight: 'bold' }}
                            itemStyle={{ color: '#fff' }}
                            formatter={(value) => ['₹' + value + ' LPA', 'Package']}
                          />
                          <Bar dataKey="LPA" radius={[0, 4, 4, 0]} label={{ position: 'right', fill: '#fff', fontSize: 10, fontWeight: 'bold', formatter: (val) => '₹' + val + 'L' }}>
                            {
                              [
                                { name: 'Median', fill: '#3b82f6' },
                                { name: 'Average', fill: '#8b5cf6' },
                                { name: 'Top 25%', fill: '#10b981' },
                                { name: 'Highest', fill: '#f59e0b' }
                              ].map((entry, index) => (
                                <Cell key={'cell-' + index} fill={entry.fill} />
                              ))
                            }
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {selectedCollege.historicalCutoffs && selectedCollege.historicalCutoffs.length > 0 && (
                    <div className="bg-slate-950 border border-slate-800/80 rounded-3xl p-6 relative shadow-2xl col-span-1 lg:col-span-2">
                      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 border-b border-slate-800/80 pb-4 mb-4 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-indigo-400" /> Historical Cutoff Trends
                      </h3>
                      <div className="h-64 w-full text-xs">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={selectedCollege.historicalCutoffs}
                            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="year" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
                            <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontWeight: 600 }} domain={['auto', 'auto']} reversed={true} />
                            <Tooltip 
                              cursor={{stroke: '#475569', strokeWidth: 1}}
                              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontWeight: 'bold' }}
                              formatter={(value) => [value, 'Rank Cutoff']}
                              labelStyle={{ color: '#94a3b8' }}
                            />
                            <Line type="monotone" dataKey="rank" stroke="#6366f1" strokeWidth={3} dot={{r: 5, fill: '#6366f1', stroke: '#0f172a', strokeWidth: 2}} activeDot={{r: 7}} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  <div className="bg-slate-950 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-2xl h-full">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 blur-[60px] rounded-full pointer-events-none" />
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 border-b border-slate-800/80 pb-4 mb-6 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-cyan-500" /> The Prospectus Vibe
                    </h3>
                    
                    <div className="space-y-4 relative z-10">
                      <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                        <span className="text-[10px] font-black uppercase text-cyan-400 tracking-widest block mb-1">Curfew & Hostels</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{selectedCollege.curfew}</p>
                      </div>
                      <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                        <span className="text-[10px] font-black uppercase text-cyan-400 tracking-widest block mb-1">Attendance Rules</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{selectedCollege.attendance}</p>
                      </div>
                      <div className="bg-slate-900/50 p-3 rounded-xl border border-slate-800/50">
                        <span className="text-[10px] font-black uppercase text-cyan-400 tracking-widest block mb-1">General Vibe</span>
                        <p className="text-xs text-slate-300 leading-relaxed">{selectedCollege.vibe}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-950 border border-slate-800/80 rounded-3xl p-6 relative overflow-hidden shadow-2xl h-full flex flex-col max-h-[500px]">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-rose-500/5 blur-[60px] rounded-full pointer-events-none" />
                    
                    <div className="border-b border-slate-800/80 pb-4 mb-5 flex items-center justify-between">
                      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-200 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-rose-500" /> Real Student Verdict
                      </h3>
                      <span className="text-[9px] font-bold uppercase tracking-widest bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded border border-rose-500/20">
                        Unfiltered
                      </span>
                    </div>
                    
                    <div className="space-y-4 relative z-10 flex-1 overflow-y-auto pr-1 custom-scrollbar">
                      {selectedCollege.realReviews && selectedCollege.realReviews.length > 0 ? (
                        selectedCollege.realReviews.map((review, idx) => (
                          <div key={idx} className={`p-4 rounded-xl border ${getSentimentStyle(review.sentiment)} transition-all hover:brightness-110`}>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[10px] font-black uppercase opacity-70 flex items-center gap-1.5">
                                {getSentimentIcon(review.sentiment)} {review.source}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed opacity-90 font-medium">"{review.text}"</p>
                          </div>
                        ))
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60">
                          <MessageSquare className="w-8 h-8 mb-2" />
                          <p className="text-xs font-bold uppercase">No Reviews Found</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <a 
                    href={selectedCollege.link} target="_blank" rel="noreferrer"
                    className="px-8 py-4 rounded-2xl text-sm font-black uppercase tracking-wider bg-cyan-600 hover:bg-cyan-500 text-white transition-all shadow-[0_0_30px_rgba(8,145,178,0.3)] hover:shadow-[0_0_40px_rgba(8,145,178,0.5)] hover:-translate-y-1 flex items-center gap-2"
                  >
                    Visit Official Portal <ChevronRight className="w-5 h-5" />
                  </a>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Side-by-Side Compare Modal */}
      <AnimatePresence>
        {showCompareModal && compareList.length >= 1 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowCompareModal(false)}
              className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
            />
            
            <motion.div 
              variants={modalVariants}
              initial="hidden" animate="visible" exit="exit"
              className="bg-slate-900 border border-slate-700/60 rounded-3xl max-w-6xl w-full max-h-[95vh] overflow-y-auto shadow-2xl shadow-indigo-900/20 relative z-10 custom-scrollbar flex flex-col"
              id="compare-modal-content"
            >
              <div className="sticky top-0 z-30 p-4 md:p-6 border-b border-slate-800 bg-slate-900/95 backdrop-blur-md flex items-center justify-between">
                <h2 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
                  <Scale className="w-6 h-6 text-indigo-400" /> College Shortlist ({compareList.length})
                </h2>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowCompareModal(false)} 
                    className="p-2 bg-slate-800 hover:bg-rose-500 hover:text-white text-slate-400 rounded-full transition-all shadow-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-4 md:p-6 overflow-x-auto pb-4">
                <table className="w-full text-left text-sm text-slate-300 min-w-max">
                  <thead className="bg-slate-950 border-b border-slate-800">
                    <tr>
                      <th className="p-3 md:p-4 font-black uppercase text-[10px] text-slate-500 tracking-widest min-w-[120px] md:min-w-[150px] sticky left-0 bg-slate-950 z-20 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">Metric</th>
                      {compareList.map((col, idx) => (
                        <th key={idx} className="p-3 md:p-4 font-black text-white min-w-[180px] md:min-w-[220px] relative group">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-indigo-400 text-[10px] uppercase font-bold tracking-wider">College {idx + 1}</span>
                            <button 
                              onClick={() => setCompareList(compareList.filter(c => c.id !== col.id))}
                              className="text-slate-500 hover:text-rose-400 p-1 rounded-md hover:bg-slate-800 transition-colors"
                              title="Remove from comparison"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="text-sm font-extrabold text-white block">{col.name}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-800/50 bg-slate-900/30">
                      <td className="p-3 md:p-4 font-bold text-slate-400 text-xs uppercase sticky left-0 bg-slate-900 z-10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">Overall Score</td>
                      {compareList.map((col, idx) => (
                        <td key={idx} className="p-4 font-black text-emerald-400 text-xl">{col.overallScore}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800/50 bg-slate-900/30">
                      <td className="p-3 md:p-4 font-bold text-slate-400 text-xs uppercase sticky left-0 bg-slate-900 z-10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">Median Package</td>
                      {compareList.map((col, idx) => (
                        <td key={idx} className="p-4 font-bold text-white">{col.avgPackage}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800/50 bg-slate-900/30">
                      <td className="p-3 md:p-4 font-bold text-slate-400 text-xs uppercase sticky left-0 bg-slate-900 z-10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">Base Tuition</td>
                      {compareList.map((col, idx) => (
                        <td key={idx} className="p-4 font-bold text-slate-300">{col.fee}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800/50 bg-slate-900/30">
                      <td className="p-3 md:p-4 font-bold text-slate-400 text-xs uppercase sticky left-0 bg-slate-900 z-10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">ROI Multiplier</td>
                      {compareList.map((col, idx) => (
                        <td key={idx} className="p-4 font-bold text-amber-400">{col.roi}x</td>
                      ))}
                    </tr>
                    <tr className="border-b border-slate-800/50 bg-slate-900/30">
                      <td className="p-3 md:p-4 font-bold text-slate-400 text-xs uppercase sticky left-0 bg-slate-900 z-10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">Admissions</td>
                      {compareList.map((col, idx) => (
                        <td key={idx} className="p-4 text-xs font-medium">{col.minBoard}</td>
                      ))}
                    </tr>
                    <tr className="bg-slate-900/30">
                      <td className="p-3 md:p-4 font-bold text-slate-400 text-xs uppercase sticky left-0 bg-slate-900 z-10 shadow-[4px_0_15px_rgba(0,0,0,0.5)]">Vibe</td>
                      {compareList.map((col, idx) => (
                        <td key={idx} className="p-4 text-xs text-slate-400 italic">"{col.vibe}"</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Bottom Sheet for Filters & Predictor */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 xl:hidden flex flex-col justify-end">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-slate-900 border-t border-slate-700/80 rounded-t-[32px] max-h-[85vh] w-full overflow-y-auto custom-scrollbar relative z-10 p-5 shadow-2xl pb-safe flex flex-col"
            >
              <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mb-4 shrink-0" />
              
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-5 shrink-0">
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-400" /> Controls & Predictor
                </h2>
                <button 
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 bg-slate-800 hover:bg-rose-500 hover:text-white text-slate-400 rounded-full transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6 flex-1">
                {/* Predictor Panel */}
                <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-3xl p-4 shadow-xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400" /> "My Chances" Predictor
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-indigo-200/70 font-bold uppercase tracking-wider mb-1 block">JEE Main Rank (CRL)</label>
                      <input 
                        type="number" placeholder="e.g. 45000"
                        value={tempPredictorJee} onChange={e => setTempPredictorJee(e.target.value)}
                        onKeyDown={(e) => { if(e.key==='Enter'){ handlePredict(); setMobileFilterOpen(false); }}}
                        className="w-full bg-slate-900 border border-indigo-500/30 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-indigo-200/70 font-bold uppercase tracking-wider mb-1 block">Class 12th Board % (PCM)</label>
                      <input 
                        type="number" placeholder="e.g. 85"
                        value={tempPredictorBoard} onChange={e => setTempPredictorBoard(e.target.value)}
                        onKeyDown={(e) => { if(e.key==='Enter'){ handlePredict(); setMobileFilterOpen(false); }}}
                        className="w-full bg-slate-900 border border-indigo-500/30 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                    <button 
                      onClick={() => { handlePredict(); setMobileFilterOpen(false); }}
                      disabled={isPredicting}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                    >
                      {isPredicting ? "Predicting..." : "Predict Chances"}
                    </button>
                  </div>
                </div>

                {/* Algorithm Weights */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-4 shadow-xl">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-cyan-400" /> Algorithm Weights
                  </h3>
                  <div className="flex justify-between text-xs font-bold mb-2">
                    <span className="text-amber-400">Placements ({(100 - freedomWeight)}%)</span>
                    <span className="text-rose-400">Freedom ({freedomWeight}%)</span>
                  </div>
                  <input 
                    type="range" min="0" max="100" value={freedomWeight} 
                    onChange={(e) => setFreedomWeight(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-cyan-500"
                  />
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <button onClick={() => setFreedomWeight(10)} className="py-1.5 rounded-xl text-[11px] font-bold border border-slate-700 bg-slate-800/50 text-slate-300">🏫 Strict ROI</button>
                    <button onClick={() => setFreedomWeight(30)} className="py-1.5 rounded-xl text-[11px] font-bold border border-slate-700 bg-slate-800/50 text-slate-300">⚖️ Balanced</button>
                    <button onClick={() => setFreedomWeight(90)} className="py-1.5 rounded-xl text-[11px] font-bold border border-slate-700 bg-slate-800/50 text-slate-300">🔥 Max Freedom</button>
                  </div>
                </div>

                {/* Filters */}
                <div className="bg-slate-950/60 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 mb-1.5 block">Sort By</span>
                    <select 
                      value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-xs text-slate-200"
                    >
                      <option value="default">Default (System Rank)</option>
                      <option value="placement_high">Highest Placements</option>
                      <option value="fees_low">Lowest Fees</option>
                      <option value="roi_high">Highest ROI Multiplier</option>
                      <option value="freedom_high">Maximum Freedom</option>
                    </select>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 mb-1.5 block">University Type</span>
                    <div className="flex flex-wrap gap-1.5">
                      {affiliations.map(aff => (
                        <button key={aff} onClick={() => setAffiliationFilter(aff)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${affiliationFilter === aff ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          {aff}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 mb-1.5 block">Campus Vibe</span>
                    <div className="flex flex-wrap gap-1.5">
                      {["All", "Grind", "Chill", "Balanced", "Strict", "Party"].map(v => (
                        <button key={v} onClick={() => setVibeFilter(v)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${vibeFilter === v ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-500 mb-1.5 block">Region</span>
                    <div className="flex flex-wrap gap-1.5">
                      {regions.map(reg => (
                        <button key={reg} onClick={() => setRegionFilter(reg)} className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold ${regionFilter === reg ? 'bg-cyan-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                          {reg}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 mt-4">
                <button 
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-2xl text-xs uppercase tracking-wider shadow-lg"
                >
                  View Results
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Terms and Conditions Modal */}
      <AnimatePresence>
        {showTerms && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowTerms(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-700/60 rounded-3xl max-w-2xl w-full p-6 md:p-8 relative z-10 max-h-[80vh] overflow-y-auto custom-scrollbar"
            >
              <button onClick={() => setShowTerms(false)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-black text-white mb-4">Terms & Conditions</h2>
              <div className="space-y-4 text-xs text-slate-400 leading-relaxed font-medium">
                <p>Welcome to CampusUnbiased™. By accessing this tier list, you agree to the following terms:</p>
                <h3 className="text-sm font-bold text-slate-200 mt-4">1. Informational Purposes Only</h3>
                <p>The data provided on this platform (including but not limited to placement statistics, fees, and freedom scores) is for general informational and comparative purposes. While we audit and verify data from multiple sources (NIRF, RTI, student reviews), we do not guarantee absolute accuracy.</p>
                <h3 className="text-sm font-bold text-slate-200 mt-4">2. Dynamic Fee Structures</h3>
                <p>Tuition fees, hostel charges, and deposits are highly dynamic and subject to annual hikes by the respective institutions. Management quota fees (where mentioned) are estimates based on crowdsourced data and are unofficial.</p>
                <h3 className="text-sm font-bold text-slate-200 mt-4">3. Subjective Scoring</h3>
                <p>"Freedom Scores" and "Placement Scores" are subjective metrics derived from algorithmic aggregates of online sentiment, alumni feedback, and official data. They do not represent official rankings.</p>
                <h3 className="text-sm font-bold text-slate-200 mt-4">4. No Liability</h3>
                <p>CampusUnbiased™ shall not be held liable for any academic or financial decisions made based on the information provided on this site. Always consult official university prospectuses and counselling authorities (JoSAA, CSAB, COMEDK, etc.) before making final admission decisions.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
