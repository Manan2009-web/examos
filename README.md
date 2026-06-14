# ExamOS AI 🎓
### *Intelligent Examination Operating System — Hackathon-Ready MVP*

ExamOS AI is a premium, Apple-inspired evaluation operating system designed for universities and colleges. It automates high-stake oral **Viva Voce** and **Written Exams**, utilizing the **Gemini API** on the server-side to conduct adaptive, syllabus-compliant student assessments, instantly calculate scores, pinpoint missing knowledge concepts, and generate downloadable multi-sheet Excel reports.

---

## 🎨 Visual Paradigm: Liquid Glass Bento Style
The application features a premium high-density **Liquid Glass Bento Grid** theme:
* **Brand Color Matrix:** Primary Accent (`#BF7E46` Ochre-Bronze), Secondary Soft Base (`#FBEDD6` Warm Cream), and Highlight Accent (`#97C6E0` Cool Mint).
* **Styling Cues:** Frosted glass backing filters, subtle backdrop blurs, crisp high-contrast text typography pairing *Inter* and *JetBrains Mono*, fluid framer-motion micro-animations, and minimal margins for high data density.

---

## 🚀 Key Modules & Functional Architecture

### 1. Adaptive AI Oral Viva
* **Dynamic Syllabus Upload:** Faculty members can input subject titles, topics, or directly upload/drag-and-drop reference syllabus files.
* **Conversational Adaptivity:** The Gemini examiner starts with a foundational syllabus query, parses the student’s conversational reply, and continuously asks customized follow-up questions to probe the student's boundaries of knowledge.
* **Granular Grading:** Every conversational turn is graded, outputting constructive performance critiques and marking strengths and remedial directions.

### 2. Smart Written Examinations
* **Structured Test Builder:** Build multi-modal tests matching MCQ items alongside subjective long-answer essay forms.
* **Comprehensive Written Evaluations:** Subjective answers are translated into logical concept maps that are evaluated by the AI, highlighting exact vocabulary gaps or missing proof formulas.

### 3. Integrated Grade & Analytics Center
* **Unified Metrics:** Instantly review completed class assessments, class averages, and total participants.
* **Professional SheetJS Excel Exporting:** Compile comprehensive evaluations into standard `.xlsx` files with **three dedicated sheets**:
  1. **Student Results (Summary)**: High-level scores and general accuracy indices.
  2. **Question Analysis**: Deep item-by-item scoring breakdowns and critiques.
  3. **AI Feedback**: Consolidated lists of strengths, weaknesses, and remedial pathways.

### 4. Interactive Student Portal Gateway
* **Profile Selection:** Dynamically mock and test multiple seeded student profiles (such as *Arjun Mehta* or *Sarah Jenkins*) to immediately inspect customized historic charts.
* **Remedial Navigation Maps:** Actionable AI instructions detailing recommended study steps to prepare for subsequent exams.

---

## ⚙️ Tech Stack
* **Frontend:** React 19 (Vite), Tailwind CSS v4, Motion (Framer Motion)
* **Backend:** Node.js, Express.js
* **Reports:** SheetJS (`xlsx`) for multi-sheet compilations
* **Database & Auth:** Firebase Firestore & Client Auth (equipped with offline hot-reload fallbacks)
* **AI Engine:** Google GenAI SDK (`@google/genai`)

---

## 📦 Local Installation & Startup Guide

Follow these simple steps to run the complete MVP on any workstation in less than a single minute:

### 1. Extract and Install
```bash
# Install dependencies
npm install
```

### 2. Configure Environment Secrets (Optional)
This application includes **zero-config hybrid storage adapters**. By default, if no keys are provided, the software operates directly on local states seeded with realistic college analytics data so judges can evaluate all modules instantly! 

To integrate live persistence, copy your Firestore configuration properties or create a `.env` in the root folder:
```env
# .env
GEMINI_API_KEY="YOUR_GOOGLE_GEMINI_API_KEY"
VITE_FIREBASE_API_KEY="AIzaSy..."
VITE_FIREBASE_PROJECT_ID="examos-ai"
```

### 3. Run Development Node
Launch the combined full-stack live-reload server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) inside your web browser. This single command boots the Express API controllers alongside the hot Vite frontend assets on port `3000`.

---

## 🔒 Hardened Database & Security Architecture
The Firestore security guidelines are declared in `firestore.rules`.
* **Master Gate Safety:** Reads and writes to database records are permitted only for valid, formatted entity IDs, preventing arbitrary collections modifications.
* **Encrypted API Gateways:** Raw Gemini keys remain completely hidden from standard client browsers, proxying all calculations via safe Express endpoints (`/api/*`).
