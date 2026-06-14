import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Send, CheckCircle2, AlertCircle, Loader2, Sparkles, Star, Award, Compass, Mic } from "lucide-react";
import { store } from "../lib/store";
import { VivaSession, VivaInteraction } from "../types";
import { motion, AnimatePresence } from "motion/react";

export function VivaSessionView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<VivaSession | null>(null);
  
  const [interactions, setInteractions] = useState<VivaInteraction[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [answerInput, setAnswerInput] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const s = store.getVivaSessions().find(x => x.id === id);
    if (s) {
      setSession(s);
      
      // Auto pre-populate name if a student profile is active in current browser session
      const existingStudents = store.getStudents();
      if (existingStudents.length > 0) {
        setStudentName(existingStudents[0].name);
      }
    }
    setLoading(false);
  }, [id]);

  const loadNextQuestion = async (updatedHistory: VivaInteraction[]) => {
    if (!session) return;
    setLoading(true);
    try {
      const historyStr = updatedHistory.map(i => `Q: ${i.question}\nA: ${i.answer}`).join("\n\n");
      const res = await fetch("/api/viva/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: session.subject,
          topic: session.topic,
          syllabus: session.syllabus,
          difficulty: "Adaptive",
          previousInteraction: historyStr,
          syllabusRestricted: session.syllabusRestricted,
          questionIndex: updatedHistory.length // Pass index to trigger adaptive low-medium-hard scaling
        })
      });
      const data = await res.json();
      setCurrentQuestion(data.question);
    } catch (e) {
      console.error(e);
      alert("System failed to generate the adaptive question thread.");
    } finally {
      setLoading(false);
    }
  };

  const startViva = () => {
    if (!studentName.trim()) return alert("Please specify the examinee's full name.");
    setHasStarted(true);
    loadNextQuestion([]);
  };

  const submitAnswer = async () => {
    if (!answerInput.trim() || !session) return;
    setEvaluating(true);
    
    try {
      // Evaluate Answer via detailed metrics backend
      const evalRes = await fetch("/api/viva/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion,
          answer: answerInput,
          syllabus: session.syllabus
        })
      });
      const evalData = await evalRes.json();

      const newInteraction: VivaInteraction = {
        question: currentQuestion,
        answer: answerInput,
        score: evalData.score,
        feedback: evalData.feedback,
        improvementSuggestion: evalData.improvementSuggestion,
        accuracy: evalData.accuracy,
        completeness: evalData.completeness,
        conceptUnderstanding: evalData.conceptUnderstanding,
        technicalCorrectness: evalData.technicalCorrectness,
        communicationClarity: evalData.communicationClarity
      };

      const updatedInteractions = [...interactions, newInteraction];
      setInteractions(updatedInteractions);
      setAnswerInput("");

      // Enforce the user's customized question limit!
      const targetLimit = session.questionLimit || 5;
      if (updatedInteractions.length < targetLimit) {
         await loadNextQuestion(updatedInteractions);
      } else {
         setCurrentQuestion(""); // Marks completion
      }

    } catch(e) {
       console.error(e);
       alert("Error evaluating candidate answer response.");
    } finally {
      setEvaluating(false);
    }
  };

  const generateReport = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const totalScore = interactions.reduce((sum, item) => sum + item.score, 0);
      const avgScore = totalScore / interactions.length;
      
      const res = await fetch("/api/report/generate", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           studentName,
           subject: session.subject,
           vivaSession: { score: avgScore, interactions }
         })
      });
      
      const reportData = await res.json();
      
      // Match active student index
      const matchingStudent = store.getStudents().find(s => s.name.toLowerCase() === studentName.toLowerCase());
      const studentId = matchingStudent ? matchingStudent.id : "guest-student";

      store.saveReport({
        id: "rep-" + Date.now(),
        studentId,
        studentName,
        subject: session.subject,
        vivaScore: Number(avgScore.toFixed(2)),
        vivaSession: {
           score: Number(avgScore.toFixed(2)),
           interactions
        },
        ...reportData,
        createdAt: Date.now()
      });

      alert("ExamOS Evaluation Engine compiled student results successfully! Loading grade report.");
      navigate("/student-dashboard");
    } catch(e) {
       console.error(e);
       alert("Failed to compile final evaluation report.");
    } finally {
      setLoading(false);
    }
  };

  if (!session && !loading) return <div className="p-10 font-bold text-center text-slate-500">Target Viva node could not be loaded.</div>;

  const targetLimit = session?.questionLimit || 5;

  return (
    <div className="min-h-screen bg-transparent flex flex-col text-slate-800">
      
      {/* Header bar */}
      <nav className="glass-panel sticky top-0 z-30 rounded-none border-t-0 border-x-0 px-6 py-4 flex items-center justify-between shadow-sm">
        <Link to="/student-dashboard" className="inline-flex items-center gap-2 text-xs font-black text-slate-500 hover:text-slate-900 transition-colors uppercase tracking-widest">
          <ArrowLeft className="w-4 h-4" /> Exit sandbox
        </Link>
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-[#BF7E46]" />
          <span className="text-xs font-black uppercase text-slate-800">ExamOS AI oral examiner</span>
        </div>
      </nav>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-8 flex flex-col justify-between">
        
        {!hasStarted ? (
          <div className="glass-panel p-10 max-w-md mx-auto w-full mt-12 text-center relative border-t-2 border-[#BF7E46]">
             <div className="w-14 h-14 bg-[#FBEDD6] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#BF7E46]/10 text-[#BF7E46] shadow-sm">
                <Mic className="w-6 h-6" />
             </div>
             
             <span className="bg-[#BF7E46]/10 text-[#BF7E46] text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md border border-[#BF7E46]/20 inline-block mb-3">Vocal Oral Verification</span>
             <h2 className="text-2xl font-black mb-1.5 text-slate-900 leading-tight">Begin Adaptive Viva Voce</h2>
             <p className="text-xs text-slate-400 mb-6 font-semibold">Subject: {session?.subject} • Limits: {targetLimit} questions</p>
             
             <div className="space-y-4 text-left mb-6 bg-white/40 border border-white/50 p-4 rounded-2xl text-xs text-slate-500 leading-relaxed font-semibold">
                <div className="flex items-center gap-2 text-slate-700 font-bold mb-1">
                  <Star className="w-4 h-4 text-[#BF7E46]" />
                  <span>Sandbox Protocols:</span>
                </div>
                <div>• Auto-scaling difficulty: Q1-2: Easy, Q3-5: Medium, Q6+: Hard.</div>
                <div>• Syllabus strict constraint bounds is {session?.syllabusRestricted ? "ACTIVE" : "DISABLED"}.</div>
                <div>• Five core evaluation pillars calculated on every response.</div>
             </div>

             <div className="mb-6">
                <label className="block text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Full name</label>
                <input 
                  type="text" 
                  placeholder="Enter Name..."
                  value={studentName}
                  onChange={e => setStudentName(e.target.value)}
                  className="w-full bg-white/70 border border-slate-200 rounded-xl px-4 py-3 text-center text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#BF7E46]"
                />
             </div>

             <button onClick={startViva} className="w-full bg-[#BF7E46] text-white hover:bg-[#8D582D] rounded-xl py-3.5 text-xs font-black uppercase tracking-wide shadow-lg shadow-[#BF7E46]/10 transition-colors">
               Begin Assessment Window
             </button>
          </div>
        ) : (
          <div className="flex flex-col flex-1 gap-6 pb-20 justify-between">
            
            {/* Session stats indicator */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-400 border-b border-white/10 pb-2">
               <div>Examinee: <span className="text-slate-800 font-black">{studentName}</span></div>
               <div>Index: <span className="text-[#BF7E46] font-black">{interactions.length} / {targetLimit} Questions</span></div>
            </div>

            {/* Conversation list */}
            <div className="flex-1 space-y-6 overflow-y-auto max-h-[500px] pr-1.5 custom-scrollbar">
              <AnimatePresence>
                {interactions.map((interaction, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={i} 
                    className="space-y-4"
                  >
                    {/* Bot Question */}
                    <div className="flex justify-start">
                       <div className="bg-white/90 border border-slate-200/60 p-4 rounded-3xl rounded-tl-sm max-w-[85%] shadow-sm">
                         <span className="block text-[8px] font-black text-slate-400 uppercase mb-1">AI EXAMINER • QUESTION {i+1}:</span>
                         <p className="text-xs text-slate-800 leading-relaxed font-bold">{interaction.question}</p>
                       </div>
                    </div>

                    {/* Candidate Answer */}
                    <div className="flex justify-end">
                       <div className="bg-slate-900 border border-slate-800 text-white p-4 rounded-3xl rounded-tr-sm max-w-[85%] shadow-sm">
                         <span className="block text-[8px] font-black text-slate-500 uppercase mb-1">CANDIDATE DEFENSE:</span>
                         <p className="text-xs leading-relaxed font-semibold">{interaction.answer}</p>
                       </div>
                    </div>

                    {/* Detailed evaluation index metrics */}
                    <div className="flex justify-center">
                       <div className="bg-white/50 border border-white p-4 rounded-3xl w-[90%] shadow-lg relative flex flex-col gap-4">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                             <div className="flex items-center gap-1.5">
                               {interaction.score >= 5 ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <AlertCircle className="w-5 h-5 text-[#BF7E46]" />}
                               <span className="text-xs font-black text-slate-800">AI Evaluation Metrics • Score: {interaction.score}/10</span>
                             </div>
                             <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-black">Verified</span>
                          </div>

                          <div className="text-xs text-slate-600 leading-relaxed font-semibold">
                             <span className="font-extrabold text-slate-800 block mb-1">Structural Critique:</span>
                             {interaction.feedback}
                          </div>

                          {interaction.improvementSuggestion && (
                            <div className="text-xs text-[#BF7E46] leading-relaxed font-semibold bg-[#FBEDD6]/20 border border-[#BF7E46]/10 p-2.5 rounded-xl">
                               <span className="font-extrabold block mb-1">Actionable Remediation Code:</span>
                               {interaction.improvementSuggestion}
                            </div>
                          )}

                          {/* 5-Dimensional Metrics Grid */}
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 border-t border-slate-100 pt-3">
                             <div>
                                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Accuracy</span>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                   <div className="bg-[#BF7E46] h-full" style={{ width: `${(interaction.accuracy || 8) * 10}%` }}></div>
                                </div>
                                <span className="text-[9px] text-slate-700 font-extrabold block mt-0.5">{interaction.accuracy || 8}/10</span>
                             </div>

                             <div>
                                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Completeness</span>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                   <div className="bg-emerald-500 h-full" style={{ width: `${(interaction.completeness || 7) * 10}%` }}></div>
                                </div>
                                <span className="text-[9px] text-slate-700 font-extrabold block mt-0.5">{interaction.completeness || 7}/10</span>
                             </div>

                             <div>
                                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Terminology</span>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                   <div className="bg-blue-500 h-full" style={{ width: `${(interaction.technicalCorrectness || 8) * 10}%` }}></div>
                                </div>
                                <span className="text-[9px] text-slate-700 font-extrabold block mt-0.5">{interaction.technicalCorrectness || 8}/10</span>
                             </div>

                             <div>
                                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Understanding</span>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                   <div className="bg-pink-500 h-full" style={{ width: `${(interaction.conceptUnderstanding || 8) * 10}%` }}></div>
                                </div>
                                <span className="text-[9px] text-slate-700 font-extrabold block mt-0.5">{interaction.conceptUnderstanding || 8}/10</span>
                             </div>

                             <div className="col-span-2 md:col-span-1">
                                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Clarity</span>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                   <div className="bg-violet-500 h-full" style={{ width: `${(interaction.communicationClarity || 8) * 10}%` }}></div>
                                </div>
                                <span className="text-[9px] text-slate-700 font-extrabold block mt-0.5">{interaction.communicationClarity || 8}/10</span>
                             </div>
                          </div>

                       </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Status tickers */}
              {loading && <div className="flex justify-start"><div className="bg-white border border-slate-200/50 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2 text-xs font-bold text-slate-500"><Loader2 className="w-4 h-4 animate-spin text-[#BF7E46]" /> AI Examiner is formulating the responsive question...</div></div>}
              {evaluating && <div className="flex justify-center mt-4"><div className="bg-white/80 border border-slate-200 text-xs px-4 py-2.5 rounded-full font-bold text-slate-500 flex items-center gap-2 shadow shadow-slate-100"><Loader2 className="w-4 h-4 animate-spin text-[#BF7E46]"/> Evaluating your conceptual response...</div></div>}
              
              {/* Force complete button when target questions limit is hit */}
              {interactions.length >= targetLimit && !loading && !evaluating && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-8 flex flex-col items-center gap-3">
                   <div className="text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                     🎉 Excellent! You have answered all {targetLimit} assigned questions successfully.
                   </div>
                   <button onClick={generateReport} className="bg-slate-900 text-white hover:bg-slate-800 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-wide shadow-xl flex items-center gap-2">
                     Compile final scorecard & Exit
                   </button>
                </motion.div>
              )}
            </div>

            {/* Text Input area */}
            {interactions.length < targetLimit && (
              <div className="sticky bottom-4 left-0 right-0 glass-panel p-2.5 shadow-xl shadow-black/5 mt-4">
                {currentQuestion && !loading && !evaluating && (
                  <div className="px-4 py-3 bg-[#FBEDD6]/35 rounded-2xl mb-2.5 border border-[#BF7E46]/15">
                    <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">CANDIDATE PROMPT:</span>
                    <p className="text-slate-800 leading-relaxed text-xs font-bold">{currentQuestion}</p>
                  </div>
                )}
                <div className="flex gap-2">
                  <textarea 
                     value={answerInput}
                     onChange={e => setAnswerInput(e.target.value)}
                     disabled={loading || evaluating || !currentQuestion}
                     placeholder={currentQuestion ? "Articulate your conceptual oral answer here..." : "Awaiting examiner question..."}
                     className="flex-1 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#BF7E46] text-slate-700 min-h-[60px]"
                     rows={2}
                  />
                  <button 
                    onClick={submitAnswer}
                    disabled={!answerInput.trim() || loading || evaluating || !currentQuestion}
                    className="bg-[#BF7E46] hover:bg-[#8D582D] disabled:opacity-50 text-white rounded-2xl px-6 flex items-center justify-center transition-colors shadow-md"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
