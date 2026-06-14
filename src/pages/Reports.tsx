import { useState, useEffect } from "react";
import { Link as RouterLink } from "react-router-dom";
import { ArrowLeft, BookOpen, User, Star, Download, TrendingUp, Filter, BarChart, Sparkles, AlertCircle } from "lucide-react";
import { store } from "../lib/store";
import * as XLSX from "xlsx";

export function Reports() {
  const [reports, setReports] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);

  // Filtering matrices
  const [filterDept, setFilterDept] = useState("All");
  const [filterSem, setFilterSem] = useState("All");
  const [filterClass, setFilterClass] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setReports(store.getReports().reverse());
    setStudents(store.getStudents());
  }, []);

  const filteredReports = reports.filter(r => {
    // Lookup associated student details
    const student = students.find(s => s.id === r.studentId || s.name.toLowerCase() === r.studentName.toLowerCase());
    if (student) {
      if (filterDept !== "All" && student.department !== filterDept) return false;
      if (filterSem !== "All" && student.semester !== filterSem) return false;
      if (filterClass !== "All" && student.class !== filterClass) return false;
    }
    
    if (searchQuery && !r.studentName.toLowerCase().includes(searchQuery.toLowerCase()) && !r.subject.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  const exportSingleReport = (report: any) => {
    const wb = XLSX.utils.book_new();

    const wsSummary = XLSX.utils.json_to_sheet([{
      'Student Name': report.studentName,
      'Subject': report.subject,
      'Date Generated': new Date(report.createdAt).toLocaleDateString(),
      'AI Overall Score': report.vivaScore !== undefined ? report.vivaScore : (report.examScore || 0),
      'ExamOS Diagnostic Summary': report.finalSummary,
      'Identified Strengths': report.strengths?.join(", "),
      'Improvement Suggested': report.improvementAreas?.join(", ")
    }]);
    
    let wsInteractions;
    if (report.vivaSession?.interactions) {
        wsInteractions = XLSX.utils.json_to_sheet(report.vivaSession.interactions.map((i:any, index:number) => ({
            'Q.Index': index + 1,
            'Question': i.question,
            'Answer Submitted': i.answer,
            'Acquired Score (0-10)': i.score,
            'Feedback': i.feedback
        })));
    }
    
    XLSX.utils.book_append_sheet(wb, wsSummary, "Diagnostic Overview");
    if (wsInteractions) {
       XLSX.utils.book_append_sheet(wb, wsInteractions, "Q&A Level Details");
    }

    XLSX.writeFile(wb, `${report.studentName.replace(/\s+/g, '_')}_Academic_Assessment.xlsx`);
  };

  const handleClearFilters = () => {
    setFilterDept("All");
    setFilterSem("All");
    setFilterClass("All");
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen bg-transparent p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-5xl mx-auto">
        
        <RouterLink to="/dashboard" className="inline-flex items-center gap-2 text-xs font-black text-slate-500 hover:text-slate-900 mb-6 uppercase tracking-widest transition-colors">
          <ArrowLeft className="w-4 h-4" /> Exit Grade Center
        </RouterLink>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
               <span className="bg-[#BF7E46]/10 text-[#BF7E46] text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border border-[#BF7E46]/20">Registrar Access</span>
               <span className="text-xs text-slate-400 font-mono">• Status: Synced</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-950">AI Evaluation Reports</h1>
            <p className="text-xs text-slate-500 font-semibold">Consolidated score log derived from active viva voce and subject assessments.</p>
          </div>
        </div>

        {/* Filters Matrix */}
        <section className="bg-white/40 border border-white/60 p-4 rounded-3xl backdrop-blur-md mb-6 flex flex-col gap-3">
           <div className="flex justify-between items-center text-xs font-bold text-slate-700">
              <span className="flex items-center gap-1.5"><Filter className="w-4 h-4 text-[#BF7E46]" /> Filter Evaluations Registers</span>
              {(filterDept !== "All" || filterSem !== "All" || filterClass !== "All" || searchQuery) && (
                <button onClick={handleClearFilters} className="text-[10px] text-red-600 hover:underline">Clear Filters</button>
              )}
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Department</span>
                <select 
                  value={filterDept} 
                  onChange={e => setFilterDept(e.target.value)}
                  className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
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
                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Semester</span>
                <select 
                  value={filterSem} 
                  onChange={e => setFilterSem(e.target.value)}
                  className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
                >
                  <option value="All">All Semesters</option>
                  {Array.from({ length: 8 }, (_, i) => (
                    <option key={i} value={`Semester ${i + 1}`}>{`Semester ${i + 1}`}</option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Class segment</span>
                <select 
                  value={filterClass} 
                  onChange={e => setFilterClass(e.target.value)}
                  className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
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

              <div>
                <span className="block text-[8px] text-slate-400 font-black uppercase mb-1">Search Keywords</span>
                <input 
                  type="text"
                  placeholder="e.g. Student name / subject..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white/80 border border-white/40 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 focus:outline-none"
                />
              </div>
           </div>
        </section>

        {/* Reports register list */}
        {filteredReports.length === 0 ? (
          <div className="glass-panel p-12 text-center text-slate-500 italic">
             <div className="w-16 h-16 bg-[#FBEDD6] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#BF7E46]/10 shadow-sm text-[#BF7E46]">
                <BookOpen className="w-6 h-6" />
             </div>
             No evaluation registers matching the selected filters found.
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {filteredReports.map((report, i) => {
              const combined = report.vivaScore !== undefined ? report.vivaScore : (report.examScore || 0);
              const maxScale = report.vivaScore !== undefined ? 10 : 20;
              return (
                <div key={report.id || i} className="glass-panel p-6 md:p-8 relative border-t border-white/20">
                   
                   <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                     <div className="flex items-start gap-4">
                       <div className="w-12 h-12 bg-[#FBEDD6] border border-[#BF7E46]/15 rounded-2xl flex items-center justify-center text-[#BF7E46] shrink-0">
                          <User className="w-5 h-5" />
                       </div>
                       <div>
                         <h2 className="text-xl font-black text-slate-900 leading-none mb-1.5">{report.studentName}</h2>
                         <div className="flex flex-wrap items-center gap-2">
                           <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-slate-200">{report.subject}</span>
                           <span className="text-[10px] text-slate-400 font-semibold">{new Date(report.createdAt).toLocaleDateString()}</span>
                           {report.vivaScore !== undefined && (
                             <span className="bg-amber-100/60 text-amber-700 border border-amber-200/50 text-[9px] font-black px-1.5 py-0.5 rounded">Adaptive Oral Viva</span>
                           )}
                           {report.examScore !== undefined && (
                             <span className="bg-green-100/60 text-green-700 border border-green-200/50 text-[9px] font-black px-1.5 py-0.5 rounded">Subjective Written</span>
                           )}
                         </div>
                       </div>
                     </div>

                     <div className="flex items-center gap-3">
                       <div className="bg-[#FBEDD6] px-4 py-2 rounded-2xl border border-[#BF7E46]/10 flex flex-col items-center">
                          <span className="text-[9px] font-black text-[#BF7E46] uppercase tracking-wider">Acquired Score</span>
                          <span className="text-lg font-black text-slate-800">{combined}<span className="text-xs font-semibold text-slate-500">/{maxScale}</span></span>
                       </div>
                       <button onClick={() => exportSingleReport(report)} className="glass-button p-3 text-[#BF7E46] hover:text-white hover:bg-[#BF7E46] rounded-2xl transition-all" title="Compile Excel Report">
                         <Download className="w-4 h-4" />
                       </button>
                     </div>
                   </div>
                   
                   <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div className="bg-white/40 border border-white/40 rounded-2xl p-4 shadow-sm">
                         <h3 className="text-xs font-black uppercase tracking-wider text-green-700 flex items-center gap-1.5 mb-3">
                           <Star className="w-4 h-4" /> Core Key Strengths
                         </h3>
                         <ul className="space-y-2">
                           {report.strengths?.map((s:string, idx:number) => (
                             <li key={idx} className="flex gap-2 text-xs font-semibold text-slate-600"><span className="text-green-500">•</span> {s}</li>
                           ))}
                         </ul>
                      </div>
                      <div className="bg-white/40 border border-white/40 rounded-2xl p-4 shadow-sm">
                         <h3 className="text-xs font-black uppercase tracking-wider text-[#BF7E46] flex items-center gap-1.5 mb-3">
                           <TrendingUp className="w-4 h-4" /> Recommended Remediations
                         </h3>
                         <ul className="space-y-2">
                           {report.improvementAreas?.map((s:string, idx:number) => (
                             <li key={idx} className="flex gap-2 text-xs font-semibold text-slate-600"><span className="text-[#BF7E46]">•</span> {s}</li>
                           ))}
                         </ul>
                      </div>
                   </div>

                   <div className="bg-[#FBEDD6]/20 border border-[#BF7E46]/10 rounded-2xl p-5 relative">
                      <div className="absolute -top-3 left-6 bg-white border border-[#BF7E46]/10 px-3 py-1 rounded-full text-[9px] font-black text-[#BF7E46] uppercase tracking-wider shadow-sm">
                        ExamOS AI Diagnostic Review
                      </div>
                      <p className="text-slate-700 leading-relaxed text-xs font-semibold mt-2">"{report.finalSummary}"</p>
                   </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
