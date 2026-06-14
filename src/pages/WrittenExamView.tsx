import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Loader2, Send, ArrowLeft, Award, FileText } from "lucide-react";
import { store } from "../lib/store";
import { WrittenExam } from "../types";

export function WrittenExamView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState<WrittenExam | null>(null);
  const [studentName, setStudentName] = useState("");
  const [hasStarted, setHasStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    const e = store.getExams().find(x => x.id === id);
    if (e) {
      setExam(e);
      
      // Auto pre-populate name if classmate is registered in browser
      const existingStudents = store.getStudents();
      if (existingStudents.length > 0) {
        setStudentName(existingStudents[0].name);
      }
    }
  }, [id]);

  const startExam = () => {
    if (!studentName.trim()) return alert("Please specify the candidate's full name.");
    setHasStarted(true);
  };

  const handleAnswerChange = (qId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const submitExam = async () => {
    if (!exam) return;
    
    if (Object.keys(answers).length < exam.questions.length) {
       if(!window.confirm("You have unanswered questions on your examination slip. Submit anyway?")) return;
    }

    setEvaluating(true);

    const questionsAndAnswers = exam.questions.map(q => ({
      questionId: q.id,
      questionText: q.text,
      type: q.type,
      marks: q.marks,
      studentAnswer: answers[q.id] || "No answer provided"
    }));

    try {
      const evalRes = await fetch("/api/evaluate/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionsAndAnswers })
      });
      const evalData = await evalRes.json();

      // Generate report summary
      const reportRes = await fetch("/api/report/generate", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           studentName,
           subject: exam.title,
           vivaSession: null,
           writtenExam: {
              score: evalData.totalScore,
              maxScore: evalData.maxScore,
              evaluations: evalData.evaluations
           }
         })
      });
      
      const reportData = await reportRes.json();
      
      // Find matching student
      const matchingStudent = store.getStudents().find(s => s.name.toLowerCase() === studentName.toLowerCase());
      const studentId = matchingStudent ? matchingStudent.id : "guest-student";

      store.saveReport({
        id: "rep-" + Date.now(),
        studentId,
        studentName,
        subject: exam.title,
        examScore: evalData.totalScore,
        maxExamScore: evalData.maxScore,
        writtenExam: {
           score: evalData.totalScore,
           maxScore: evalData.maxScore,
           evaluations: evalData.evaluations
        },
        ...reportData,
        createdAt: Date.now()
      });

      alert("Exam submitted and evaluation completed successfully!");
      navigate("/student-dashboard");
    } catch(e) {
      console.error(e);
      alert("Failed to compile written exam submission.");
    } finally {
      setEvaluating(false);
    }
  };

  if (!exam) return <div className="p-10 font-bold text-center text-slate-500">Retrieving targeted examination paper...</div>;

  return (
    <div className="min-h-screen bg-transparent pb-24 font-sans text-slate-800">
       
       <nav className="glass-panel sticky top-0 z-30 rounded-none border-t-0 border-x-0 px-6 py-4 flex items-center justify-between shadow-sm">
         <Link to="/student-dashboard" className="inline-flex items-center gap-2 text-xs font-black text-slate-500 hover:text-slate-900 mb-0 uppercase tracking-widest transition-colors">
           <ArrowLeft className="w-4 h-4" /> Exit
         </Link>
         <div className="flex items-center gap-2">
           <Award className="w-4 h-4 text-[#BF7E46]" />
           <span className="text-xs font-black uppercase text-slate-800">ExamOS Proctored written desk</span>
         </div>
       </nav>

       <main className="max-w-3xl mx-auto p-4 md:p-8">
          {!hasStarted ? (
             <div className="glass-panel p-10 max-w-md mx-auto w-full mt-12 text-center border-t-2 border-[#BF7E46]">
                 <div className="w-14 h-14 bg-[#FBEDD6] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#BF7E46]/10 text-[#BF7E46]">
                    <FileText className="w-6 h-6" />
                 </div>
                 
                 <span className="bg-[#BF7E46]/10 text-[#BF7E46] text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md border border-[#BF7E46]/20 inline-block mb-3">Written assessment Paper</span>
                 <h2 className="text-2xl font-black mb-1.5 text-slate-900 leading-tight">{exam.title}</h2>
                 <p className="text-xs text-slate-400 mb-6 font-semibold">{exam.questions.length} Questions • {exam.durationMinutes} Minutes</p>
                 
                 <div className="mb-6 text-left">
                    <label className="block text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Candidate Name</label>
                    <input 
                      type="text" 
                      placeholder="Candidate name..."
                      value={studentName}
                      onChange={e => setStudentName(e.target.value)}
                      className="w-full bg-white/70 border border-slate-200 rounded-xl px-4 py-3 text-center text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#BF7E46]"
                    />
                 </div>
                 
                 <button onClick={startExam} className="w-full bg-[#BF7E46] text-white hover:bg-[#8D582D] rounded-xl py-3.5 text-xs font-black uppercase tracking-wide shadow-lg shadow-[#BF7E46]/10 transition-colors">
                   Enter Exam Room
                 </button>
             </div>
          ) : (
             <div className="space-y-6">
                
                <div className="bg-[#FBEDD6]/20 border border-[#BF7E46]/15 rounded-3xl p-4 flex justify-between items-center text-xs font-extrabold">
                   <div className="text-slate-800">Exam: <span className="font-semibold text-slate-600">{exam.title}</span></div>
                   <div className="text-[#BF7E46]">Duration: {exam.durationMinutes} Minutes</div>
                </div>

                {exam.questions.map((q, i) => (
                  <div key={q.id || i} className="glass-panel p-5 md:p-6 border border-white/20">
                     <div className="flex justify-between items-start mb-4">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug"><span className="text-[#BF7E46] font-black mr-2">Q{i+1}.</span>{q.text}</h3>
                        <span className="shrink-0 text-[#BF7E46] font-extrabold bg-[#FBEDD6] border border-[#BF7E46]/10 px-2.5 py-1 rounded text-[10px] ml-4">{q.marks} Marks</span>
                     </div>
                     
                     {q.type === 'mcq' ? (
                        <div className="space-y-2 mt-4">
                          {q.options?.map((opt, idx) => (
                            <label key={idx} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-white/40 cursor-pointer transition-colors has-[:checked]:bg-[#FBEDD6]/20 has-[:checked]:border-[#BF7E46]/30">
                              <input 
                                type="radio" 
                                name={q.value_id || q.id} 
                                value={opt}
                                checked={answers[q.id] === opt}
                                onChange={() => handleAnswerChange(q.id, opt)}
                                className="text-[#BF7E46] focus:ring-[#BF7E46]"
                              />
                              <span className="text-slate-700 text-xs font-bold">{opt}</span>
                            </label>
                          ))}
                        </div>
                     ) : (
                        <div className="mt-3">
                          <textarea 
                            className="w-full bg-white/70 border border-slate-200 rounded-2xl p-4 focus:outline-none focus:ring-1 focus:ring-[#BF7E46] text-slate-700 text-xs leading-relaxed"
                            rows={5}
                            placeholder="Type your detailed subjective answer defense..."
                            value={answers[q.id] || ''}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          />
                        </div>
                     )}
                  </div>
                ))}

                {evaluating ? (
                   <div className="glass-panel p-8 flex flex-col items-center justify-center gap-3 text-[#BF7E46] text-center border border-white">
                      <Loader2 className="w-8 h-8 animate-spin text-[#BF7E46]" />
                      <p className="font-black tracking-wider uppercase text-xs">ExamOS AI Evaluation Engine active</p>
                      <p className="text-xs text-slate-500 max-w-sm">The assessment models are evaluating your subject paper for technical accuracy and generating detailed remediation metrics...</p>
                   </div>
                ) : (
                   <div className="flex justify-end pt-4">
                      <button onClick={submitExam} className="bg-[#BF7E46] text-white hover:bg-[#8D582D] shadow-lg shadow-[#BF7E46]/10 text-xs font-black uppercase tracking-wide px-6 py-4 rounded-xl flex items-center gap-2 transition-all">
                         Submit Exam Slip <Send className="w-4 h-4 ml-1" />
                      </button>
                   </div>
                )}
             </div>
          )}
       </main>
    </div>
  );
}
