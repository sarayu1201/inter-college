import React, { useState, useEffect, useRef } from "react";
import { 
  Lock, Unlock, Clock, AlertTriangle, CheckCircle2, Send, Maximize2
} from "lucide-react";
import ResultCard from "../components/ResultCard";
import axios from "axios";

/**
 * Live LaTeX Formatter
 * Parses and formats math equations written in $...$ (inline) or $$...$$ (display blocks)
 */
const renderLaTeX = (text) => {
  if (!text) return "";
  
  // Split by display math $$
  const displayParts = text.split(/\$\$(.*?)\$\$/g);
  
  return displayParts.map((part, index) => {
    if (index % 2 !== 0) {
      // This is display math block
      return (
        <div key={index} className="my-4 p-3 bg-slate-100 border border-slate-300 rounded text-center overflow-x-auto font-serif italic text-slate-800 text-lg">
          {part}
        </div>
      );
    }
    
    // Split this part by inline math $
    const inlineParts = part.split(/\$(.*?)\$/g);
    return inlineParts.map((subPart, subIndex) => {
      if (subIndex % 2 !== 0) {
        // Inline math
        return (
          <span key={subIndex} className="mx-1 px-1.5 py-0.5 bg-slate-100 border border-slate-300 rounded font-serif italic text-slate-900 font-semibold select-all">
            {subPart}
          </span>
        );
      }
      return subPart;
    });
  });
};

const getSectionTimeLimit = (examType) => {
  const cleanType = String(examType || "").toLowerCase().trim();
  if (cleanType.includes("bank")) return 20 * 60;
  if (cleanType.includes("ssc")) return 20 * 60;
  if (cleanType.includes("rrb") || cleanType.includes("railway")) return 20 * 60;
  if (cleanType.includes("neet") || cleanType.includes("jee")) return 60 * 60;
  return 20 * 60;
};

export default function MockTestScreen({ mockData, user, onSubmit }) {
  // --- Refs ---
  const hasInitializedRef = useRef(false);
  const lastTestSignatureRef = useRef("");

  // --- State Declarations ---
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Sections & Questions
  const [examType, setExamType] = useState("SSC");
  const [subType, setSubType] = useState("CGL Tier-1");
  const [sections, setSections] = useState({}); // { "Section Name": [QuestionObjects] }
  const [activeSection, setActiveSection] = useState("");
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0); // local index inside active section
  
  // Responses & Statuses
  const [answers, setAnswers] = useState({}); // { question_number: option_id }
  const [questionStatus, setQuestionStatus] = useState({}); // { question_number: 'answered' | 'marked-review' | 'not-answered' | 'visited' }
  
  // Timers & Locks
  const [examProfile, setExamProfile] = useState(null);
  const [timeLimitType, setTimeLimitType] = useState("integrated"); // 'integrated' | 'sectional'
  const [currentTimeLeft, setCurrentTimeLeft] = useState(3600); // countdown in seconds
  const [lockedSections, setLockedSections] = useState(new Set()); // locked section names (IBPS pattern)
  
  // Cheating & Security
  const [warningsCount, setWarningsCount] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  
  const BACKEND_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.startsWith('192.168.') || window.location.hostname.startsWith('10.') || window.location.hostname.startsWith('172.'))
    ? (window.location.protocol + "//" + window.location.hostname + ":5000")
    : "";

  // Dynamic Tailwind CDN Injection & Styles
  useEffect(() => {
    // Inject Tailwind Play CDN dynamically for this component if it's not present
    if (!document.getElementById("tailwind-cdn")) {
      const script = document.createElement("script");
      script.id = "tailwind-cdn";
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }

    // Inject custom styles for scrollbar hiding and selection blocking
    if (!document.getElementById("exam-screen-styles")) {
      const style = document.createElement("style");
      style.id = "exam-screen-styles";
      style.innerHTML = `
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        body {
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
          background-color: #f4f6f9 !important;
        }
      `;
      document.head.appendChild(style);
    }

    return () => {
      // Clean up global selection block on exit
      const style = document.getElementById("exam-screen-styles");
      if (style) style.remove();
    };
  }, []);

  // --- Exam initialization, Shuffling (Fisher-Yates) & Sectioning ---
  useEffect(() => {
    if (!mockData || !mockData.questions || mockData.questions.length === 0) return;
    
    const signature = `${mockData.questions.length}_${mockData.questions[0].sub_type || 'test'}_${mockData.questions[0].exam_type || 'type'}`;
    if (lastTestSignatureRef.current !== signature) {
      hasInitializedRef.current = false;
      lastTestSignatureRef.current = signature;
      setExamStarted(false);
      setExamSubmitted(false);
      setAnswers({});
      setQuestionStatus({});
      setLockedSections(new Set());
      setWarningsCount(0);
      setShowWarningModal(false);
    }
    
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;
    
    const rawQuestions = [...mockData.questions];
    const detectedExamType = rawQuestions[0].exam_type || "SSC";
    const detectedSubType = rawQuestions[0].sub_type || "Mock Test";
    setExamType(detectedExamType);
    setSubType(detectedSubType);
    
    // Group raw questions by their predefined section, or dynamic partition
    let sectionMap = {};
    const hasPredefinedSections = rawQuestions.some(q => q.section && q.section !== "General" && q.section !== "default");
    
    if (hasPredefinedSections) {
      rawQuestions.forEach(q => {
        const sec = q.section || "General";
        if (!sectionMap[sec]) sectionMap[sec] = [];
        sectionMap[sec].push(q);
      });
    } else {
      if (detectedExamType === "Banking" || detectedExamType === "Bank & Insurance") {
        const total = rawQuestions.length;
        const s1 = Math.floor(total * 0.3); // English
        const s2 = Math.floor(total * 0.35); // Quant
        sectionMap = {
          "English Language": rawQuestions.slice(0, s1),
          "Quantitative Aptitude": rawQuestions.slice(s1, s1 + s2),
          "Reasoning Ability": rawQuestions.slice(s1 + s2)
        };
      } else if (detectedExamType === "SSC" || detectedExamType === "SSC Exams" || detectedExamType === "RRB" || detectedExamType === "RRB & Railways") {
        const total = rawQuestions.length;
        const size = Math.floor(total / 4);
        sectionMap = {
          "Quantitative Aptitude": rawQuestions.slice(0, size),
          "General Intelligence & Reasoning": rawQuestions.slice(size, size * 2),
          "English Comprehension": rawQuestions.slice(size * 2, size * 3),
          "General Awareness": rawQuestions.slice(size * 3)
        };
      } else {
        // APPSC / UPSC / Default: single unified section
        sectionMap = {
          "General Studies & Mental Ability": rawQuestions
        };
      }
    }

    // Clean empty sections and perform Fisher-Yates Shuffling within each section
    const finalizedSections = {};
    Object.keys(sectionMap).forEach(secName => {
      const questionsList = [...sectionMap[secName]];
      if (questionsList.length > 0) {
        // Fisher-Yates shuffle
        for (let i = questionsList.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [questionsList[i], questionsList[j]] = [questionsList[j], questionsList[i]];
        }
        finalizedSections[secName] = questionsList;
      }
    });

    setSections(finalizedSections);
    
    // Set initial active section
    const secNames = Object.keys(finalizedSections);
    if (secNames.length > 0) {
      setActiveSection(secNames[0]);
      setCurrentQuestionIdx(0);
      
      // Mark first question of first section as visited
      const firstQNum = finalizedSections[secNames[0]][0].question_number;
      setQuestionStatus(prev => ({ ...prev, [firstQNum]: prev[firstQNum] || "not-answered" }));
    }

    // Timer and Section lock configurations
    axios.get(`${BACKEND_URL}/api/exam-profiles/${detectedExamType}`)
      .then(res => {
        const profile = res.data;
        setExamProfile(profile);
        if (profile.timer_type === "sectional") {
          setTimeLimitType("sectional");
          setCurrentTimeLeft(profile.section_time || 20 * 60);
        } else if (profile.timer_type === "integrated") {
          setTimeLimitType("integrated");
          setCurrentTimeLeft(profile.total_time || 60 * 60);
        } else {
          // fallback
          if (detectedExamType === "Banking" || detectedExamType === "Bank & Insurance") {
            setTimeLimitType("sectional");
            setCurrentTimeLeft(20 * 60);
          } else {
            setTimeLimitType("integrated");
            setCurrentTimeLeft(120 * 60);
          }
        }
      })
      .catch(err => {
        console.error("Failed to load exam profile, falling back:", err);
        if (detectedExamType === "Banking" || detectedExamType === "Bank & Insurance" || detectedExamType === "SSC" || detectedExamType === "RRB" || detectedExamType === "NEET / JEE") {
          setTimeLimitType("sectional");
          setCurrentTimeLeft(getSectionTimeLimit(detectedExamType));
        } else {
          setTimeLimitType("integrated");
          setCurrentTimeLeft(150 * 60); // 150 mins
        }
      });

  }, [mockData]);

  // --- Countdown Clock Tick Timer ---
  useEffect(() => {
    if (!examStarted || examSubmitted) return;

    const timer = setInterval(() => {
      setCurrentTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [examStarted, examSubmitted, activeSection, timeLimitType]);

  // Track Fullscreen status change
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      // Trigger warning if user exits fullscreen during active test
      if (examStarted && !examSubmitted && !document.fullscreenElement) {
        triggerCheatingWarning();
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [examStarted, examSubmitted]);

  // --- Cheating Prevention (Visibility & Focus) ---
  useEffect(() => {
    if (!examStarted || examSubmitted) return;

    const handleVisibility = () => {
      if (document.hidden) triggerCheatingWarning();
    };
    const handleBlur = () => {
      triggerCheatingWarning();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [examStarted, examSubmitted]);

  // --- Security Listeners (Right Click, Copy-Paste, Hotkeys) ---
  useEffect(() => {
    if (!examStarted || examSubmitted) return;

    const blockContextMenu = (e) => e.preventDefault();
    const blockCopyPaste = (e) => e.preventDefault();
    const blockRefresh = (e) => {
      // F5 (116), Ctrl+R (82)
      if (e.keyCode === 116 || (e.ctrlKey && e.keyCode === 82)) {
        e.preventDefault();
        alert("Action restricted: Reloading pages is disabled during the exam!");
      }
    };

    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("copy", blockCopyPaste);
    document.addEventListener("paste", blockCopyPaste);
    document.addEventListener("keydown", blockRefresh);

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("copy", blockCopyPaste);
      document.removeEventListener("paste", blockCopyPaste);
      document.removeEventListener("keydown", blockRefresh);
    };
  }, [examStarted, examSubmitted]);

  // --- Navigation & Core Action Handlers ---
  const startExam = () => {
    const docEl = document.documentElement;
    if (docEl.requestFullscreen) {
      docEl.requestFullscreen().catch(() => {});
    }
    setExamStarted(true);
    setIsFullscreen(true);
  };

  const handleTimeOut = () => {
    if (timeLimitType === "sectional") {
      const sectionNames = Object.keys(sections);
      const currentSecIdx = sectionNames.indexOf(activeSection);
      if (currentSecIdx < sectionNames.length - 1) {
        const nextSec = sectionNames[currentSecIdx + 1];
        setLockedSections(prev => new Set([...prev, activeSection]));
        setActiveSection(nextSec);
        setCurrentQuestionIdx(0);
        setCurrentTimeLeft(getSectionTimeLimit(examType)); // reset sectional timer
        // Make sure first question of next section is visited
        const nextQNum = sections[nextSec][0].question_number;
        setQuestionStatus(prev => ({ ...prev, [nextQNum]: prev[nextQNum] || "not-answered" }));
        alert(`Time's up for ${activeSection}! Moving to next section: ${nextSec}`);
      } else {
        alert("Total exam time expired. Submitting your response...");
        submitExam();
      }
    } else {
      alert("Exam time expired. Submitting your response...");
      submitExam();
    }
  };

  const triggerCheatingWarning = () => {
    setWarningsCount(prev => {
      const nextCount = prev + 1;
      if (nextCount >= 3) {
        alert("Maximum warning limit reached due to focus loss/escape. Submitting test automatically...");
        submitExam();
      } else {
        setShowWarningModal(true);
      }
      return nextCount;
    });
  };

  const selectOption = (optionId) => {
    const currentQ = sections[activeSection][currentQuestionIdx];
    setAnswers(prev => ({ ...prev, [currentQ.question_number]: optionId }));
  };

  const handleClearResponse = () => {
    const currentQ = sections[activeSection][currentQuestionIdx];
    setAnswers(prev => {
      const copy = { ...prev };
      delete copy[currentQ.question_number];
      return copy;
    });
    setQuestionStatus(prev => ({ ...prev, [currentQ.question_number]: "not-answered" }));
  };

  const handleMarkForReview = () => {
    const currentQ = sections[activeSection][currentQuestionIdx];
    setQuestionStatus(prev => ({ ...prev, [currentQ.question_number]: "marked-review" }));
    advanceQuestion();
  };

  const handleSaveAndNext = () => {
    const currentQ = sections[activeSection][currentQuestionIdx];
    const isAnswered = !!answers[currentQ.question_number];
    setQuestionStatus(prev => ({ 
      ...prev, 
      [currentQ.question_number]: isAnswered ? "answered" : "not-answered" 
    }));
    advanceQuestion();
  };

  const advanceQuestion = () => {
    const activeQs = sections[activeSection] || [];
    if (currentQuestionIdx < activeQs.length - 1) {
      const nextIdx = currentQuestionIdx + 1;
      setCurrentQuestionIdx(nextIdx);
      // Mark next question as visited
      const nextQNum = activeQs[nextIdx].question_number;
      setQuestionStatus(prev => ({ ...prev, [nextQNum]: prev[nextQNum] || "not-answered" }));
    } else {
      // Reached the end of active section. If not Banking, allow wrapping to next section
      if (timeLimitType !== "sectional") {
        const secNames = Object.keys(sections);
        const currentSecIdx = secNames.indexOf(activeSection);
        if (currentSecIdx < secNames.length - 1) {
          const nextSec = secNames[currentSecIdx + 1];
          setActiveSection(nextSec);
          setCurrentQuestionIdx(0);
          const nextQNum = sections[nextSec][0].question_number;
          setQuestionStatus(prev => ({ ...prev, [nextQNum]: prev[nextQNum] || "not-answered" }));
        } else {
          alert("You have reached the end of the exam. You can submit now.");
        }
      } else {
        alert("End of section reached. Wait for sectional timer or select previous questions in this section.");
      }
    }
  };

  const jumpToQuestion = (idx) => {
    const activeQs = sections[activeSection] || [];
    if (idx >= 0 && idx < activeQs.length) {
      setCurrentQuestionIdx(idx);
      const qNum = activeQs[idx].question_number;
      setQuestionStatus(prev => ({ ...prev, [qNum]: prev[qNum] || "not-answered" }));
    }
  };

  const handleSectionClick = (secName) => {
    if (timeLimitType === "sectional") return; // Banking: manual section switching blocked
    setActiveSection(secName);
    setCurrentQuestionIdx(0);
    const qNum = sections[secName][0].question_number;
    setQuestionStatus(prev => ({ ...prev, [qNum]: prev[qNum] || "not-answered" }));
  };

  // --- Grading & Submission ---
  const submitExam = async () => {
    if (examSubmitted) return;
    setExamSubmitted(true);

    // Exit Fullscreen
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    // Grade Responses
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;
    const responseBundle = [];

    Object.keys(sections).forEach(secName => {
      sections[secName].forEach(q => {
        const qNum = q.question_number;
        const selected = answers[qNum] || "";
        const correct = q.correct_answer || "";
        const status = questionStatus[qNum] || "not-visited";

        if (!selected) {
          unattemptedCount++;
        } else if (selected.toUpperCase() === correct.toUpperCase()) {
          correctCount++;
        } else {
          incorrectCount++;
        }

        responseBundle.push({
          question_number: qNum,
          selected_option: selected,
          status: status
        });
      });
    });

    const negPenalty = Math.abs(examProfile && examProfile.negative_marking !== undefined ? examProfile.negative_marking : 0.25);
    const rawScore = correctCount * 1.0 - incorrectCount * negPenalty;
    const finalScore = parseFloat(rawScore.toFixed(2));
    const accuracyPct = correctCount + incorrectCount > 0 
      ? parseFloat(((correctCount / (correctCount + incorrectCount)) * 100).toFixed(1)) 
      : 0;

    const payload = {
      user_email: user?.email || "candidate@test.com",
      exam_type: examType,
      sub_type: subType,
      score: finalScore,
      accuracy: accuracyPct,
      timeSpent: 60, // default placeholder
      details: {
        correct: correctCount,
        incorrect: incorrectCount,
        unattempted: unattemptedCount
      },
      responses: responseBundle
    };

    try {
      const res = await fetch(`${BACKEND_URL}/api/exam/submit-response`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      console.log("[MockTestScreen] Submitted exam:", data);
    } catch (err) {
      console.error("[MockTestScreen] Failed to submit responses to server:", err);
    }

    if (onSubmit) {
      onSubmit(payload);
    }
  };

  // --- Helper calculations for display ---
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Tally current active section status counts
  const getSummaryCounts = () => {
    let answered = 0;
    let marked = 0;
    let notAnswered = 0;
    let notVisited = 0;

    const activeQs = sections[activeSection] || [];
    activeQs.forEach(q => {
      const status = questionStatus[q.question_number] || "not-visited";
      if (status === "answered") answered++;
      else if (status === "marked-review") marked++;
      else if (status === "not-answered") notAnswered++;
      else notVisited++;
    });

    return { answered, marked, notAnswered, notVisited };
  };

  // Check if sections have loaded
  const activeQuestions = sections[activeSection] || [];
  const currentQuestion = activeQuestions[currentQuestionIdx] || null;

  // --- EMPTY STATE DETECTION & RENDER (No Data Screen) ---
  const questionsList = mockData?.questions || [];
  if (questionsList.length === 0) {
    return (
      <div className="fixed inset-0 z-[99999] min-h-screen bg-[#f4f6f9] flex items-center justify-center p-6 text-slate-800 font-sans select-none">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-xl animate-fade-in">
          <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-amber-200">
            <AlertTriangle size={32} />
          </div>
          <h1 className="text-xl font-bold font-sora text-slate-900 mb-2">No Test Material Available</h1>
          <p className="text-slate-500 text-sm leading-relaxed mb-6">
            This mock test is currently being prepared. Questions will be live once the administrator uploads the exam papers for this course. Please check back later!
          </p>
          <button 
            onClick={() => {
              if (onSubmit) onSubmit(null);
            }}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl text-white text-sm font-bold transition-all shadow-md font-sora"
          >
            Go Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // --- RENDER 1: Pre-Exam Instruction Screen (Ivory Theme) ---
  if (!examStarted) {
    return (
      <div className="fixed inset-0 z-[99999] min-h-screen bg-[#f4f6f9] flex items-center justify-center p-6 text-slate-800 font-sans select-none">
        <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-xl p-8 shadow-xl animate-fade-in">
          <div className="flex items-center gap-3 border-b border-slate-200 pb-5 mb-6">
            <span className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
              <Clock size={28} />
            </span>
            <div>
              <h1 className="text-2xl font-bold font-sora text-slate-900">Computer Based Test (CBT) Instructions</h1>
              <p className="text-slate-500 text-xs mt-1">Category: {examType} ({subType})</p>
            </div>
          </div>

          <div className="space-y-4 text-sm text-slate-600 leading-relaxed overflow-y-auto max-h-[350px] pr-2">
            <h3 className="text-slate-900 font-bold">General Instructions:</h3>
            <p>1. The clock will be set at the server. The countdown timer in the top right corner of screen will display the remaining time available for you to complete the examination.</p>
            
            {examType === "Banking" ? (
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-800">
                <strong>⚠️ Strict Sectional Locking Active (IBPS Pattern):</strong>
                <p className="mt-1">You will have exactly 20 minutes to complete each section. Manual switching between sections is disabled. When the sectional timer hits 00:00, the section will lock automatically and advance to the next. You cannot return to previous sections.</p>
              </div>
            ) : (
              <p>2. You can navigate between any sections and change responses at any point before the overall timer runs out.</p>
            )}

            <h3 className="text-slate-900 font-bold mt-4">Keyboard & Mouse Controls:</h3>
            <p>3. Do not attempt to refresh (F5 / Ctrl+R) or change tabs, as doing so will trigger security alerts and may auto-submit your test.</p>
            <p>4. Right-clicks, text copy-paste, and window switching are strictly disabled.</p>

            <h3 className="text-slate-900 font-bold mt-4">Palette Legend:</h3>
            <div className="grid grid-cols-2 gap-3 mt-2 text-slate-700">
              <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-md bg-slate-200 border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">0</span> Not Visited</div>
              <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-md bg-[#e53e3e] text-white flex items-center justify-center text-xs font-bold">0</span> Visited & Skipped</div>
              <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-md bg-[#2ca85a] text-white flex items-center justify-center text-xs font-bold">0</span> Answered & Saved</div>
              <div className="flex items-center gap-2"><span className="w-5 h-5 rounded-md bg-[#7c3aed] text-white flex items-center justify-center text-xs font-bold">0</span> Marked for Review</div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6 mt-6 flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
              <input type="checkbox" required className="rounded accent-blue-600" defaultChecked />
              I declare that I have read and understood all instructions.
            </label>
            <button 
              onClick={startExam}
              className="px-6 py-2.5 bg-[#1e3a8a] hover:bg-[#152a65] rounded-lg text-white text-sm font-bold transition-all shadow-md"
            >
              Agree & Start Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- RENDER 2: Post-Exam Submission Screen (Ivory Theme) ---
  if (examSubmitted) {
    return (
      <div className="fixed inset-0 z-[99999] min-h-screen bg-[#f4f6f9] overflow-y-auto p-6 flex justify-center items-start select-none">
        <ResultCard 
          questions={mockData.questions}
          answers={answers}
          onGoBack={() => window.location.reload()}
          examType={examType}
          subType={subType}
        />
      </div>
    );
  }

  const { answered, marked, notAnswered, notVisited } = getSummaryCounts();
  const isTimeCritical = currentTimeLeft <= 300; // less than 5 minutes

  // --- RENDER 3: Computerized Examination interface (Ivory White Theme) ---
  return (
    <div className="fixed inset-0 z-[99999] min-h-screen bg-[#f4f6f9] text-slate-800 select-none flex flex-col font-sans h-screen overflow-hidden animate-fade-in">
      
      {/* TOP BAR: Title, tabs, and timer (Navy blue / TCS Style header) */}
      <header className="bg-[#1e3a8a] border-b border-blue-900 px-6 py-4 flex items-center justify-between shadow-md shrink-0">
        <div className="flex items-center gap-4">
          <div className="px-3 py-1.5 bg-white/10 border border-white/20 text-white rounded-lg font-bold text-xs uppercase tracking-wider font-sora">
            CBT Engine
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">{examType} Competitive Mock Test</h1>
            <p className="text-blue-200 text-xs">{subType} Pattern Module</p>
          </div>
        </div>

        {/* Section tabs switcher (hide if APPSC or UPSC) */}
        {examType !== "APPSC Groups" && examType !== "UPSC" && (
          <div className="flex items-center bg-blue-950/60 p-1 rounded-lg border border-blue-800">
            {Object.keys(sections).map((secName, index) => {
              const isLocked = lockedSections.has(secName);
              const isActive = activeSection === secName;
              return (
                <button
                  key={index}
                  onClick={() => handleSectionClick(secName)}
                  disabled={timeLimitType === "sectional" && !isActive}
                  className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-white text-blue-900 shadow-md"
                      : "text-blue-100 hover:text-white"
                  } ${(timeLimitType === "sectional" && !isActive) ? "cursor-not-allowed opacity-50" : ""}`}
                >
                  {timeLimitType === "sectional" && !isActive ? (
                    <Lock size={12} className="text-blue-300" />
                  ) : isActive ? (
                    <Unlock size={12} className="text-blue-950" />
                  ) : null}
                  {secName}
                </button>
              );
            })}
          </div>
        )}

        {/* Countdown Timer and Submit */}
        <div className="flex items-center gap-4">
          <div className={`flex items-center gap-2 border px-4 py-2 rounded-lg font-mono font-bold text-lg tracking-wider ${
            isTimeCritical 
              ? "bg-red-500/10 border-red-500 text-red-500 animate-pulse" 
              : "bg-blue-950 border-blue-800 text-emerald-400"
          }`}>
            <Clock size={18} />
            <span>{formatTime(currentTimeLeft)}</span>
          </div>

          <button 
            onClick={submitExam}
            className="flex items-center gap-1.5 px-5 py-2 bg-[#e53e3e] hover:bg-[#c53030] active:bg-[#9b2c2c] rounded-lg text-white font-bold text-sm transition-all shadow-md"
          >
            <Send size={14} /> Submit Exam
          </button>
        </div>
      </header>

      {/* DUAL-PANEL DASHBOARD LAYOUT */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* LEFT PANEL (65% width): Active question pane (Ivory White style) */}
        <div className="w-[65%] flex flex-col border-r border-slate-200 bg-white">
          
          <div className="px-8 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
            <h2 className="text-sm font-bold text-slate-700 font-sora">
              Question No. {currentQuestionIdx + 1}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-semibold text-blue-700">Marks: +1.0</span>
              <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-semibold text-red-700">Negative: -0.25</span>
            </div>
          </div>

          {/* Active Question Box */}
          <div className="flex-1 overflow-y-auto px-10 py-8 space-y-6">
            {currentQuestion ? (
              <>
                {/* Clean question text rendering with LaTeX */}
                <div className="text-slate-900 text-base leading-relaxed font-semibold">
                  {renderLaTeX(currentQuestion.question_text)}
                </div>

                {/* 4 Interactive option radio buttons */}
                <div className="space-y-3.5 pt-4">
                  {currentQuestion.options && currentQuestion.options.map((opt, oidx) => {
                    let optId = "";
                    let optText = "";
                    if (typeof opt === 'object' && opt !== null) {
                      optId = opt.id || ["A", "B", "C", "D", "E"][oidx];
                      optText = opt.text || "";
                    } else {
                      optId = ["A", "B", "C", "D", "E"][oidx];
                      optText = String(opt);
                    }
                    const isSelected = answers[currentQuestion.question_number] === optId;
                    return (
                      <label 
                        key={optId}
                        onClick={() => selectOption(optId)}
                        className={`flex items-start gap-4 p-4 rounded-xl border transition-all cursor-pointer select-none ${
                          isSelected 
                            ? "bg-blue-50 border-blue-500 shadow-sm text-slate-900 font-bold" 
                            : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700"
                        }`}
                      >
                        <div className="pt-0.5">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected 
                              ? "border-blue-500 bg-blue-600" 
                              : "border-slate-300 bg-white"
                          }`}>
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </div>
                        <div className="text-sm font-medium leading-relaxed">
                          <span className="font-bold text-slate-500 mr-2">{optId}.</span>
                          {renderLaTeX(optText)}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">
                <HelpCircle className="animate-spin mr-2" /> Loading active question pool...
              </div>
            )}
          </div>

          {/* Bottom control footer */}
          <div className="px-8 py-5 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
            <div className="flex gap-3">
              <button 
                onClick={handleMarkForReview}
                disabled={!currentQuestion || !answers[currentQuestion?.question_number]}
                className="px-5 py-2.5 bg-white border border-[#7c3aed]/40 text-[#7c3aed] hover:bg-[#7c3aed]/5 rounded-lg text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Mark for Review & Next
              </button>
              <button 
                onClick={handleClearResponse}
                disabled={!currentQuestion || !answers[currentQuestion?.question_number]}
                className="px-5 py-2.5 bg-white border border-slate-350 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all"
              >
                Clear Response
              </button>
            </div>
            
            <button 
              onClick={handleSaveAndNext}
              disabled={!currentQuestion || !answers[currentQuestion?.question_number]}
              className="px-6 py-2.5 bg-[#2ca85a] hover:bg-[#238c4a] active:bg-[#1a6d38] text-white rounded-lg text-xs font-bold transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save & Next
            </button>
          </div>
        </div>

        {/* RIGHT PANEL (35% width): Candidate details & palette (Government exam style blue-gray) */}
        <div className="w-[35%] bg-[#edf2f7] border-l border-slate-200 p-6 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-6">
            
            {/* Candidate Block with profile placeholder and Roll Number */}
            <div className="flex items-center gap-4 bg-white p-4 border border-slate-200 rounded-xl shadow-sm">
              <div className="shrink-0">
                <svg className="w-12 h-12 text-slate-400 bg-slate-100 p-1.5 rounded-full border border-slate-200" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div className="overflow-hidden">
                <h4 className="text-slate-800 font-bold text-sm tracking-tight truncate">Candidate</h4>
                <p className="text-slate-600 text-xs mt-0.5">Roll No: 2026-CBT-9901</p>
                <p className="text-slate-500 text-[10px] mt-0.5 truncate">{user?.email || "candidate@test.com"}</p>
              </div>
            </div>

            {/* Live Tally Badges */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#2ca85a]/10 border border-[#2ca85a]/20 text-[#2ca85a] p-2.5 rounded-lg flex items-center gap-2 font-bold justify-between shadow-sm">
                <span>🟢 Answered:</span> <span>{answered}</span>
              </div>
              <div className="bg-[#e53e3e]/10 border border-[#e53e3e]/20 text-[#e53e3e] p-2.5 rounded-lg flex items-center gap-2 font-bold justify-between shadow-sm">
                <span>🔴 Skipped:</span> <span>{notAnswered}</span>
              </div>
              <div className="bg-[#7c3aed]/10 border border-[#7c3aed]/20 text-[#7c3aed] p-2.5 rounded-lg flex items-center gap-2 font-bold justify-between shadow-sm">
                <span>🟣 Review:</span> <span>{marked}</span>
              </div>
              <div className="bg-slate-200 border border-slate-350 text-slate-600 p-2.5 rounded-lg flex items-center gap-2 font-bold justify-between shadow-sm">
                <span>⚪ Unvisited:</span> <span>{notVisited}</span>
              </div>
            </div>

            {/* Interactive Palette Grid mapping current active section */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm">
              <h3 className="text-xs font-bold text-slate-800 font-sora mb-3 border-b border-slate-100 pb-2">
                Question Palette: {activeSection}
              </h3>
              
              <div className="grid grid-cols-5 gap-2 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                {activeQuestions.map((q, idx) => {
                  const status = questionStatus[q.question_number] || "not-visited";
                  const isCurrent = currentQuestionIdx === idx;
                  
                  let bgClass = "bg-slate-200 hover:bg-slate-300 text-slate-700 border-slate-300";
                  if (status === "answered") {
                    bgClass = "bg-[#2ca85a] hover:bg-[#238c4a] text-white border-[#2ca85a]";
                  } else if (status === "marked-review") {
                    bgClass = "bg-[#7c3aed] hover:bg-[#6d28d9] text-white border-[#7c3aed]";
                  } else if (status === "not-answered") {
                    bgClass = "bg-[#e53e3e] hover:bg-[#c53030] text-white border-[#e53e3e]";
                  }

                  return (
                    <button
                      key={q.question_number}
                      onClick={() => {
                        if (idx <= currentQuestionIdx) {
                          jumpToQuestion(idx);
                        }
                      }}
                      disabled={idx > currentQuestionIdx}
                      className={`w-10 h-10 rounded-lg text-xs font-bold flex items-center justify-center transition-all border ${bgClass} ${
                        isCurrent ? "ring-2 ring-blue-500 border-blue-400 scale-[1.05]" : ""
                      } ${idx > currentQuestionIdx ? "opacity-35 cursor-not-allowed" : ""}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          <div className="mt-6 border-t border-slate-250 pt-5 text-center text-[10px] text-slate-500 leading-normal">
            ⚙️ Exam Session ID: {user?.id || "Session-12A"} &bull; {examType} Module Version 2.4.2 <br />
            &copy; 2026 KR Institute of Learning. All Rights Reserved.
          </div>
        </div>

      </div>

      {/* Cheating Warning Modal */}
      {showWarningModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in select-none">
          <div className="max-w-md w-full bg-white border border-red-200 rounded-xl p-7 text-center shadow-2xl">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-200">
              <AlertTriangle size={32} />
            </div>
            <h2 className="text-xl font-bold text-red-600 font-sora mb-2">Security Warning!</h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-5">
              Focus loss or screen tab switching detected! Changing tabs or exiting fullscreen mode is strictly prohibited. 
            </p>
            
            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 mb-6 text-sm text-slate-500">
              Warnings Triggered: <strong className="text-red-650 font-bold">{warningsCount} / 3</strong> <br />
              <span className="text-xs text-slate-400">At 3 warnings, your exam will be automatically locked and submitted.</span>
            </div>

            <button 
              onClick={() => {
                setShowWarningModal(false);
                const docEl = document.documentElement;
                if (docEl.requestFullscreen && !document.fullscreenElement) {
                  docEl.requestFullscreen().catch(() => {});
                }
              }}
              className="w-full py-2.5 bg-red-600 hover:bg-red-500 active:bg-red-700 rounded-lg text-white text-sm font-bold transition-all shadow-md"
            >
              Resume Test & Restore Fullscreen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
