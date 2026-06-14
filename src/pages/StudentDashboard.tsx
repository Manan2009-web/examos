import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { store, ACADEMIC_STRUCTURE_LIST } from "../lib/store";
import { Student, AIReport, ActiveSession, Notification } from "../types";
import { 
  ArrowLeft, User, Activity, Mic, FileText, 
  BarChart, Sparkles, TrendingUp, HelpCircle, 
  BookOpen, Plus, Compass, ChevronRight, Download,
  Bell, BellOff, Check, AlertTriangle, ShieldCheck
} from "lucide-react";
import * as XLSX from "xlsx";

export function StudentDashboard() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [reports, setReports] = useState<AIReport[]>([]);
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  // Registration Form State
  const [regName, setRegName] = useState("");
  const [regEnrollment, setRegEnrollment] = useState("");
  const [regStructure, setRegStructure] = useState("Engineering");
  const [regDept, setRegDept] = useState("Computer Engineering");
  const [regSemester, setRegSemester] = useState("Semester 4");
  const [regClass, setRegClass] = useState("CE-A");

  // Options lists
  const matchDepts = store.getDepartments().map(d => d.name);
  const matchSems = store.getSemesters().map(s => s.name);
  const classesOptions = ["CE-A", "CE-B", "IT-A", "ME-A", "CE Sem 4", "IT Sem 6", "Mechanical Sem 3"];

  // Polling / Reloading routine
  const refreshPageData = () => {
    const s = store.getStudents();
    setStudents(s);
    
    const actList = store.getActiveSessions();
    setActiveSessions(actList);

    const notifList = store.getNotifications();
    setNotifications(notifList);

    const allReports = store.getReports();
    if (selectedStudentId) {
      setReports(allReports.filter(r => r.studentId === selectedStudentId));
    } else if (s.length > 0) {
      setSelectedStudentId(s[0].id);
      setReports(allReports.filter(r => r.studentId === s[0].id));
    }
  };

  useEffect(() => {
    refreshPageData();
    // Poll data for notifications and real-time active sessions
    const interval = setInterval(refreshPageData, 4000);
    return () => clearInterval(interval);
  }, [selectedStudentId]);

  const activeStudent = students.find(s => s.id === selectedStudentId);

  // Filter Active Sessions strictly matching active student's targeting: Class, Semester, and Department!
  const targetedActiveSessions = activeSessions.filter(session => {
    if (!activeStudent) return false;
    return (
      session.targetDepartment === activeStudent.department &&
      session.targetSemester === activeStudent.semester &&
      session.targetClass === activeStudent.class
    );
  });

  // Filter notifications strictly matching active student's targeting
  const targetedNotifications = notifications.filter(notif => {
    if (!activeStudent) return false;
    return (
      notif.targetDepartment === activeStudent.department &&
      notif.targetSemester === activeStudent.semester &&
      notif.targetClass === activeStudent.class
    );
  });

  // Compute unread notification badge count
  const unreadCount = targetedNotifications.filter(n => !n.isRead).length;

  const handleMarkAllRead = async () => {
    for (const notif of targetedNotifications) {
      if (!notif.isRead) {
        await store.markNotificationAsRead(notif.id);
      }
    }
    refreshPageData();
  };

  const handleRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEnrollment) {
      alert("Please enter both Name and Enrollment Number.");
      return;
    }

    const newStudent: Student = {
      id: "s-" + Date.now(),
      name: regName,
      enrollmentNumber: regEnrollment,
      academicStructure: regStructure,
      department: regDept,
      semester: regSemester,
      class: regClass,
      createdAt: Date.now()
    };

    await store.saveStudent(newStudent);
    
    // Refresh
    const currentStudents = store.getStudents();
    setStudents(currentStudents);
    setSelectedStudentId(newStudent.id);
    setIsRegistering(false);

    // Reset fields
    setRegName("");
    setRegEnrollment("");
  };

  // Helper to determine session state: Completed, Missed, Active Now, Upcoming, Late Join
  const getSessionStatusAndAction = (session: ActiveSession) => {
    if (!activeStudent) return { text: "Unknown", color: "text-slate-400 bg-slate-50", canJoin: false };
    
    // Check if report exists (which shows they took it!)
    const alreadyTaken = reports.some(r => r.subject === session.subject && (
      (session.type === 'viva' && r.vivaScore !== undefined) ||
      (session.type === 'exam' && r.examScore !== undefined)
    ));

    if (alreadyTaken) {
      return { text: "Completed", color: "text-green-700 bg-green-50 border border-green-200", canJoin: false };
    }

    const now = Date.now();
    if (now < session.startTime) {
      return { text: "Upcoming", color: "text-amber-700 bg-amber-50 border border-amber-200", canJoin: false };
    } else if (now >= session.startTime && now <= session.endTime) {
      // If it started less than 10 minutes ago, standard Active, otherwise Late Join
      const elapsedMins = (now - session.startTime) / 60000;
      if (elapsedMins > 10) {
        return { text: "Late Join", color: "text-yellow-700 bg-yellow-50 border border-yellow-200", canJoin: true };
      }
      return { text: "Active Now", color: "text-red-700 bg-red-50 border border-red-200 font-bold", canJoin: true };
    } else {
      return { text: "Missed", color: "text-slate-500 bg-slate-100 border border-slate-200", canJoin: false };
    }
  };

  const handleJoinSession = (session: ActiveSession) => {
    if (session.type === "viva") {
      navigate(`/viva/${session.activityId}`);
    } else {
      navigate(`/exam/${session.activityId}`);
    }
  };

  // Excel Export
  const exportStudentExcel = () => {
    if (!activeStudent || reports.length === 0) {
      alert("No data available to export.");
      return;
    }

    const wb = XLSX.utils.book_new();

    // Summary Sheet
    const summaryData = reports.map(r => ({
      "Subject": r.subject,
      "Viva Score (0-10)": r.vivaScore !== undefined ? r.vivaScore : "N/A",
      "Written Score": r.examScore !== undefined ? `${r.examScore}/${r.maxExamScore || 20}` : "N/A",
      "Date": new Date(r.createdAt).toLocaleDateString()
    }));
    const wsSummary = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, "Performance Log");

    // Diagnostic Feedback Sheet
    const diagnosticData = reports.map(r => ({
      "Subject": r.subject,
      "Key Strengths": r.strengths?.join(" | "),
      "Omissions & Weaknesses": r.weaknesses?.join(" | "),
      "Dynamic Improvement Suggestions": r.improvementAreas?.join(" | "),
      "Overall Evaluation summary": r.finalSummary
    }));
    const wsDiagnostic = XLSX.utils.json_to_sheet(diagnosticData);
    XLSX.utils.book_append_sheet(wb, wsDiagnostic, "AI Diagnostic review");

    XLSX.writeFile(wb, `${activeStudent.name.replace(/\s+/g, "_")}_ExamOS_Profile.xlsx`);
  };

  // Aggregate indices
  const totalExams = reports.filter(r => r.examScore !== undefined).length;
  const totalVivas = reports.filter(r => r.vivaScore !== undefined).length;
  const averageExamScore = reports.length > 0 
    ? (reports.reduce((acc, r) => acc + (r.examScore || 0), 0) / (reports.filter(r => r.examScore !== undefined).length || 1))
    : 0;
  const averageVivaScore = reports.length > 0
    ? (reports.reduce((acc, r) => acc + (r.vivaScore || 0), 0) / (reports.filter(r => r.vivaScore !== undefined).length || 1))
    : 0;
  const generalScorePercent = reports.length > 0
    ? Math.round((((averageExamScore / 20) * 100) + (averageVivaScore * 10)) / 2)
    : 0;

  return (
    <div className="min-h-screen md:h-screen flex flex-col md:flex-row p-4 md:p-6 text-slate-800 bg-transparent overflow-y-auto md:overflow-hidden font-sans">
      
      {/* Sidebar (Desktop) */}
      <nav className="w-20 hidden md:flex flex-col items-center justify-between py-8 bg-white/30 backdrop-blur-xl border border-white/40 rounded-[40px] shadow-2xl mr-6 h-full shrink-0">
        <div className="flex flex-col gap-8">
           <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg">
             Ex
           </div>
           <Link to="/dashboard" className="p-3 bg-white/45 hover:bg-white rounded-xl transition-colors text-slate-800" title="Faculty Console">
             <Activity className="w-5 h-5" />
           </Link>
           <Link to="/reports" className="p-3 bg-white/20 hover:bg-white rounded-xl transition-colors text-slate-600" title="Grade Register">
             <BookOpen className="w-5 h-5" />
           </Link>
        </div>
        <div className="w-10 h-10 bg-white/60 rounded-full border border-white/40 overflow-hidden flex items-center justify-center font-bold text-slate-900 cursor-pointer hover:bg-white transition-colors">
          <Link to="/" title="Exit to portal">ST</Link>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto pb-12 pr-1 space-y-6">
        
        {/* Header Console */}
        <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 px-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-[#BF7E46]/10 text-[#BF7E46] font-bold text-xs uppercase px-2.5 py-1 rounded-full border border-[#BF7E46]/20">Student Center</span>
              <span className="text-xs text-slate-400">• ExamOS AI OS v1.1</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-950">Student Performance <span className="text-slate-500 text-lg font-medium">Console</span></h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative">
             
             {/* Dynamic Notifications System with badge badge */}
             <div className="relative">
                <button 
                  onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
                  className="p-3 bg-white/60 border border-white/40 rounded-2xl hover:bg-white relative transition-colors shadow-sm"
                  title="Targeted system notifications"
                >
                   <Bell className="w-4 h-4 text-slate-700" />
                   {unreadCount > 0 && (
                     <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white font-bold text-[9px] rounded-full flex items-center justify-center animate-bounce">
                        {unreadCount}
                     </span>
                   )}
                </button>

                {showNotificationsDropdown && (
                  <div className="absolute right-0 mt-3 w-80 bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200/80 shadow-2xl z-50 p-4 font-sans text-xs">
                     <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100">
                        <span className="font-extrabold text-slate-800">Alerts for {activeStudent?.class}</span>
                        {unreadCount > 0 && (
                          <button onClick={handleMarkAllRead} className="text-[10px] text-brand-primary hover:underline font-black flex items-center gap-1">
                             <Check className="w-3 h-3" /> Read All
                          </button>
                        )}
                     </div>
                     <div className="max-h-60 overflow-y-auto space-y-2.5 custom-scrollbar pr-1">
                        {targetedNotifications.length === 0 ? (
                          <div className="text-center py-6 text-slate-400 italic">No targeting notifications yet.</div>
                        ) : (
                          targetedNotifications.map((notif) => (
                            <div key={notif.id} className={`p-2.5 rounded-xl border transition-all ${notif.isRead ? 'bg-slate-50 border-slate-200/50' : 'bg-[#FBEDD6]/20 border-[#BF7E46]/20'}`}>
                               <div className="flex justify-between items-start">
                                  <span className="font-extrabold text-slate-800 tracking-tight leading-tight block">{notif.title}</span>
                                  {!notif.isRead && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-1" />
                                  )}
                               </div>
                               <p className="text-[10px] text-slate-500 mt-1 leading-normal">{notif.message}</p>
                            </div>
                          ))
                        )}
                     </div>
                  </div>
                )}
             </div>

             {/* Dynamic switchable student roster profiles */}
             <div className="flex items-center gap-2 bg-white/60 border border-white/40 rounded-2xl px-4 py-2 shadow-sm min-w-[210px]">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Profile switcher:</span>
                <select 
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="bg-transparent text-xs font-black border-none outline-none text-slate-800 cursor-pointer"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.class})</option>
                  ))}
                </select>
             </div>

             <button 
               onClick={() => setIsRegistering(true)}
               className="glass-button px-4 py-2.5 text-xs font-bold flex items-center gap-2 text-[#BF7E46] hover:bg-[#BF7E46] hover:text-white"
             >
                <Plus className="w-3.5 h-3.5" /> Register Profile
             </button>

             <Link to="/dashboard" className="bg-slate-900 text-white font-extrabold px-5 py-3 rounded-2xl shadow-md text-xs hover:bg-slate-800 transition-colors">
                Faculty Workspace
             </Link>
          </div>
        </header>

        {/* Modal for Student Registration */}
        {isRegistering && (
          <div className="fixed inset-0 bg-slate-950/20 backdrop-blur-md z-50 flex items-center justify-center p-4 font-sans">
             <div className="glass-panel max-w-md w-full p-6 md:p-8 shadow-2xl relative">
                <h3 className="text-lg font-black mb-4 text-[#BF7E46] border-b border-slate-100 pb-2">Register Student Profile</h3>
                <form onSubmit={handleRegisterStudent} className="space-y-4">
                   <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Student Full Name</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. Liam Thompson"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full bg-white/70 border border-white/40 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none"
                      />
                   </div>
                   <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Official Enrollment / Roll ID</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="e.g. EN-2026-905"
                        value={regEnrollment}
                        onChange={(e) => setRegEnrollment(e.target.value)}
                        className="w-full bg-white/70 border border-white/40 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none"
                      />
                   </div>

                   <div className="grid grid-cols-2 gap-3">
                      <div>
                         <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Academic Level</label>
                         <select 
                           value={regStructure} 
                           onChange={(e) => setRegStructure(e.target.value)}
                           className="w-full bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#BF7E46]"
                         >
                            {ACADEMIC_STRUCTURE_LIST.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Department</label>
                         <select 
                           value={regDept} 
                           onChange={(e) => setRegDept(e.target.value)}
                           className="w-full bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#BF7E46]"
                         >
                            {matchDepts.map(d => <option key={d} value={d}>{d}</option>)}
                         </select>
                      </div>
                   </div>

                   <div className="grid grid-cols-2 gap-3">
                      <div>
                         <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Semester</label>
                         <select 
                           value={regSemester} 
                           onChange={(e) => setRegSemester(e.target.value)}
                           className="w-full bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#BF7E46]"
                         >
                            {matchSems.map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">Class Segment</label>
                         <select 
                           value={regClass} 
                           onChange={(e) => setRegClass(e.target.value)}
                           className="w-full bg-white border border-slate-200 rounded-xl px-2 py-2 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#BF7E46]"
                         >
                            {classesOptions.map(cls => <option key={cls} value={cls}>{cls}</option>)}
                         </select>
                      </div>
                   </div>

                   <div className="flex gap-3 pt-4 border-t border-slate-100">
                      <button 
                        type="button" 
                        onClick={() => setIsRegistering(false)}
                        className="flex-1 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors text-xs"
                      >
                         Cancel
                      </button>
                      <button 
                        type="submit" 
                        className="flex-1 py-2.5 bg-[#BF7E46] text-white rounded-xl font-bold hover:bg-[#8D582D] transition-colors text-xs"
                      >
                         Submit profile
                      </button>
                   </div>
                </form>
             </div>
          </div>
        )}

        {activeStudent ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-20">
             
             {/* Left Column: Academic Credentials and Circular Progress index */}
             <div className="lg:col-span-4 space-y-6">
                
                {/* Visual profile details */}
                <div className="glass-panel p-6 relative overflow-hidden flex flex-col justify-between">
                   <div className="absolute top-0 right-0 w-24 h-24 bg-[#BF7E46]/10 rounded-bl-full"></div>
                   <div>
                      <div className="flex items-center gap-4 mb-4">
                         <div className="w-14 h-14 rounded-2xl bg-[#BF7E46] flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-[#BF7E46]/30">
                            {activeStudent.name.charAt(0)}
                         </div>
                         <div>
                            <h2 className="text-lg font-black text-slate-900 leading-none mb-1.5">{activeStudent.name}</h2>
                            <p className="text-xs text-[#BF7E46] font-bold">{activeStudent.enrollmentNumber}</p>
                         </div>
                      </div>

                      <div className="border-t border-white/30 pt-4 space-y-3.5">
                         <div className="flex justify-between items-center text-xs font-semibold">
                            <span className="text-slate-400">INSTITUTION SCALE</span>
                            <span className="text-slate-700 bg-white/40 px-2.5 py-1 rounded-lg border border-white/50">{activeStudent.academicStructure}</span>
                         </div>
                         <div className="flex justify-between items-center text-xs font-semibold">
                            <span className="text-slate-400">DEPARTMENT</span>
                            <span className="text-slate-700 truncate pr-1 text-right max-w-xs">{activeStudent.department}</span>
                         </div>
                         <div className="flex justify-between items-center text-xs font-semibold">
                            <span className="text-slate-400">SEMESTER & CLASS</span>
                            <span className="text-slate-700">{activeStudent.semester} ({activeStudent.class})</span>
                         </div>
                      </div>
                   </div>

                   {reports.length > 0 && (
                     <button
                       onClick={exportStudentExcel}
                       className="mt-6 w-full py-3.5 bg-[#BF7E46]/10 text-[#BF7E46] hover:bg-[#BF7E46] hover:text-white border border-[#BF7E46]/20 rounded-xl transition-all font-black text-xs flex items-center justify-center gap-2"
                     >
                       <Download className="w-4 h-4" /> Export Report (Excel)
                     </button>
                   )}
                </div>

                {/* Accuracy progress index */}
                <div className="glass-panel p-5 text-center">
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center justify-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-[#BF7E46]" /> Accuracy Index
                   </h3>
                   
                   <div className="flex flex-col items-center justify-center py-2">
                      <div className="relative w-28 h-28 flex items-center justify-center mb-3">
                         <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                           <circle cx="50" cy="50" r="40" className="stroke-slate-100 fill-none" strokeWidth="8"/>
                           <circle cx="50" cy="50" r="40" className="stroke-[#BF7E46] fill-none transition-all duration-1000" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * (generalScorePercent || 0)) / 100}/>
                         </svg>
                         <div className="absolute flex flex-col items-center justify-center">
                            <span className="text-xl font-black text-slate-900">{generalScorePercent}%</span>
                            <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold">Concept Alignment</span>
                         </div>
                      </div>
                      
                      <div className="w-full grid grid-cols-2 gap-3 mt-3 border-t border-white/20 pt-3 text-center">
                         <div>
                            <span className="block text-base font-black text-slate-900">{averageExamScore > 0 ? averageExamScore.toFixed(1) : "—"}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase">Exam Avg (/20)</span>
                         </div>
                         <div>
                            <span className="block text-base font-black text-slate-900">{averageVivaScore > 0 ? averageVivaScore.toFixed(1) : "—"}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase">Viva Avg (/10)</span>
                         </div>
                      </div>
                   </div>
                </div>

             </div>

             {/* Right Column: Active exam windows & logs */}
             <div className="lg:col-span-8 space-y-6">
                
                {/* real-time Active Scheduled Sessions Panel */}
                <div className="glass-panel p-6 border-t-2 border-[#BF7E46]">
                   <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/10">
                      <div>
                        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Live Active Sessions</h3>
                        <span className="text-[11px] text-slate-400 font-medium">Automatic target filtering matching your class group: <span className="text-slate-700 bg-white/50 border border-slate-200 px-1.5 py-0.5 rounded font-black">{activeStudent.class}</span></span>
                      </div>
                      <span className="text-[10px] bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full animate-pulse border border-red-200 uppercase">Proctored Sandbox</span>
                   </div>

                   {targetedActiveSessions.length === 0 ? (
                     <div className="py-8 text-center text-slate-400 text-xs font-semibold italic flex flex-col items-center justify-center gap-2">
                        <ShieldCheck className="w-8 h-8 text-slate-300" />
                        <span>All clear! No pending exam or viva voce windows assigned to your group.</span>
                     </div>
                   ) : (
                     <div className="space-y-3">
                        {targetedActiveSessions.map((session) => {
                          const status = getSessionStatusAndAction(session);
                          return (
                            <div key={session.id} className="bg-white/50 border border-white/40 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:scale-[1.005] transition-all">
                               <div>
                                  <div className="flex items-center gap-2">
                                     <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${status.color}`}>
                                        {status.text}
                                     </span>
                                     <span className="text-[10px] text-slate-400 font-semibold uppercase">{session.type.toUpperCase()} • Subject: {session.subject}</span>
                                  </div>
                                  <span className="text-sm font-black text-slate-800 tracking-tight leading-tight block mt-2">{session.name}</span>
                                  <span className="text-[10px] text-slate-500 block mt-1">Invigilator: {session.facultyName}</span>
                               </div>

                               {status.canJoin ? (
                                 <button 
                                   onClick={() => handleJoinSession(session)}
                                   className="bg-[#BF7E46] text-white hover:bg-[#8D582D] text-xs font-black px-5 py-3 rounded-xl shadow-md transition-all shrink-0 flex items-center justify-center gap-1"
                                 >
                                    Join Sandbox <ChevronRight className="w-4 h-4" />
                                 </button>
                               ) : (
                                 <button 
                                   disabled
                                   className="bg-slate-100 border border-slate-200 text-slate-400 text-xs font-bold px-4 py-2.5 rounded-xl shrink-0 cursor-not-allowed"
                                 >
                                    {status.text}
                                 </button>
                               )}
                            </div>
                          );
                        })}
                     </div>
                   )}
                </div>

                {/* Aggregate Status Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                   <div className="glass-card p-5 flex items-center justify-between">
                      <div>
                         <span className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Reports Issued</span>
                         <span className="text-2xl font-black text-slate-900">{reports.length}</span>
                      </div>
                      <div className="w-10 h-10 bg-[#BF7E46]/10 text-[#BF7E46] rounded-xl flex items-center justify-center shadow-inner">
                         <FileText className="w-4 h-4" />
                      </div>
                   </div>

                   <div className="glass-card p-5 flex items-center justify-between">
                      <div>
                         <span className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Vivas Cleared</span>
                         <span className="text-2xl font-black text-slate-900">{totalVivas}</span>
                      </div>
                      <div className="w-10 h-10 bg-[#97C6E0]/15 text-[#97C6E0] rounded-xl flex items-center justify-center shadow-inner">
                         <Mic className="w-4 h-4" />
                      </div>
                   </div>

                   <div className="glass-card p-5 flex items-center justify-between">
                      <div>
                         <span className="text-[10px] text-slate-400 font-extrabold uppercase block mb-1">Written Sheets</span>
                         <span className="text-2xl font-black text-slate-900">{totalExams}</span>
                      </div>
                      <div className="w-10 h-10 bg-green-500/10 text-green-600 rounded-xl flex items-center justify-center shadow-inner">
                         <Sparkles className="w-4 h-4" />
                      </div>
                   </div>
                </div>

                {/* Trend Chart */}
                <div className="glass-panel p-6">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5 justify-between">
                       <span className="flex items-center gap-1.5"><TrendingUp className="w-4 h-4 text-[#BF7E46]" /> Subject Skill Profile</span>
                    </h3>
                    
                    {reports.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-xs font-semibold italic">
                         Submit ongoing active exams to chart cognitive skill profiles!
                      </div>
                    ) : (
                      <div className="space-y-4">
                         {reports.map((rep, idx) => {
                            const combined = Math.round((((rep.examScore || 0) / 20) * 100 + (rep.vivaScore || 0) * 10) / 2);
                            return (
                              <div key={idx} className="bg-white/40 border border-white/20 rounded-2xl p-4">
                                 <div className="flex justify-between items-center mb-1.5">
                                    <span className="font-bold text-xs text-slate-800">{rep.subject}</span>
                                    <span className="font-black text-xs text-[#BF7E46]">{combined}% Verified</span>
                                 </div>
                                 <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                                    <div 
                                      className="bg-[#BF7E46] h-full rounded-full transition-all duration-500" 
                                      style={{ width: `${combined}%` }}
                                    ></div>
                                 </div>
                                 <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold mt-1.5">
                                    <span>Subjective Score: {rep.examScore !== undefined ? `${rep.examScore}/20` : "No Record"}</span>
                                    <span>Vocal oral score: {rep.vivaScore !== undefined ? `${rep.vivaScore}/10` : "No Record"}</span>
                                 </div>
                              </div>
                            );
                         })}
                      </div>
                    )}
                </div>

                {/* Strengths / Improvements accordions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="glass-panel p-5 border-l-4 border-green-500">
                      <h3 className="text-xs font-bold text-green-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                         <Sparkles className="w-4 h-4" /> AI Verified Strengths
                      </h3>
                      {reports.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Complete sessions to log strengths.</p>
                      ) : (
                        <ul className="space-y-2">
                           {reports.flatMap(r => r.strengths).slice(0, 4).map((str, i) => (
                             <li key={i} className="flex gap-2 items-start text-xs text-slate-700 leading-normal">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                                <span>{str}</span>
                             </li>
                           ))}
                        </ul>
                      )}
                   </div>

                   <div className="glass-panel p-5 border-l-4 border-[#BF7E46]">
                      <h3 className="text-xs font-bold text-[#BF7E46] uppercase tracking-widest mb-3 flex items-center gap-1.5">
                         <Compass className="w-4 h-4" /> Study Recommendations
                      </h3>
                      {reports.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Recommendations will generate upon session evaluation.</p>
                      ) : (
                        <ul className="space-y-2">
                           {reports.flatMap(r => r.improvementAreas).slice(0, 4).map((opt, i) => (
                             <li key={i} className="flex gap-2 items-start text-xs text-slate-700 leading-normal">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#BF7E46] mt-1.5 shrink-0" />
                                <span>{opt}</span>
                             </li>
                           ))}
                        </ul>
                      )}
                   </div>
                </div>

                {/* History list */}
                <div className="glass-panel p-6">
                   <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-4 border-b border-white/10 pb-2">Completed Logs</h3>

                   {reports.length === 0 ? (
                     <div className="py-6 text-center text-slate-400 text-xs italic">
                        No previous evaluation sessions logged.
                     </div>
                   ) : (
                     <div className="space-y-3.5">
                        {reports.map((rep, index) => (
                          <div key={index} className="bg-white/40 border border-white/30 hover:bg-white/60 transition-colors p-4 rounded-3xl">
                             <div className="flex justify-between items-start gap-4 mb-2">
                                <div>
                                   <div className="font-extrabold text-slate-800 text-xs">{rep.subject} Final Scorecard</div>
                                   <div className="text-[9px] text-slate-400 mt-0.5">{new Date(rep.createdAt).toLocaleString()}</div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                   {rep.vivaScore !== undefined && (
                                     <span className="bg-[#FBEDD6] text-[#BF7E46] text-[10px] font-bold px-2 py-0.5 rounded-lg border border-[#BF7E46]/10">Viva: {rep.vivaScore}/10</span>
                                   )}
                                   {rep.examScore !== undefined && (
                                     <span className="bg-green-50 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-green-200">Written: {rep.examScore}/{rep.maxExamScore || 20}</span>
                                   )}
                                </div>
                             </div>
                             <p className="text-xs text-slate-500 bg-white/50 p-3 rounded-xl leading-relaxed">
                                "{rep.finalSummary}"
                             </p>
                          </div>
                        ))}
                     </div>
                   )}
                </div>

             </div>

          </div>
        ) : (
          <div className="glass-panel p-12 text-center text-slate-500 max-w-md mx-auto">
             <User className="w-12 h-12 text-[#BF7E46] mx-auto mb-4 animate-bounce" />
             <h3 className="text-lg font-black text-slate-900">No Student Profile Registered</h3>
             <p className="text-xs text-slate-400 mt-2">Click "Register Profile" above to initialize a college account instantly.</p>
          </div>
        )}

      </main>
    </div>
  );
}
