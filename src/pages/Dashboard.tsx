import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Plus, Users, BarChart2, ShieldAlert, MonitorOff, Building, 
  Download, Mic, FileText, Compass, ExternalLink, Filter, 
  Hourglass, PowerOff, Sparkles, CheckCircle 
} from "lucide-react";
import { store } from "../lib/store";
import { ActiveSession } from "../types";
import * as XLSX from "xlsx";

function ElapsedTimer({ startTime }: { startTime: number }) {
  const [elapsed, setElapsed] = useState("");

  useEffect(() => {
    const update = () => {
      const diff = Date.now() - startTime;
      if (diff < 0) {
        setElapsed("Upcoming");
        return;
      }
      const secs = Math.floor(diff / 1000);
      const mins = Math.floor(secs / 60);
      const hrs = Math.floor(mins / 60);
      
      const parts = [
        String(hrs).padStart(2, "0"),
        String(mins % 60).padStart(2, "0"),
        String(secs % 60).padStart(2, "0")
      ];
      setElapsed(parts.join(":"));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <span className="font-mono text-xs text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 inline-flex items-center gap-1">
      <Hourglass className="w-3 h-3 animate-spin" /> {elapsed}
    </span>
  );
}

export function Dashboard() {
  const [stats, setStats] = useState({ totalViva: 0, totalExam: 0, totalReports: 0, totalStudents: 0 });
  const [vivaSessions, setVivaSessions] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [activeSessions, setActiveSessions] = useState<ActiveSession[]>([]);

  // Filtering states
  const [filterDept, setFilterDept] = useState("All");
  const [filterSem, setFilterSem] = useState("All");
  const [filterClass, setFilterClass] = useState("All");
  const [filterSubject, setFilterSubject] = useState("");

  // Populate data
  const loadData = () => {
    const vList = store.getVivaSessions();
    const eList = store.getExams();
    const rList = store.getReports();
    const sList = store.getStudents();
    const actList = store.getActiveSessions();

    setVivaSessions(vList);
    setExams(eList);
    setReports(rList);
    setStudents(sList);
    setActiveSessions(actList);

    setStats({
      totalViva: vList.length,
      totalExam: eList.length,
      totalReports: rList.length,
      totalStudents: sList.length
    });
  };

  useEffect(() => {
    loadData();
    // Poll active sessions to sync with dynamic changes
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  // Filter lists dynamically based on faculty selection
  const filteredViva = vivaSessions.filter(s => {
    if (filterDept !== "All" && s.department !== filterDept) return false;
    if (filterSem !== "All" && s.semester !== filterSem) return false;
    if (filterClass !== "All" && s.class !== filterClass) return false;
    if (filterSubject && !s.subject.toLowerCase().includes(filterSubject.toLowerCase())) return false;
    return true;
  });

  const filteredExams = exams.filter(e => {
    if (filterDept !== "All" && e.department !== filterDept) return false;
    if (filterSem !== "All" && e.semester !== filterSem) return false;
    if (filterClass !== "All" && e.class !== filterClass) return false;
    if (filterSubject && !e.subject.toLowerCase().includes(filterSubject.toLowerCase())) return false;
    return true;
  });

  const filteredReports = reports.filter(r => {
    // Lookup student to match department, semester, class filters
    const matchingStudent = students.find(s => s.id === r.studentId);
    if (matchingStudent) {
      if (filterDept !== "All" && matchingStudent.department !== filterDept) return false;
      if (filterSem !== "All" && matchingStudent.semester !== filterSem) return false;
      if (filterClass !== "All" && matchingStudent.class !== filterClass) return false;
    }
    if (filterSubject && !r.subject.toLowerCase().includes(filterSubject.toLowerCase())) return false;
    return true;
  });

  // Manual deactivation handler
  const handleDeactivateSession = (sessionId: string) => {
    const fresh = activeSessions.filter(s => s.id !== sessionId);
    setActiveSessions(fresh);
    localStorage.setItem("active_sessions", JSON.stringify(fresh));
    alert("Active Session manual termination successfully executed across targeted client browsers.");
  };

  const exportGeneralReport = () => {
    if (!filteredReports.length) return alert('No matching filtered reports to export');

    const wb = XLSX.utils.book_new();

    // Sheet 1: Filtered Summary
    const wsOverall = XLSX.utils.json_to_sheet(filteredReports.map(r => ({
      'Student ID': r.studentId,
      'Student Name': r.studentName,
      'Subject': r.subject,
      'AI Viva Score (0-10)': r.vivaScore !== undefined ? r.vivaScore : 'N/A',
      'Written Exam Grade': r.examScore !== undefined ? `${r.examScore}/${r.maxExamScore || 20}` : 'N/A',
      'Overall Competency (%)': Math.round((((r.examScore || 0) / (r.maxExamScore || 20)) * 100 + (r.vivaScore || 0) * 10) / 2)
    })));
    XLSX.utils.book_append_sheet(wb, wsOverall, "Summary Grid");

    // Sheet 2: AI Strengths & Weaknesses Profiling
    const wsInsights = XLSX.utils.json_to_sheet(filteredReports.map(r => ({
      'Student Name': r.studentName,
      'Subject': r.subject,
      'Identified Core Strengths': r.strengths?.join(", "),
      'Remedial Weakness Clusters': r.weaknesses?.join(", "),
      'Study Path Recommendations': r.improvementAreas?.join(", "),
      'Final AI Summary': r.finalSummary
    })));
    XLSX.utils.book_append_sheet(wb, wsInsights, "AI Diagnostic Feedback");

    XLSX.writeFile(wb, `ExamOS_Assessment_Register_${filterClass}_${filterDept}.xlsx`);
  };

  return (
    <div className="min-h-screen md:h-screen flex flex-col md:flex-row p-4 md:p-6 text-slate-800 bg-transparent overflow-y-auto md:overflow-hidden font-sans">
      
      {/* Sidebar Nav (Desktop only) */}
      <nav className="w-20 hidden md:flex flex-col items-center justify-between py-8 bg-white/30 backdrop-blur-xl border border-white/40 rounded-[40px] shadow-2xl mr-6 h-full shrink-0">
        <div className="flex flex-col gap-8">
           <div className="w-12 h-12 bg-[#BF7E46] rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-[#BF7E46]/30">
             Ex
           </div>
           <Link to="/student-dashboard" className="p-3 bg-white/45 hover:bg-white rounded-xl transition-colors text-[#BF7E46]" title="Student Board">
             <Users className="w-5 h-5" />
           </Link>
           <Link to="/reports" className="p-3 bg-white/20 hover:bg-white rounded-xl transition-colors text-slate-600" title="Reports">
             <BarChart2 className="w-5 h-5" />
           </Link>
        </div>
        <div className="w-10 h-10 bg-white/60 rounded-full border border-white/40 overflow-hidden flex items-center justify-center font-bold text-[#BF7E46] cursor-pointer hover:bg-white transition-colors">
          <Link to="/" title="Sign Out">AD</Link>
        </div>
      </nav>

      {/* Mobile Header Nav */}
      <nav className="md:hidden glass-panel px-4 py-3 mb-4 flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-xl bg-[#BF7E46] flex items-center justify-center text-white font-extrabold text-sm">
             Ex
           </div>
           <span className="font-extrabold text-base tracking-tight text-slate-900">ExamOS AI</span>
        </div>
        <div className="flex gap-2">
           <Link to="/student-dashboard" className="text-xs font-bold text-[#BF7E46] px-2 py-1 bg-[#BF7E46]/10 rounded-lg">Student Portal</Link>
           <Link to="/" className="text-xs font-bold text-slate-500 px-2 py-1">Logout</Link>
        </div>
      </nav>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 md:grid-rows-6 gap-4 md:gap-6 h-full overflow-y-auto pb-safe md:pr-2">
        
        {/* Header Console */}
        <header className="col-span-1 md:col-span-12 md:row-span-1 flex flex-col xl:flex-row xl:items-center justify-between gap-4 px-2 py-1">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#BF7E46]/15 text-[#BF7E46] text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md border border-[#BF7E46]/10">ADMIN PRIVILEGES</span>
              <span className="text-slate-400 text-xs font-mono">• Node status: LIVE</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 mt-1">
              ExamOS AI <span className="text-[#BF7E46] font-medium">Faculty Console</span>
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button onClick={exportGeneralReport} className="glass-button px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-[#BF7E46]">
              <Download className="w-4 h-4" /> Export Report (XLSX)
            </button>
            <Link to="/reports" className="bg-[#BF7E46] text-white font-extrabold text-xs px-5 py-3 rounded-2xl shadow-lg shadow-[#BF7E46]/20 flex items-center gap-2 hover:bg-[#8D582D] transition-colors">
               <BarChart2 className="w-4 h-4" /> Open Grade Center
            </Link>
          </div>
        </header>

        {/* Global Targeting Search Filters — col-span-12 */}
        <section className="col-span-1 md:col-span-12 bg-white/40 border border-white/60 p-4 rounded-3xl backdrop-blur-md flex flex-col gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Filter className="w-4 h-4 text-[#BF7E46]" />
            <span>Targeting & Search Queries Filters</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            
            <div>
              <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Academic Structure</span>
              <select 
                value={filterDept} 
                onChange={e => setFilterDept(e.target.value)}
                className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="All">All Institutions</option>
                <option value="Degree">Degree</option>
                <option value="Diploma">Diploma</option>
                <option value="Engineering">Engineering</option>
                <option value="Polytechnic">Polytechnic</option>
              </select>
            </div>

            <div>
              <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Department</span>
              <select 
                value={filterDept} 
                onChange={e => setFilterDept(e.target.value)}
                className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="All">All Departments</option>
                <option value="Computer Engineering">Computer Engineering</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
                <option value="Electrical">Electrical</option>
                <option value="Electronics">Electronics</option>
                <option value="Other Departments">Other Departments</option>
              </select>
            </div>

            <div>
              <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Semester</span>
              <select 
                value={filterSem} 
                onChange={e => setFilterSem(e.target.value)}
                className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="All">All Semesters</option>
                {Array.from({ length: 8 }, (_, i) => (
                  <option key={i} value={`Semester ${i + 1}`}>{`Semester ${i + 1}`}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Class Code</span>
              <select 
                value={filterClass} 
                onChange={e => setFilterClass(e.target.value)}
                className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="All">All Classes</option>
                <option value="CE-A">CE-A</option>
                <option value="CE-B">CE-B</option>
                <option value="IT-A">IT-A</option>
                <option value="ME-A">ME-A</option>
                <option value="CE Sem 4">CE Sem 4</option>
                <option value="IT Sem 6">IT Sem 6</option>
                <option value="Mechanical Sem 3">Mechanical Sem 3</option>
              </select>
            </div>

            <div className="col-span-2 md:col-span-1">
              <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Search Subject</span>
              <input 
                type="text" 
                value={filterSubject} 
                onChange={e => setFilterSubject(e.target.value)}
                placeholder="e.g. Networks..."
                className="w-full bg-white/80 border border-white/40 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none"
              />
            </div>

          </div>
        </section>

        {/* Real-time Active Sessions Tracking Hub — col-span-8 row-span-3 */}
        <section className="col-span-1 md:col-span-8 md:row-span-3 glass-panel p-5 relative flex flex-col overflow-hidden min-h-[320px]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#BF7E46]/5 rounded-bl-[100px] pointer-events-none"></div>
          
          <div className="flex justify-between items-start mb-4 relative z-10 border-b border-slate-200/40 pb-3">
            <div>
              <h2 className="text-base font-black text-slate-900 uppercase tracking-tight">Real-Time Active Sessions</h2>
              <p className="text-slate-500 text-xs mt-0.5 font-medium">Currently active proctored evaluations visible to targeted طلاب / students.</p>
            </div>
            <div className="flex items-center gap-2 bg-[#FBEDD6] px-3 py-1 rounded-full border border-[#BF7E46]/20">
              <div className="w-2 h-2 bg-[#BF7E46] rounded-full animate-pulse"></div>
              <span className="text-[9px] font-black text-[#BF7E46] uppercase">ExamOS AI Engine active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1 overflow-hidden">
             
             {/* Dynamic ticking active list */}
             <div className="md:col-span-7 flex flex-col bg-white/20 p-4 rounded-3xl border border-white/30 overflow-y-auto custom-scrollbar min-h-[140px]">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-3">Live Active Windows</span>
                {activeSessions.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-xs text-slate-400 italic">No exams/vivas active. Use compile tools to deploy.</div>
                ) : (
                  <div className="space-y-3 flex-1">
                     {activeSessions.map((session) => (
                       <div key={session.id} className="bg-white/70 p-3.5 rounded-2xl border border-white/40 shadow-sm flex flex-col gap-2">
                          <div className="flex justify-between items-start">
                             <div>
                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase mr-1.5 ${
                                  session.type === 'viva' ? 'bg-[#FBEDD6] text-[#BF7E46] border border-[#BF7E46]/10' : 'bg-[#97C6E0]/20 text-[#2B617E]'
                                }`}>
                                   {session.type.toUpperCase()}
                                </span>
                                <span className="text-xs font-black text-slate-800 leading-tight block mt-1">{session.name}</span>
                             </div>
                             
                             <button 
                               onClick={() => handleDeactivateSession(session.id)}
                               className="text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 px-2 py-1 rounded-lg border border-red-200 flex items-center gap-1 transition-colors shrink-0"
                               title="Force shutdown active window"
                             >
                                <PowerOff className="w-3 h-3" /> Deactivate
                             </button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2 mt-1">
                             <div className="text-[10px] font-bold text-slate-500">
                               Target: <span className="text-slate-800 bg-[#97C6E0]/10 px-1.5 py-0.5 rounded text-[9px]">{session.targetClass}</span>
                             </div>
                             
                             {/* Live clock ticking */}
                             <ElapsedTimer startTime={session.startTime} />
                          </div>
                       </div>
                     ))}
                  </div>
                )}
             </div>

             {/* Dynamic compiler shortcuts */}
             <div className="md:col-span-5 flex flex-col gap-3 min-h-[140px]">
                <Link to="/viva/new" className="flex-1 border border-[#BF7E46]/20 bg-[#FBEDD6]/35 hover:bg-[#FBEDD6]/60 rounded-3xl flex flex-col items-center justify-center p-4 transition-all">
                   <Mic className="w-5 h-5 text-[#BF7E46] mb-1.5" />
                   <span className="text-xs font-black text-slate-800 leading-none">Compile Live AI Viva</span>
                   <span className="text-[9px] text-slate-400 mt-1 font-semibold text-center">Enable adaptive oral proctored sandbox</span>
                </Link>
                <Link to="/exam/new" className="flex-1 border border-[#97C6E0]/30 bg-[#97C6E0]/5 hover:bg-[#97C6E0]/15 rounded-3xl flex flex-col items-center justify-center p-4 transition-all">
                   <FileText className="w-5 h-5 text-[#2B617E] mb-1.5" />
                   <span className="text-xs font-black text-slate-800 leading-none">Publish Written Exam</span>
                   <span className="text-[9px] text-slate-400 mt-1 font-semibold text-center">Deliver objective, subjective grades sheets</span>
                </Link>
             </div>

          </div>
        </section>

        {/* Live Analytics Bento — col-span-4 row-span-3 */}
        <section className="col-span-1 md:col-span-4 md:row-span-3 grid grid-cols-1 gap-4 shrink-0">
          
          <div className="glass-card p-5 flex flex-col justify-between">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between items-center">
               <span>Institution Metrics</span>
               <Users className="w-4 h-4 text-[#BF7E46]" />
            </h3>
            <div className="grid grid-cols-2 gap-3 flex-1 items-center">
              <div className="bg-white/40 p-3.5 rounded-2xl border border-white/20">
                <div className="text-xl font-black text-slate-900">{stats.totalStudents}</div>
                <div className="text-[9px] text-slate-400 font-bold uppercase mt-1">Students</div>
              </div>
              <div className="bg-white/40 p-3.5 rounded-2xl border border-white/40">
                <div className="text-xl font-black text-slate-900">{stats.totalViva}</div>
                <div className="text-[9px] text-slate-400 font-bold uppercase mt-1">Oral Vivas</div>
              </div>
            </div>
          </div>
          
          <div className="glass-card p-5 flex flex-col justify-between">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between items-center">
                <span>Evaluation Feed</span>
                <BarChart2 className="w-4 h-4 text-green-600 animate-bounce" />
             </h3>
             <div className="bg-white/30 p-4 rounded-xl border border-white/20 flex-1 flex items-center justify-between">
                <div>
                   <div className="text-2xl font-black text-[#BF7E46]">{filteredReports.length}</div>
                   <div className="text-[9px] text-slate-400 font-extrabold uppercase leading-none mt-1">Filtered Reports</div>
                </div>
                <Link to="/reports" className="text-[10px] font-black text-[#BF7E46] bg-[#FBEDD6] px-3.5 py-2.5 rounded-xl border border-[#BF7E46]/20 hover:bg-[#BF7E46] hover:text-white transition-all text-center">
                   Grade Center
                </Link>
             </div>
          </div>

        </section>

        {/* Existing Exam Sheets Library list — col-span-4 row-span-2 */}
        <section className="col-span-1 md:col-span-4 md:row-span-2 glass-panel p-5 flex flex-col min-h-[220px]">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3 flex items-center justify-between border-b border-white/10 pb-2">
             <span>Exam Library ({filteredExams.length})</span>
             <Compass className="w-4 h-4 text-[#BF7E46]" />
          </h3>
          <div className="flex-1 bg-white/20 rounded-2xl p-2.5 border border-white/35 overflow-y-auto custom-scrollbar">
             {filteredExams.length === 0 ? (
               <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">No matching exams.</div>
             ) : (
               <div className="space-y-2">
                 {filteredExams.map((ex) => (
                   <div key={ex.id} className="flex justify-between items-center bg-white/50 p-2.5 rounded-xl text-xs gap-2 border border-white/30">
                     <span className="font-bold text-slate-700 truncate pr-1" title={ex.title}>{ex.title}</span>
                     <Link to={`/exam/${ex.id}`} className="shrink-0 bg-green-50/20 text-green-700 border border-green-200 font-bold px-2 py-1 rounded hover:bg-green-600 hover:text-white transition-all">Take</Link>
                   </div>
                 ))}
               </div>
             )}
          </div>
        </section>

        {/* Copied Vivas Sandbox list — col-span-8 row-span-2 */}
        <section className="col-span-1 md:col-span-8 md:row-span-2 glass-panel p-5 flex flex-col min-h-[220px]">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3 flex items-center justify-between border-b border-white/10 pb-2">
             <span>Oral Viva Sandbox Registry ({filteredViva.length})</span>
             <Mic className="w-4 h-4 text-[#BF7E46]" />
          </h3>
          <div className="flex-1 bg-white/20 rounded-2xl p-2.5 border border-white/35 overflow-y-auto custom-scrollbar">
             {filteredViva.length === 0 ? (
               <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">No matching viva sandboxes compiled yet.</div>
             ) : (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                 {filteredViva.map((session) => (
                   <div key={session.id} className="flex justify-between items-center bg-white/50 p-2.5 rounded-xl text-xs border border-white/30">
                     <div className="overflow-hidden">
                        <span className="font-black text-slate-700 block truncate">{session.subject}</span>
                        <span className="text-[10px] text-slate-400 block truncate font-medium">{session.topic}</span>
                     </div>
                     <Link to={`/viva/${session.id}`} className="shrink-0 bg-amber-50 text-amber-700 border border-amber-200 font-bold px-3 py-1.5 rounded-xl hover:bg-[#BF7E46] hover:text-white transition-all flex items-center gap-1">
                        Go <ExternalLink className="w-3 h-3" />
                     </Link>
                   </div>
                 ))}
               </div>
             )}
          </div>
        </section>

      </main>
    </div>
  );
}
