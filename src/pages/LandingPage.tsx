import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { 
  ArrowRight, Brain, FileText, CheckCircle, BarChart3, 
  Mic, Sparkles, BookOpen, Layers, ShieldCheck, Download, 
  Zap, Compass, UserCheck
} from "lucide-react";

export function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-transparent pb-16">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#BF7E46]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#97C6E0]/20 rounded-full blur-3xl pointer-events-none" />

      {/* Floating Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto glass-panel px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#BF7E46] flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-[#BF7E46]/30">
              Ex
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-slate-800 block">ExamOS AI</span>
              <span className="text-[9px] uppercase tracking-widest text-[#BF7E46] font-bold">Operating System</span>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-8 text-xs font-bold uppercase tracking-wider text-slate-600">
            <a href="#features" className="hover:text-brand-primary transition-colors">Core Engine</a>
            <a href="#viva" className="hover:text-brand-primary transition-colors">AI Viva</a>
            <a href="#exam" className="hover:text-brand-primary transition-colors">AI Written</a>
            <a href="#reports" className="hover:text-brand-primary transition-colors">Analytics</a>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/student-dashboard" className="glass-button px-4 py-2 text-xs font-bold text-slate-700 hover:bg-white/80">
              Student Portal
            </Link>
            <Link to="/dashboard" className="bg-[#BF7E46] text-white px-5 py-2.5 rounded-2xl text-xs font-extrabold shadow-lg shadow-[#BF7E46]/20 hover:bg-[#8D582D] transition-all">
              Faculty Console
            </Link>
          </div>
        </div>
      </nav>

      {/* Section 1: Hero */}
      <section className="pt-40 pb-16 px-6 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 bg-white/40 border border-white/60 px-4 py-1.5 rounded-full text-xs font-bold text-[#BF7E46] shadow-sm mb-4">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Launching ExamOS v1.1 • Hackathon Edition
            </div>
            
            <h1 className="text-5xl md:text-8xl font-black tracking-tight text-slate-900 leading-none">
              The Intelligent <br />
              <span className="text-gradient">Examination OS</span>
            </h1>
            
            <p className="text-base md:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed font-medium">
              A comprehensive evaluation suite powered by ExamOS AI. Launch fully interactive verbal Viva Voce modules, perform cognitive-concept matching on subjective paper responses, and compile dynamic multi-sheet analytics logs in real-time.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6 max-w-md mx-auto">
              <Link to="/viva/new" className="w-full bg-[#BF7E46] text-white text-sm font-bold py-4 px-6 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-transform shadow-xl shadow-[#BF7E46]/20 flex items-center justify-center gap-2">
                Launch Live Viva Node <Mic className="w-4 h-4 ml-1" />
              </Link>
              <Link to="/dashboard" className="w-full glass-button text-slate-700 text-sm font-bold py-4 px-6 flex items-center justify-center gap-2">
                Faculty Workspace <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Real-time Live Analytics Bento */}
      <section className="py-8 px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-card p-6 flex flex-col justify-between">
             <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mb-1">AI CORE RELIABILITY</div>
             <div className="text-3xl font-black text-[#BF7E46]">98.9%</div>
             <div className="text-xs text-slate-500 font-medium mt-2">Active proctoring and real-time conceptual alignment index.</div>
          </div>
          <div className="glass-card p-6 flex flex-col justify-between">
             <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mb-1">EVALUATION SPEED</div>
             <div className="text-3xl font-black text-[#BF7E46]">&lt; 1.8s</div>
             <div className="text-xs text-slate-500 font-medium mt-2">Instant assessment feedback loops powered by the ExamOS AI evaluation engine.</div>
          </div>
          <div className="glass-card p-6 flex flex-col justify-between">
             <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mb-1">MULTIPLE CHANNELS</div>
             <div className="text-3xl font-black text-slate-800">Voice + Text</div>
             <div className="text-xs text-slate-500 font-medium mt-2">Adapts automatically between subjective essays and adaptive vocal oral defense.</div>
          </div>
          <div className="glass-card p-6 flex flex-col justify-between">
             <div className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mb-1">EXPORT FORMATS</div>
             <div className="text-3xl font-black text-[#BF7E46]">XLSX + PDF</div>
             <div className="text-xs text-slate-500 font-medium mt-2">One-click compile of multi-faceted progress indices.</div>
          </div>
        </div>
      </section>

      {/* Section 3: AI Viva Engine Showcase */}
      <section id="viva" className="py-20 px-6 relative z-10 bg-white/10 backdrop-blur-sm border-y border-white/20 my-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-6">
              <span className="bg-[#BF7E46]/10 text-[#BF7E46] font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border border-[#BF7E46]/20">High Dynamic Module</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-800">Adaptive AI Oral Viva</h2>
              <p className="text-slate-600 text-sm leading-relaxed font-semibold">
                Traditional exam templates cannot evaluate a student's cognitive limits. ExamOS launches an active vocal/conversational agent that analyzes responses, challenges logic, asks custom follow-up questions tailored to prior inputs, and tracks conceptual fluency.
              </p>
              <div className="space-y-3.5 pt-2">
                 <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded bg-green-500/10 flex items-center justify-center text-green-600 shrink-0 mt-0.5"><CheckCircle className="w-3.5 h-3.5" /></div>
                    <span className="text-xs text-slate-700 font-medium">Auto difficulty-scaling based on correctness depth list.</span>
                 </div>
                 <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded bg-green-500/10 flex items-center justify-center text-green-600 shrink-0 mt-0.5"><CheckCircle className="w-3.5 h-3.5" /></div>
                    <span className="text-xs text-slate-700 font-medium">Syllabus compliance mapping—adheres strictly to uploaded files.</span>
                 </div>
                 <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded bg-green-500/10 flex items-center justify-center text-green-600 shrink-0 mt-0.5"><CheckCircle className="w-3.5 h-3.5" /></div>
                    <span className="text-xs text-slate-700 font-medium">Generates instant Strengths and Weaknesses lists.</span>
                 </div>
              </div>
              <div className="pt-4">
                 <Link to="/viva/new" className="inline-flex items-center gap-2 bg-slate-900 text-white font-bold text-xs px-6 py-3.5 rounded-xl hover:bg-slate-800 transition-colors">
                    Try AI Viva Now <ArrowRight className="w-4 h-4" />
                 </Link>
              </div>
            </div>

            {/* Interactive Demo Preview Card */}
            <div className="lg:col-span-7 glass-panel p-8 relative">
               <div className="flex justify-between items-center mb-6 border-b border-white/20 pb-4">
                  <div className="flex items-center gap-2">
                     <span className="w-3 h-3 rounded-full bg-red-400" />
                     <span className="w-3 h-3 rounded-full bg-yellow-400" />
                     <span className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <span className="text-[10px] font-black text-slate-700 uppercase bg-[#FBEDD6] px-3 py-1 rounded-full border border-slate-300">EXAMOS AI EXAMINER</span>
               </div>
               
               <div className="space-y-4">
                  <div className="bg-slate-900/5 p-4 rounded-3xl border border-white/40 max-w-[85%]">
                     <span className="block text-[10px] font-bold text-slate-400 mb-1">AI EXAMINER:</span>
                     <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                       Explain how positional embeddings help a Transformer understand sequence order, and what happens if we remove them?
                     </p>
                  </div>

                  <div className="bg-brand-primary/5 p-4 rounded-3xl border border-brand-primary/20 max-w-[85%] ml-auto text-right">
                     <span className="block text-[10px] font-bold text-brand-primary mb-1">STUDENT DEFENSE:</span>
                     <p className="text-xs text-slate-700 leading-relaxed font-semibold">
                       Since Attention modules process all tokens in parallel, they are permutation invariant. Removing embeddings makes it a bag-of-words.
                     </p>
                  </div>

                  <div className="bg-slate-900/5 p-4 rounded-3xl border border-white/40 max-w-[85%]">
                     <span className="block text-[10px] font-bold text-slate-400 mb-1">AI ADAPTIVE FOLLOW-UP:</span>
                     <p className="text-xs text-slate-700 leading-relaxed font-semibold text-brand-primary">
                       Correct! Since you noted permutation invariance, how does the sinusoidal frequency formulation used by Vaswani et al. generalize to longer sequences?
                     </p>
                  </div>
               </div>
            </div>
        </div>
      </section>

      {/* Section 4: AI Written Exam showcase */}
      <section id="exam" className="py-16 px-6 relative z-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-6 order-last lg:order-first glass-panel p-8">
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">COMPREHENSIVE TEST BLUEPRINT</h3>
               <div className="space-y-4">
                  <div className="bg-white/50 p-4 rounded-2xl border border-white/40">
                     <div className="flex justify-between font-bold text-xs text-slate-700 mb-1.5">
                        <span>Q1. Convolutional Layer Translation Invariance</span>
                        <span className="text-[#BF7E46]">Subjective • 15 Marks</span>
                     </div>
                     <p className="text-[11px] text-slate-500 leading-relaxed">Student elaborates on kernel convolutions, weight sharing, and max pooling operations.</p>
                  </div>
                  <div className="bg-white/50 p-4 rounded-2xl border border-white/40">
                     <div className="flex justify-between font-bold text-xs text-slate-700 mb-1.5">
                        <span>Q2. Multi-Class Softmax Activation Range</span>
                        <span className="text-[#BF7E46]">MCQ • 5 Marks</span>
                     </div>
                     <div className="grid grid-cols-2 gap-2 text-[10px] font-bold">
                        <div className="bg-green-100 text-green-700 border border-green-200 p-2 rounded-lg">Correct: sum to 1 [0, 1]</div>
                        <div className="bg-white p-2 rounded-lg h-full border border-slate-100 text-slate-400 flex items-center justify-center">sum to 1 [-1, 1]</div>
                     </div>
                  </div>
               </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <span className="bg-[#97C6E0]/20 text-[#2B617E] font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border border-[#97C6E0]/40">Cognitive Alignment</span>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-800">Intelligent Examination</h2>
              <p className="text-slate-600 text-sm leading-relaxed font-semibold">
                Generate papers with automatic grading rules. Faculty can construct mixed subjective and multiple-choice grids. When submitted, the AI translates textual structures into conceptual logic maps to verify whether keys and formulas are satisfied.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-white/40 p-4 rounded-2xl border border-white/30">
                    <span className="block text-xl font-bold text-slate-800">Concept Match</span>
                    <span className="text-[11px] text-slate-500 font-medium">Semantic matching allows variations in vocabulary while guarding content integrity.</span>
                 </div>
                 <div className="bg-white/40 p-4 rounded-2xl border border-white/30">
                    <span className="block text-xl font-bold text-slate-800">Concept Gaps</span>
                    <span className="text-[11px] text-slate-500 font-medium">Extracts exactly what keywords or mathematical proofs were missing in the text response.</span>
                 </div>
              </div>
            </div>

        </div>
      </section>

      {/* Section 5: Future Modules & Call To Action */}
      <section id="reports" className="py-20 px-6 relative z-10 max-w-7xl mx-auto space-y-12">
        
        <div className="text-center space-y-3 max-w-2xl mx-auto">
           <span className="bg-green-500/10 text-green-600 font-bold text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border border-green-500/20">Future Ready Ecosystem</span>
           <h2 className="text-3xl md:text-5xl font-black text-slate-800">Visionary Proctoring Suite</h2>
           <p className="text-xs text-slate-500 font-medium">We design with foresight. Observe our mapped blueprints for advanced institution checks.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
           <div className="glass-card p-6 relative overflow-hidden group hover:scale-[1.01] transition-transform">
              <div className="absolute top-3 right-4 bg-slate-800 text-[8px] text-white font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">Planned Roadmap</div>
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mb-4 text-slate-400 group-hover:scale-110 transition-transform">
                 <Layers className="w-5 h-5 text-brand-primary" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Biometric Face & Gaze Tracking</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Active webcam tracking to detect frame exits or external coaching signals.</p>
           </div>
           
           <div className="glass-card p-6 relative overflow-hidden group hover:scale-[1.01] transition-transform">
              <div className="absolute top-3 right-4 bg-slate-800 text-[8px] text-white font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">Planned Roadmap</div>
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mb-4 text-slate-400 group-hover:scale-110 transition-transform">
                 <ShieldCheck className="w-5 h-5 text-brand-primary" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Dynamic Tab Lock & Browser Freezes</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Flags immediate screen switches, system notifications, or clipboard usage protocols.</p>
           </div>

           <div className="glass-card p-6 relative overflow-hidden group hover:scale-[1.01] transition-transform">
              <div className="absolute top-3 right-4 bg-slate-800 text-[8px] text-white font-black px-2 py-0.5 rounded-full uppercase tracking-tighter">Planned Roadmap</div>
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mb-4 text-slate-400 group-hover:scale-110 transition-transform">
                 <Layers className="w-5 h-5 text-brand-primary" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Multi-College Verification Vault</h4>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Cryptographic hash logging of final scorecard credentials via public registries.</p>
           </div>
        </div>

        {/* Big Portal Gateway Card */}
        <div className="glass-panel p-10 md:p-14 text-center relative overflow-hidden max-w-4xl mx-auto border-t-2 border-white/55">
           <div className="absolute top-0 right-0 w-32 h-32 bg-[#BF7E46]/10 rounded-bl-full pointer-events-none" />
           <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 leading-tight">Enter the Assessment Gateway</h2>
           <p className="text-slate-500 text-sm max-w-xl mx-auto mb-8 font-medium">Select your portal destination below to evaluate active classes or check your comprehensive academic trend charts.</p>
           
           <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
              <Link to="/dashboard" className="w-full bg-[#BF7E46] text-white hover:bg-[#8D582D] py-4 rounded-2xl font-black text-sm shadow-xl shadow-brand-primary/20 flex items-center justify-center gap-2">
                 <UserCheck className="w-4 h-4" /> Go to Faculty Console
              </Link>
              <Link to="/student-dashboard" className="w-full bg-slate-800 text-white hover:bg-slate-900 py-4 rounded-2xl font-black text-sm shadow-xl flex items-center justify-center gap-2">
                 <Compass className="w-4 h-4" /> Go to Student Gateway
              </Link>
           </div>
        </div>

      </section>

    </div>
  );
}
