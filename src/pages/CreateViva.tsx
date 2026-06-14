import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Plus, FileUp, Sparkles, AlertCircle, FileText, Check } from "lucide-react";
import { store, ACADEMIC_STRUCTURE_LIST } from "../lib/store";
import { VivaSession, ActiveSession, Notification } from "../types";

export function CreateViva() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [syllabus, setSyllabus] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // New academic targeting parameters
  const [academicStructure, setAcademicStructure] = useState("Engineering");
  const [department, setDepartment] = useState("Computer Engineering");
  const [semester, setSemester] = useState("Semester 4");
  const [targetClass, setTargetClass] = useState("CE-A");

  // Custom limits & modes
  const [questionLimit, setQuestionLimit] = useState<number>(5);
  const [syllabusRestricted, setSyllabusRestricted] = useState<boolean>(true);

  // Available options
  const departments = store.getDepartments().map(d => d.name);
  const semesters = store.getSemesters().map(s => s.name);
  const classesOptions = ["CE-A", "CE-B", "IT-A", "ME-A", "CE Sem 4", "IT Sem 6", "Mechanical Sem 3"];

  // File Upload Simulator
  const handleFileUpload = (file: File) => {
    if (!file) return;
    setUploadedFileName(file.name);
    
    const nameLower = file.name.toLowerCase();
    
    if (nameLower.includes("network") || nameLower.includes("cn")) {
      setSubject("Computer Networks");
      setTopic("TCP/IP & Transport Layer Security");
      setSyllabus("Auto-parsed from syllabus PDF:\n- Transmission Control Protocol (TCP) and User Datagram Protocol (UDP).\n- Segment Structures, Congestion Windows, and Socket State Synchronizations.\n- Reliable byte-stream transmission, sequence and acknowledgment mechanisms.");
    } else if (nameLower.includes("ai") || nameLower.includes("neural") || nameLower.includes("deep")) {
      setSubject("Artificial Intelligence");
      setTopic("Neural Networks & Attention Algorithms");
      setSyllabus("Auto-parsed from syllabus PDF:\n- Foundations of feedforward neural networks.\n- Self-attention optimization and mathematical formulations of Q, K, V dimensional projections.");
    } else {
      setSubject(file.name.split(".")[0].replace(/[-_]/g, " "));
      setTopic("Module Foundations");
      setSyllabus(`Auto-parsed file context:\n- Foundational syllabus definitions of ${file.name}.\n- Cognitive criteria and performance metrics under standard institutional evaluation parameters.`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !topic || !syllabus || !department || !semester || !targetClass) {
      alert("Please fill in all academic targeting and configuration fields before creating a session.");
      return;
    }

    if (questionLimit < 5 || questionLimit > 20) {
      alert("Allowed question limit must be between 5 and 20.");
      return;
    }

    const session: VivaSession = {
      id: "viva-" + Date.now(),
      subject,
      topic,
      syllabus,
      department,
      semester,
      class: targetClass,
      questionLimit,
      syllabusRestricted,
      createdAt: Date.now()
    };

    // 1. Save Viva session doc
    await store.saveVivaSession(session);

    // 2. Automatically create real-time Active Session entry
    const activeSession: ActiveSession = {
      id: "act-" + Date.now(),
      name: `${topic} Oral Viva Voce`,
      type: "viva",
      activityId: session.id,
      subject,
      facultyName: "Prof. Rajesh Kumar", // default faculty tag
      targetDepartment: department,
      targetSemester: semester,
      targetClass,
      startTime: Date.now(), // starts immediately!
      endTime: Date.now() + 2 * 3600 * 1000, // active for 2 hours
      createdAt: Date.now()
    };
    await store.saveActiveSession(activeSession);

    // 3. Automatically create targeted Alert Notification
    const notification: Notification = {
      id: "not-" + Date.now(),
      title: `${subject} Viva session is Active`,
      message: `A live oral assessment for topic "${topic}" is now active for ${targetClass}. Join immediately.`,
      targetDepartment: department,
      targetSemester: semester,
      targetClass,
      createdAt: Date.now(),
      isRead: false
    };
    await store.saveNotification(notification);

    alert(`ExamOS AI Viva Node successfully compiled!\nTarget: ${department} • ${semester} • Class ${targetClass}\nThis session is now actively published to students.`);
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-transparent p-6 lg:p-12 text-slate-800">
      {/* Back Link */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-bold text-[#BF7E46] hover:text-[#8D582D] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Faculty Console
        </Link>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 bg-[#BF7E46]/10 text-[#BF7E46] font-bold text-xs uppercase px-3 py-1 rounded-full border border-[#BF7E46]/20 mb-3">
            <Sparkles className="w-3.5 h-3.5" /> High-Fidelity Configuration
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 leading-none">Compile AI Oral Viva</h1>
          <p className="text-xs text-slate-500 mt-2 font-medium">Equip the conversational ExamOS AI agent with syllabus boundaries and target parameters.</p>
        </div>

        <div className="glass-panel p-6 md:p-10">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Academic Targeting System */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-white/20 pb-2">1. Academic Targeting</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Academic Structure</label>
                  <select 
                    value={academicStructure}
                    onChange={e => setAcademicStructure(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/30"
                  >
                    {ACADEMIC_STRUCTURE_LIST.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Department</label>
                  <select 
                    value={department}
                    onChange={e => setDepartment(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/30"
                  >
                    {departments.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Semester</label>
                  <select 
                    value={semester}
                    onChange={e => setSemester(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/30"
                  >
                    {semesters.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 font-sans">Target Class</label>
                  <select 
                    value={targetClass}
                    onChange={e => setTargetClass(e.target.value)}
                    className="w-full bg-white/60 border border-white/40 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/30"
                  >
                    {classesOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

              </div>
            </div>

            {/* Subject Entry */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-white/20 pb-2">2. Subject & Topic Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Subject Name</label>
                   <input 
                     type="text" 
                     value={subject}
                     onChange={e => setSubject(e.target.value)}
                     className="w-full bg-white/60 border border-white/40 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/30 transition-shadow text-slate-700"
                     placeholder="e.g. Computer Networks"
                     required
                   />
                 </div>
                 
                 <div>
                   <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">viva Assessment Focus</label>
                   <input 
                     type="text" 
                     value={topic}
                     onChange={e => setTopic(e.target.value)}
                     className="w-full bg-white/60 border border-white/40 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/30 transition-shadow text-slate-700"
                     placeholder="e.g. TCP Handshake and Multiplexing"
                     required
                   />
                 </div>
              </div>
            </div>

            {/* AI Control Knobs */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-white/20 pb-2">3. ExamOS AI Parameters</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Question Limit Selection */}
                <div className="bg-white/40 p-4 rounded-2xl border border-white/30 flex flex-col justify-between">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 uppercase tracking-wide mb-1">Number of Questions</label>
                    <span className="text-[11px] text-slate-400 block mb-3 font-medium">Automatic system termination when threshold is met.</span>
                  </div>
                  <select 
                    value={questionLimit}
                    onChange={e => setQuestionLimit(Number(e.target.value))}
                    className="w-full bg-white/70 border border-white/40 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#BF7E46]/20"
                  >
                    {[5, 10, 15, 20].map(val => (
                      <option key={val} value={val}>{val} Questions</option>
                    ))}
                  </select>
                </div>

                {/* Syllabus Restricted Mode Toggle */}
                <div className="bg-white/40 p-4 rounded-2xl border border-white/30 flex flex-col justify-between">
                  <div>
                    <span className="block text-xs font-bold text-slate-800 uppercase tracking-wide mb-1">Syllabus Restricted Mode</span>
                    <span className="text-[11px] text-slate-400 block mb-3 font-medium">Restricts AI examiner queries strictly to uploaded syllabus bounds.</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSyllabusRestricted(true)}
                      className={`text-xs px-4 py-2 font-bold rounded-xl transition-all ${
                        syllabusRestricted 
                          ? "bg-[#BF7E46] text-white shadow-md shadow-[#BF7E46]/20" 
                          : "bg-white/50 text-slate-600 border border-white/40 hover:bg-white"
                      }`}
                    >
                      Strict Boundary
                    </button>
                    <button
                      type="button"
                      onClick={() => setSyllabusRestricted(false)}
                      className={`text-xs px-4 py-2 font-bold rounded-xl transition-all ${
                        !syllabusRestricted 
                          ? "bg-slate-800 text-white shadow-md" 
                          : "bg-white/50 text-slate-600 border border-white/40 hover:bg-white"
                      }`}
                    >
                      General Topics Allowed
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Syllabus Drag/Drop Context */}
            <div>
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-white/20 pb-2 font-sans">4. Reference Syllabus Syllabus</h2>
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-3xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[120px] ${
                  isDragging ? "bg-[#BF7E46]/10 border-[#BF7E46]" : "bg-white/20 border-white/50 hover:bg-white/40"
                }`}
                onClick={() => document.getElementById("syllabus-input")?.click()}
              >
                  <input 
                    type="file" 
                    id="syllabus-input" 
                    className="hidden" 
                    accept=".pdf,.txt,.doc,.docx"
                    onChange={handleFileChange}
                  />
                  <div className="w-10 h-10 bg-white/70 rounded-xl flex items-center justify-center mb-2 text-[#BF7E46] shadow-sm">
                     {uploadedFileName ? <FileText className="w-5 h-5 animate-pulse" /> : <FileUp className="w-5 h-5" />}
                  </div>
                  {uploadedFileName ? (
                     <div>
                        <span className="text-xs font-black text-slate-800 block truncate max-w-xs">{uploadedFileName}</span>
                        <span className="text-[10px] text-green-600 font-bold block mt-1">Syllabus extracted & restrict modes updated!</span>
                     </div>
                  ) : (
                     <div>
                        <span className="text-xs font-bold text-slate-700 block">Drag & Drop notes, syllabus text, or Click to Upload</span>
                        <span className="text-[10px] text-slate-400 block mt-1 font-semibold">Supports notes / PDF files up to 10MB</span>
                     </div>
                  )}
              </div>
            </div>

            {/* Reference Custom Content */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Active Reference Text Bounds</label>
                 <span className="text-[9.5px] text-[#BF7E46] bg-[#FBEDD6] px-2.5 py-0.5 rounded-full font-bold border border-[#BF7E46]/15">AI Context Range</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">The ExamOS AI Evaluation Engine references this exact text to draft adaptive queries and perform grading calculations.</p>
              <textarea 
                value={syllabus}
                onChange={e => setSyllabus(e.target.value)}
                rows={5}
                className="w-full bg-white/60 border border-white/40 rounded-3xl px-4 py-3.5 text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#BF7E46] transition-shadow text-slate-700"
                placeholder="Declare key equations, theories, list items, or custom questions. Or upload a file above to fill automatically."
                required
              />
            </div>

            {/* Action buttons */}
            <div className="pt-6 border-t border-white/20">
              <button 
                type="submit"
                className="w-full bg-[#BF7E46] hover:bg-[#8D582D] text-white rounded-2xl py-4 font-black tracking-wide text-xs uppercase transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#BF7E46]/20 active:scale-[0.99]"
              >
                <Plus className="w-4 h-4" /> Publish adaptive AI Viva Voce
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
