import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Plus, Check, X, Sparkles } from "lucide-react";
import { store, ACADEMIC_STRUCTURE_LIST } from "../lib/store";
import { WrittenExam, ExamQuestion, ActiveSession, Notification } from "../types";

export function CreateExam() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Computer Networks"); // Added subject selector/input
  const [duration, setDuration] = useState("45");
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);

  // New academic targeting parameters
  const [academicStructure, setAcademicStructure] = useState("Engineering");
  const [department, setDepartment] = useState("Computer Engineering");
  const [semester, setSemester] = useState("Semester 4");
  const [targetClass, setTargetClass] = useState("CE-A");

  // Temp state for new question
  const [qType, setQType] = useState<'mcq' | 'subjective'>('subjective');
  const [qText, setQText] = useState("");
  const [qMarks, setQMarks] = useState("5");
  const [mcqOptions, setMcqOptions] = useState(["", "", "", ""]);

  // Available options from lookup store
  const departments = store.getDepartments().map(d => d.name);
  const semesters = store.getSemesters().map(s => s.name);
  const classesOptions = ["CE-A", "CE-B", "IT-A", "ME-A", "CE Sem 4", "IT Sem 6", "Mechanical Sem 3"];

  const addQuestion = () => {
    if(!qText) return alert("Question text required");
    
    questions.push({
      id: crypto.randomUUID(),
      type: qType,
      text: qText,
      marks: Number(qMarks),
      options: qType === 'mcq' ? mcqOptions : undefined
    });
    
    setQuestions([...questions]);
    setQText('');
    setMcqOptions(["", "", "", ""]);
  };

  const handleSave = async () => {
     if(!title || !subject || !questions.length) {
       return alert("Title, Subject, and at least 1 question is required.");
     }
     
     const exam: WrittenExam = {
        id: "exam-" + Date.now(),
        title,
        subject,
        durationMinutes: Number(duration),
        questions,
        department,
        semester,
        class: targetClass,
        createdAt: Date.now()
     };
     
     // 1. Save Written exam doc
     await store.saveExam(exam);

     // 2. Automatically create real-time Active Session entry
     const activeSession: ActiveSession = {
       id: "act-" + Date.now(),
       name: `${title}`,
       type: "exam",
       activityId: exam.id,
       subject,
       facultyName: "Prof. Rajesh Kumar", // default faculty tag
       targetDepartment: department,
       targetSemester: semester,
       targetClass,
       startTime: Date.now(), // starts immediately!
       endTime: Date.now() + Number(duration) * 60 * 1000, // end based on duration minutes
       createdAt: Date.now()
     };
     await store.saveActiveSession(activeSession);

     // 3. Automatically create targeted Alert Notification
     const notification: Notification = {
       id: "not-" + Date.now(),
       title: `New Written Exam: ${title}`,
       message: `A formal written examination has been scheduled for ${targetClass}. Subject: ${subject}. Duration: ${duration} minutes. Join and complete it immediately.`,
       targetDepartment: department,
       targetSemester: semester,
       targetClass,
       createdAt: Date.now(),
       isRead: false
     };
     await store.saveNotification(notification);

     alert(`ExamOS AI Evaluation Engine: Exam scheduled successfully!\nTarget: ${department} • ${semester} • Class ${targetClass}\nStudents was notified.`);
     navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-transparent p-6 lg:p-12 text-slate-800">
      <div className="max-w-5xl mx-auto mb-8">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-[#BF7E46] hover:text-[#8D582D] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Faculty Console
        </Link>
      </div>

      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* Exam Settings & Q List */}
        <div className="flex-1 space-y-6">
           <div>
             <div className="inline-flex items-center gap-1.5 bg-[#BF7E46]/10 text-[#BF7E46] font-bold text-xs uppercase px-3 py-1 rounded-full border border-[#BF7E46]/20 mb-3">
               <Sparkles className="w-3.5 h-3.5" /> Exam Setup Node
             </div>
             <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-none">Create Written Exam</h1>
             <p className="text-xs text-slate-500 mt-2 font-medium">Design examination sheets with cognitive-matching subjective and MCQ rules.</p>
           </div>
           
           <div className="glass-panel p-6 space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Exam Sheet Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={e=>setTitle(e.target.value)}
                  placeholder="e.g. Computer Networks Systems Mid-term Exam" 
                  className="w-full text-lg font-bold bg-white/60 border border-white/40 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/20 transition-all text-slate-700"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Subject</label>
                  <input 
                    type="text" 
                    value={subject} 
                    onChange={e=>setSubject(e.target.value)}
                    placeholder="e.g. Computer Networks" 
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/20 transition-all text-slate-700"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">Duration (Minutes)</label>
                  <input 
                    type="number" 
                    value={duration} 
                    onChange={e=>setDuration(e.target.value)} 
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/20 transition-all text-slate-700"
                    required
                  />
                </div>
              </div>
           </div>

           {/* Targeting Modules */}
           <div className="glass-panel p-6">
              <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4 border-b border-white/10 pb-2">Academic Targeting Settings</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                
                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Academic Structure</label>
                  <select 
                    value={academicStructure}
                    onChange={e => setAcademicStructure(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    {ACADEMIC_STRUCTURE_LIST.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Department</label>
                  <select 
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    {departments.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Semester</label>
                  <select 
                    value={semester}
                    onChange={e => setSemester(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    {semesters.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Class Segment</label>
                  <select 
                    value={targetClass}
                    onChange={e => setTargetClass(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    {classesOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

              </div>
           </div>

           {/* Question list render */}
           <div className="glass-panel p-6">
              <h2 className="font-bold text-sm mb-4 flex items-center justify-between border-b border-white/15 pb-2">
                <span>Questions Added ({questions.length})</span>
                <span className="text-xs font-black text-[#BF7E46] bg-[#FBEDD6] px-3 py-1 rounded-full border border-[#BF7E46]/10">Total Marks: {questions.reduce((a,b)=>a+b.marks, 0)}</span>
              </h2>
              {questions.length === 0 && <p className="text-slate-400 text-xs italic">No examination questions defined yet. Use the sidebar module compiler.</p>}
              <div className="space-y-4">
                 {questions.map((q, i) => (
                    <div key={q.id} className="bg-white/40 border border-white/30 rounded-2xl p-4 shadow-sm relative">
                       <button onClick={()=>setQuestions(questions.filter(x=>x.id!==q.id))} className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"><X className="w-4 h-4"/></button>
                       <span className="text-[10px] font-black text-slate-400 uppercase">Q{i+1} • {q.type.toUpperCase()} • {q.marks} Marks</span>
                       <p className="mt-1 font-bold text-xs text-slate-800 leading-normal">{q.text}</p>
                       {q.type === 'mcq' && (
                         <ul className="mt-3 grid grid-cols-2 gap-2">
                           {q.options?.map((o, idx) => <li key={idx} className="text-[10px] text-slate-600 bg-white/60 px-2 py-1.5 rounded-lg border border-white/80 font-semibold">{idx+1}. {o}</li>)}
                         </ul>
                       )}
                    </div>
                 ))}
              </div>
           </div>

           {questions.length > 0 && (
             <button onClick={handleSave} className="w-full bg-[#BF7E46] hover:bg-[#8D582D] text-white rounded-2xl py-4 font-black tracking-wide text-xs uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#BF7E46]/20 active:scale-[0.99]">
                <Check className="w-5 h-5"/> Schedule and Publish Written Exam
             </button>
           )}
        </div>

        {/* Add Question Panel */}
        <div className="lg:w-80 shrink-0">
           <div className="glass-panel p-6 sticky top-24">
              <h3 className="font-bold text-sm mb-4 text-slate-800 uppercase tracking-wider border-b border-white/10 pb-2">Add Question</h3>
              
              <div className="space-y-4">
                <div className="flex bg-slate-900/10 p-1 rounded-xl">
                   <button onClick={()=>setQType('subjective')} className={`flex-1 text-xs font-bold py-2 rounded-lg transition-all ${qType === 'subjective' ? 'bg-white text-slate-800 shadow shadow-slate-900/10' : 'text-slate-500 hover:text-slate-700'}`}>Subjective</button>
                   <button onClick={()=>setQType('mcq')} className={`flex-1 text-xs font-bold py-2 rounded-lg transition-all ${qType === 'mcq' ? 'bg-white text-slate-800 shadow shadow-slate-900/10' : 'text-slate-500 hover:text-slate-700'}`}>MCQ</button>
                </div>

                <div>
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Question Description</label>
                  <textarea 
                    value={qText} onChange={e=>setQText(e.target.value)}
                    placeholder="e.g. Explain relative socket states..."
                    className="w-full bg-white/60 border border-white/40 p-3 rounded-xl text-xs leading-normal font-semibold focus:outline-none focus:ring-1 focus:ring-[#BF7E46] text-slate-700 resize-none"
                    rows={4}
                  />
                </div>

                {qType === 'mcq' && (
                   <div className="space-y-2">
                      <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Options</label>
                      {mcqOptions.map((opt, i) => (
                         <input key={i} type="text" value={opt} onChange={e => {
                            const newArr = [...mcqOptions];
                            newArr[i] = e.target.value;
                            setMcqOptions(newArr);
                         }} placeholder={`Option ${i+1}`} className="w-full bg-white/60 border border-white/40 p-2 text-xs rounded-xl font-semibold text-slate-700" />
                      ))}
                   </div>
                )}

                <div className="flex items-center gap-3 border-t border-white/10 pt-4">
                   <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Marks:</span>
                   <input type="number" value={qMarks} onChange={e=>setQMarks(e.target.value)} className="w-16 border rounded-xl py-1 bg-white text-center text-xs font-bold text-slate-700" />
                </div>

                <button onClick={addQuestion} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-1 transition-colors">
                  <Plus className="w-3.5 h-3.5"/> Insert Question Module
                </button>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}
