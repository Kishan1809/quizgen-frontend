// FILE: frontend/src/pages/Practice/Practice.jsx

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/common/Layout';
import { quizAPI, practiceAPI } from '@/services/api';
import {
    Globe, Brain, ArrowRight, Sparkles, BookOpen,
    Info, Clock, Hash, AlertCircle, Target, TrendingUp,
    TrendingDown, Zap, BarChart3, CheckCircle, User
} from 'lucide-react';
import Spinner from '@/components/common/Spinner';
import toast from 'react-hot-toast';

// ─── Real exam paper patterns ─────────────────────────────────────────────────
const EXAM_PATTERNS = {
    'JEE Main': {
        sections: [
            { name: 'Physics', questions: 30, marks: 100 },
            { name: 'Chemistry', questions: 30, marks: 100 },
            { name: 'Mathematics', questions: 30, marks: 100 },
        ],
        totalQuestions: 90, totalMarks: 300, duration: 180,
        markingScheme: '+4 / -1', realDifficulty: 'Hard',
        note: '90 Qs · 3 hrs · +4/−1 · Physics, Chemistry, Maths',
        currentTrend: 'Maths is toughest section in recent papers (2023–2024). Physics has more numericals. Chemistry is scoring.',
    },
    'JEE Advanced': {
        sections: [
            { name: 'Physics', questions: 18, marks: 60 },
            { name: 'Chemistry', questions: 18, marks: 60 },
            { name: 'Mathematics', questions: 18, marks: 60 },
        ],
        totalQuestions: 54, totalMarks: 180, duration: 180,
        markingScheme: '+3/+4 / -1/-2', realDifficulty: 'Hard',
        note: '54 Qs · 3 hrs · Multiple correct + Integer type',
        currentTrend: 'Multi-correct questions carry partial/full marks. Integer type has no negative.',
    },
    'NEET': {
        sections: [
            { name: 'Physics', questions: 50, marks: 180 },
            { name: 'Chemistry', questions: 50, marks: 180 },
            { name: 'Botany', questions: 50, marks: 180 },
            { name: 'Zoology', questions: 50, marks: 180 },
        ],
        totalQuestions: 200, totalMarks: 720, duration: 200,
        markingScheme: '+4 / -1', realDifficulty: 'Hard',
        note: '200 Qs · 3h 20m · +4/−1 · Biology is 50% weightage',
        currentTrend: 'Biology (Botany+Zoology) = 360 marks. NCERT is Bible for NEET.',
    },
    'UPSC CSE': {
        sections: [
            { name: 'GS Paper I', questions: 100, marks: 200 },
            { name: 'CSAT Paper II', questions: 80, marks: 200 },
        ],
        totalQuestions: 180, totalMarks: 400, duration: 240,
        markingScheme: '+2 / -0.66', realDifficulty: 'Hard',
        note: '180 Qs · 4 hrs · CSAT is qualifying · GS decides rank',
        currentTrend: 'Recent papers focus on Environment, Science & Tech, Economy.',
    },
    'CAT': {
        sections: [
            { name: 'VARC', questions: 24, marks: 72 },
            { name: 'DILR', questions: 20, marks: 60 },
            { name: 'QA', questions: 22, marks: 66 },
        ],
        totalQuestions: 66, totalMarks: 198, duration: 120,
        markingScheme: '+3 / -1', realDifficulty: 'Hard',
        note: '66 Qs · 2 hrs · 40 min per section',
        currentTrend: 'CAT 2023–24: DILR was toughest. VARC had long RC passages.',
    },
    'GATE': {
        sections: [
            { name: 'General Aptitude', questions: 10, marks: 15 },
            { name: 'Engineering Mathematics', questions: 13, marks: 13 },
            { name: 'Technical Core', questions: 42, marks: 72 },
        ],
        totalQuestions: 65, totalMarks: 100, duration: 180,
        markingScheme: '+1/+2 / -0.33/-0.66', realDifficulty: 'Medium',
        note: '65 Qs · 3 hrs · MCQ + NAT questions',
        currentTrend: 'NAT questions (no negative marking) are 30% of paper.',
    },
    'SSC CGL': {
        sections: [
            { name: 'Reasoning', questions: 25, marks: 50 },
            { name: 'General Awareness', questions: 25, marks: 50 },
            { name: 'Quantitative Aptitude', questions: 25, marks: 50 },
            { name: 'English', questions: 25, marks: 50 },
        ],
        totalQuestions: 100, totalMarks: 200, duration: 60,
        markingScheme: '+2 / -0.5', realDifficulty: 'Medium',
        note: '100 Qs · 60 min · Speed is key',
        currentTrend: 'SSC CGL 2023–24: New pattern puzzles in Reasoning. DI is increasing in Maths.',
    },
    'IBPS PO': {
        sections: [
            { name: 'Reasoning', questions: 35, marks: 35 },
            { name: 'English', questions: 30, marks: 30 },
            { name: 'Quantitative Aptitude', questions: 35, marks: 35 },
        ],
        totalQuestions: 100, totalMarks: 100, duration: 60,
        markingScheme: '+1 / -0.25', realDifficulty: 'Medium',
        note: '100 Qs · 60 min · Sectional cutoff applies',
        currentTrend: 'Puzzles & Seating = 40–50% of Reasoning. DI in QA is must-do.',
    },
    'SAT': {
        sections: [
            { name: 'Reading & Writing', questions: 54, marks: 800 },
            { name: 'Math', questions: 44, marks: 800 },
        ],
        totalQuestions: 98, totalMarks: 1600, duration: 134,
        markingScheme: 'No negative marking', realDifficulty: 'Medium',
        note: '98 Qs · 2h 14m · Digital adaptive · Score 400–1600',
        currentTrend: 'Digital SAT (2024): adaptive format. More data analysis in Math.',
    },
    'GRE': {
        sections: [
            { name: 'Verbal Reasoning', questions: 27, marks: 170 },
            { name: 'Quantitative Reasoning', questions: 27, marks: 170 },
        ],
        totalQuestions: 54, totalMarks: 340, duration: 118,
        markingScheme: 'Scaled 130–170 per section', realDifficulty: 'Hard',
        note: '54 Qs · ~2 hrs · Adaptive · Score 260–340',
        currentTrend: 'New shorter GRE (2023): 1 hr shorter. Text Completion dominates Verbal.',
    },
};

const DEFAULT_PATTERN = {
    sections: [{ name: 'General', questions: 10, marks: 10 }],
    totalQuestions: 10, totalMarks: 10, duration: 60,
    markingScheme: '+1 / no negative', realDifficulty: 'Medium',
    note: '10 questions · 60 min', currentTrend: '',
};

const EXAM_TYPES  = ['MCQ', 'Descriptive', 'Mixed'];
const DIFFICULTY  = ['Easy', 'Medium', 'Hard'];
const TABS        = ['Standard', 'Personalized'];

export default function Practice() {
    const navigate = useNavigate();

    const [tab,          setTab]          = useState('Standard');
    const [countries,    setCountries]    = useState([]);
    const [exams,        setExams]        = useState([]);
    const [loadingExams, setLoadingExams] = useState(false);
    const [preview,      setPreview]      = useState(null);
    const [generating,   setGenerating]   = useState(false);
    const [showPattern,  setShowPattern]  = useState(false);

    // Personalized tab state
    const [analysis,        setAnalysis]        = useState(null);
    const [loadingAnalysis, setLoadingAnalysis] = useState(false);
    const [pForm,           setPForm]           = useState({
        countryId: '', examId: '', examName: '', examType: 'MCQ', count: 10,
    });

    const [form, setForm] = useState({
        countryId: '', examId: '', examName: '',
        examType: '', difficulty: '', questionCount: 10,
    });

    // ── Load countries ─────────────────────────────────────────────────────
    useEffect(() => {
        quizAPI.getCountries()
        .then(r => setCountries(r.data))
        .catch(() => toast.error('Failed to load countries'));
    }, []);

    // ── Load analysis when personalized tab opens ──────────────────────────
    useEffect(() => {
        if (tab === 'Personalized' && !analysis) {
            setLoadingAnalysis(true);
            practiceAPI.getAnalysis()
            .then(r => setAnalysis(r.data))
            .catch(() => setAnalysis({ has_history: false, total_exams: 0 }))
            .finally(() => setLoadingAnalysis(false));
        }
    }, [tab]);

    // ── Load exams for standard tab ────────────────────────────────────────
    useEffect(() => {
        if (!form.countryId) {
            setExams([]);
            setPreview(null);
            setForm(f => ({ ...f, examId: '', examName: '', examType: '', difficulty: '' }));
            return;
        }
        setLoadingExams(true);
        setExams([]);
        setPreview(null);
        setForm(f => ({ ...f, examId: '', examName: '', examType: '', difficulty: '' }));

        practiceAPI.getExams(form.countryId)
        .then(r => {
            const list = r.data?.exams || [];
            setExams(list);
            if (list.length > 0)
                setForm(f => ({ ...f, examId: list[0].id, examName: list[0].name }));
        })
        .catch(() => toast.error('Failed to load exams'))
        .finally(() => setLoadingExams(false));
    }, [form.countryId]);

    // ── Load exams for personalized tab ────────────────────────────────────
    const [pExams, setPExams] = useState([]);
    useEffect(() => {
        if (!pForm.countryId) { setPExams([]); return; }
        practiceAPI.getExams(pForm.countryId)
        .then(r => {
            const list = r.data?.exams || [];
            setPExams(list);
            if (list.length > 0)
                setPForm(f => ({ ...f, examId: list[0].id, examName: list[0].name }));
        })
        .catch(() => {});
    }, [pForm.countryId]);

    const pattern      = EXAM_PATTERNS[form.examName] || DEFAULT_PATTERN;
    const selectedExam = exams.find(e => e.id === form.examId);
    const canGenerate  = !!(form.examId && form.examType && form.difficulty);

    // ── Standard Generate ──────────────────────────────────────────────────
    const generate = async () => {
        if (!form.examType || !form.difficulty) {
            toast.error("Select type & difficulty");
            return;
        }

        setGenerating(true);
        setPreview(null);

        try {
            const res = await practiceAPI.generate({
                country_id: form.countryId,
                exam_id: form.examId,
                exam_name: form.examName,
                exam_type: form.examType.toLowerCase(),
                                                   difficulty: form.difficulty.toLowerCase(),
                                                   count: form.questionCount,
            });

            const practiceData = res.data?.practice || res.data;

            let questions = [];

            // 🔥 FIX: handle both array + object
            if (Array.isArray(practiceData)) {
                questions = practiceData;
            } else if (Array.isArray(practiceData?.questions)) {
                questions = practiceData.questions;
            }

            // 🔥 normalize
            questions = questions.map((q, i) => ({
                id: q.id || `Q${i+1}`,
                ...q,
                text: q.text || q.question_text || '',
                question_text: q.question_text || q.text || '',
                options: Array.isArray(q.options) ? q.options : [],
            }));

            // 🔥 REMOVE DUPLICATES
            const seen = new Set();
            questions = questions.filter(q => {
                const key = (q.text || q.question_text || "").trim().toLowerCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

            if (!questions.length) {
                toast.error("No questions generated");
                return;
            }

            const secsPerQ = (pattern.duration * 60) / pattern.totalQuestions;

            const previewData = {
                session_title: form.examName,
                exam_description: selectedExam?.description || '',
                questions,
                total_questions: questions.length,
                estimated_minutes: Math.ceil((secsPerQ * questions.length) / 60),
                estimated_seconds: Math.ceil(secsPerQ * questions.length),
                difficulty: form.difficulty,
                examType: form.examType,
                markingScheme: pattern.markingScheme,
            };

            setPreview(previewData);

            localStorage.setItem("offline_questions", JSON.stringify({
                practice: previewData
            }));

            toast.success(`${questions.length} questions ready`);

        } catch (err) {
            console.error(err);
            toast.error(err?.response?.data?.error || err.message);
        }

        setGenerating(false);
    };

    // ── Personalized Generate ──────────────────────────────────────────────
    const generatePersonalized = async () => {
        if (!pForm.examType) {
            toast.error("Select type");
            return;
        }

        setGenerating(true);
        setPreview(null);

        try {
            const res = await practiceAPI.personalized({
                country_id: pForm.countryId,
                exam_id: pForm.examId,
                exam_name: pForm.examName,
                exam_type: pForm.examType.toLowerCase(),
                                                       count: pForm.count,
                                                       target_score: 80,
            });

            const practiceData = res.data?.practice || res.data;

            let questions = [];

            if (Array.isArray(practiceData)) {
                questions = practiceData;
            } else if (Array.isArray(practiceData?.questions)) {
                questions = practiceData.questions;
            }

            questions = questions.map((q, i) => ({
                id: q.id || `Q${i+1}`,
                ...q,
                text: q.text || q.question_text || '',
                question_text: q.question_text || q.text || '',
                options: Array.isArray(q.options) ? q.options : [],
            }));

            // 🔥 REMOVE DUPLICATES
            const seen = new Set();
            questions = questions.filter(q => {
                const key = (q.text || q.question_text || "").trim().toLowerCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

            if (!questions.length) {
                toast.error("No questions generated");
                return;
            }


            const pPattern = EXAM_PATTERNS[pForm.examName] || DEFAULT_PATTERN;

            const previewData = {
                session_title: `Personalized — ${pForm.examName}`,
                exam_description: practiceData?.message || '',
                questions,
                total_questions: questions.length,
                estimated_minutes: questions.length * 2,
                estimated_seconds: questions.length * 120,
                difficulty: "Adaptive",
                examType: pForm.examType,
                markingScheme: pPattern.markingScheme,
                isPersonalized: true,
                weakTopics: practiceData.weak_topics || [],
            };

            setPreview(previewData);

            toast.success("Personalized ready");

        } catch (err) {
            console.error(err);
            toast.error(err?.response?.data?.error || err.message);
        }

        setGenerating(false);
    };

    const start = () => {
        if (!preview) {
            toast.error("Generate questions first");
            return;
        }

        const cleanName = preview.session_title.replace("Personalized — ", "");

        navigate('/practice/session', {
            state: {
                practiceData: preview,
                examName: cleanName,
                examType: preview.examType,
                difficulty: preview.difficulty,
                pattern: EXAM_PATTERNS[cleanName] || DEFAULT_PATTERN,
            }
        });
    };

    const handleDownload = async () => {
        try {
            if (!preview?.questions?.length) {
                toast.error("No questions to download");
                return;
            }

            const token = localStorage.getItem("token");

            const res = await fetch(`${API_URL}/practice/download-pdf`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    questions: preview.questions,
                    exam_name: preview.session_title,
                }),
            });

            if (!res.ok) {
                throw new Error("Download failed");
            }

            const blob = await res.blob();

            if (blob.type !== "application/pdf") {
                throw new Error("Invalid PDF");
            }

            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = `${preview.session_title}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();

            window.URL.revokeObjectURL(url);

            toast.success("Downloaded successfully");
        } catch (err) {
            console.error(err);
            toast.error(err.message || "Download failed");
        }
    };

    // ── Mastery color helper ───────────────────────────────────────────────
    const masteryColor = (m) =>
    m === 'low'    ? 'text-rose-400 bg-rose-500/10 border-rose-500/20' :
    m === 'medium' ? 'text-amber-400 bg-amber-500/10 border-amber-500/20' :
    'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';

    return (
        <Layout>
        <div className="page max-w-5xl">

        {/* HEADER */}
        <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet/20 text-violet text-xs mb-3">
        <Sparkles size={12} /> AI-Powered Practice
        </div>
        <h1 className="text-3xl font-bold mb-1">Practice Mode</h1>
        <p className="text-white/40 text-sm">
        Real exam-level questions · Matches actual paper pattern & difficulty
        </p>
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-6">
        {TABS.map(t => (
            <button key={t} onClick={() => { setTab(t); setPreview(null); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all border ${
                tab === t
                ? 'bg-violet text-white border-violet'
                : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10'
            }`}>
            {t === 'Standard' ? <BookOpen size={14} /> : <User size={14} />}
            {t}
            {t === 'Personalized' && (
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-neon/20 text-neon">AI</span>
            )}
            </button>
        ))}
        </div>

        {/* ── STANDARD TAB ─────────────────────────────────────────── */}
        {tab === 'Standard' && (
            <div className="glass p-6 mb-6">
            <h2 className="font-semibold text-white mb-5 flex items-center gap-2">
            <Globe size={16} /> Configure Session
            </h2>

            {/* Country + Exam */}
            <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
            <label className="block text-xs text-white/40 mb-1.5 font-semibold uppercase tracking-widest">Country</label>
            <select className="select w-full" value={form.countryId}
            onChange={e => setForm(f => ({ ...f, countryId: e.target.value }))}>
            <option value="">Select Country</option>
            {countries.map(c => <option key={c._id} value={c._id}>{c.flag} {c.name}</option>)}
            </select>
            </div>
            <div>
            <label className="block text-xs text-white/40 mb-1.5 font-semibold uppercase tracking-widest">Exam</label>
            <div className="relative">
            <select className="select w-full" value={form.examId}
            disabled={!form.countryId || loadingExams}
            onChange={e => {
                const chosen = exams.find(ex => ex.id === e.target.value);
                setForm(f => ({ ...f, examId: e.target.value, examName: chosen?.name || '', examType: '', difficulty: '' }));
                setPreview(null); setShowPattern(false);
            }}>
            <option value="">{loadingExams ? 'Loading…' : !form.countryId ? 'Select country first' : 'Select Exam'}</option>
            {exams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            {loadingExams && <div className="absolute right-3 top-1/2 -translate-y-1/2"><Spinner size="sm" /></div>}
            </div>
            </div>
            </div>

            {/* Exam info */}
            {selectedExam && (
                <div className="mb-4">
                <div className="px-4 py-3 rounded-xl bg-white/5 border border-white/8">
                <div className="flex items-start gap-3">
                <BookOpen size={15} className="text-violet shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold">{selectedExam.name}</p>
                <p className="text-white/40 text-xs mt-0.5">{selectedExam.description}</p>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                <span className="flex items-center gap-1 text-xs text-white/30"><Clock size={11} /> {pattern.duration} min full paper</span>
                <span className="flex items-center gap-1 text-xs text-white/30"><Hash size={11} /> {pattern.totalQuestions} questions · {pattern.totalMarks} marks</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${pattern.realDifficulty === 'Hard' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'}`}>
                Real Exam: {pattern.realDifficulty}
                </span>
                <button onClick={() => setShowPattern(p => !p)}
                className="flex items-center gap-1 text-xs text-violet/70 hover:text-violet ml-auto">
                <Info size={11} /> {showPattern ? 'Hide' : 'View'} paper pattern
                </button>
                </div>
                </div>
                </div>
                </div>

                {showPattern && (
                    <div className="mt-2 p-4 rounded-xl bg-violet/5 border border-violet/15 space-y-3">
                    <p className="text-xs font-semibold text-violet/80 uppercase tracking-widest">📋 {selectedExam.name} — Official Pattern</p>
                    <div className="space-y-1.5">
                    {pattern.sections.map((s, i) => (
                        <div key={i} className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-white/5">
                        <span className="text-white/70">{s.name}</span>
                        <div className="flex gap-4 text-white/40">
                        <span>{s.questions} Qs</span>
                        <span className="text-white/60 font-semibold">{s.marks} marks</span>
                        </div>
                        </div>
                    ))}
                    </div>
                    <div className="flex gap-4 pt-2 border-t border-white/8 text-xs flex-wrap">
                    <span className="text-white/50">Total: <strong className="text-white">{pattern.totalQuestions} Qs · {pattern.totalMarks} marks</strong></span>
                    <span className="text-white/50">Marking: <strong className="text-amber-400">{pattern.markingScheme}</strong></span>
                    </div>
                    {pattern.currentTrend && (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-neon/5 border border-neon/10">
                        <AlertCircle size={12} className="text-neon shrink-0 mt-0.5" />
                        <p className="text-xs text-neon/70"><strong className="text-neon">Current Trend:</strong> {pattern.currentTrend}</p>
                        </div>
                    )}
                    </div>
                )}
                </div>
            )}

            {/* Question Type + Difficulty */}
            {form.examId && (
                <>
                <div className="mb-4">
                <label className="block text-xs mb-1.5 font-semibold uppercase tracking-widest">
                <span className={form.examType ? 'text-white/40' : 'text-amber-400'}>
                Question Type {!form.examType && '← Select to continue'}
                </span>
                </label>
                <div className="flex gap-2">
                {EXAM_TYPES.map(t => (
                    <button key={t} onClick={() => setForm(f => ({ ...f, examType: t }))}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all border ${form.examType === t ? 'bg-neon text-black border-neon' : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/15'}`}>
                    {t}
                    </button>
                ))}
                </div>
                </div>
                <div className="mb-4">
                <label className="block text-xs mb-1.5 font-semibold uppercase tracking-widest">
                <span className={form.difficulty ? 'text-white/40' : 'text-amber-400'}>
                Difficulty {!form.difficulty && '← Select to continue'}
                </span>
                </label>
                <div className="flex gap-2">
                {DIFFICULTY.map(d => (
                    <button key={d} onClick={() => setForm(f => ({ ...f, difficulty: d }))}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all border ${
                        form.difficulty === d
                            ? d === 'Easy' ? 'bg-emerald-500 text-black border-emerald-500'
                            : d === 'Medium' ? 'bg-amber-500 text-black border-amber-500'
                            : 'bg-rose-500 text-white border-rose-500'
                            : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/15'
                    }`}>
                    {d}
                    </button>
                ))}
                </div>
                </div>

                {/* Question Count */}
                {form.examType && form.difficulty && (
                    <div className="mb-5">
                    <label className="block text-xs text-white/40 mb-1.5 font-semibold uppercase tracking-widest">Number of Questions</label>
                    <div className="flex gap-2 flex-wrap">
                    {[
                        { label: '10', value: 10 },
                        { label: '20', value: 20 },
                        { label: '50', value: 50 },
                        { label: `Full (${pattern.totalQuestions})`, value: pattern.totalQuestions },
                    ].map(opt => (
                        <button key={opt.value}
                        onClick={() => setForm(f => ({ ...f, questionCount: opt.value }))}
                        className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all border ${form.questionCount === opt.value ? 'bg-violet text-white border-violet' : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/15'}`}>
                        {opt.label}
                        {opt.value > 10 && (
                            <span className="block text-xs font-normal opacity-60">
                            ~{Math.ceil((pattern.duration / pattern.totalQuestions) * opt.value)} min
                            </span>
                        )}
                        </button>
                    ))}
                    </div>
                    {form.questionCount > 10 && (
                        <p className="text-xs text-amber-400/60 mt-1.5">
                        ⚡ {Math.ceil(form.questionCount / 5)} AI calls needed — may take {Math.ceil(form.questionCount / 5) * 10}–{Math.ceil(form.questionCount / 5) * 20} seconds
                        </p>
                    )}
                    </div>
                )}
                </>
            )}

            <button onClick={generate} disabled={generating || !canGenerate}
            className={`btn-primary transition-all ${!canGenerate ? 'opacity-40 cursor-not-allowed' : ''}`}>
            {generating
                ? <><Spinner size="sm" /> Generating {form.examName} questions…</>
                : !form.examId ? <><Brain size={16} /> Select exam first</>
                : !form.examType || !form.difficulty ? <><Brain size={16} /> Select type &amp; difficulty to generate</>
                : <><Brain size={16} /> Generate {form.questionCount} {form.examName} Questions</>
            }
            </button>

            </div>
        )}

        {/* ── PERSONALIZED TAB ─────────────────────────────────────── */}
        {tab === 'Personalized' && (
            <div className="space-y-5 mb-6">

            {/* Analysis card */}
            <div className="glass p-6">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <BarChart3 size={16} /> Your Performance Analysis
            </h2>

            {loadingAnalysis ? (
                <div className="flex items-center gap-3 text-white/40 py-4">
                <Spinner size="sm" /> Analyzing your history…
                </div>
            ) : !analysis?.has_history ? (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <p className="text-amber-400 text-sm font-semibold mb-1">No history found</p>
                <p className="text-white/40 text-xs">
                Complete a few practice sessions first. We'll then analyze your weak areas and generate targeted questions.
                A diagnostic session will be created for you now.
                </p>
                </div>
            ) : (
                <>
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                    { label: 'Sessions', value: analysis.total_exams, icon: BookOpen, c: 'text-violet' },
                    { label: 'Avg Score', value: `${analysis.avg_score}%`, icon: TrendingUp, c: 'text-neon' },
                    { label: 'Topics Tracked', value: analysis.topic_count, icon: Target, c: 'text-amber-400' },
                ].map(s => (
                    <div key={s.label} className="p-3 bg-white/5 rounded-xl flex flex-col items-center gap-1 text-center">
                    <s.icon size={16} className={s.c} />
                    <p className="text-lg font-bold text-white">{s.value}</p>
                    <p className="text-xs text-white/40">{s.label}</p>
                    </div>
                ))}
                </div>

                {/* Weak topics */}
                {analysis.weak_topics?.length > 0 && (
                    <div className="mb-4">
                    <p className="text-xs text-rose-400 font-semibold uppercase tracking-widest mb-2 flex items-center gap-1">
                    <TrendingDown size={11} /> Weak Areas — AI will focus here
                    </p>
                    <div className="flex flex-wrap gap-2">
                    {analysis.weak_topics.map((t, i) => (
                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20">
                        <span className="text-xs text-rose-400 font-semibold">{t.topic}</span>
                        <span className="text-xs text-rose-400/60">{t.accuracy}%</span>
                        </div>
                    ))}
                    </div>
                    </div>
                )}

                {/* Strong topics */}
                {analysis.strong_topics?.length > 0 && (
                    <div>
                    <p className="text-xs text-emerald-400 font-semibold uppercase tracking-widest mb-2 flex items-center gap-1">
                    <CheckCircle size={11} /> Strong Areas
                    </p>
                    <div className="flex flex-wrap gap-2">
                    {analysis.strong_topics.map((t, i) => (
                        <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <span className="text-xs text-emerald-400 font-semibold">{t.topic}</span>
                        <span className="text-xs text-emerald-400/60">{t.accuracy}%</span>
                        </div>
                    ))}
                    </div>
                    </div>
                )}
                </>
            )}
            </div>

            {/* Personalized config */}
            <div className="glass p-6">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Zap size={16} /> Generate Personalized Session
            </h2>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
            <label className="block text-xs text-white/40 mb-1.5 font-semibold uppercase tracking-widest">Country (optional)</label>
            <select className="select w-full" value={pForm.countryId}
            onChange={e => setPForm(f => ({ ...f, countryId: e.target.value, examId: '', examName: '' }))}>
            <option value="">Any Country</option>
            {countries.map(c => <option key={c._id} value={c._id}>{c.flag} {c.name}</option>)}
            </select>
            </div>
            <div>
            <label className="block text-xs text-white/40 mb-1.5 font-semibold uppercase tracking-widest">Exam (optional)</label>
            <select className="select w-full" value={pForm.examId}
            onChange={e => {
                const chosen = pExams.find(ex => ex.id === e.target.value);
                setPForm(f => ({ ...f, examId: e.target.value, examName: chosen?.name || '' }));
            }}>
            <option value="">Based on history</option>
            {pExams.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            </div>
            </div>

            <div className="mb-4">
            <label className="block text-xs text-white/40 mb-1.5 font-semibold uppercase tracking-widest">Question Type</label>
            <div className="flex gap-2">
            {EXAM_TYPES.map(t => (
                <button key={t} onClick={() => setPForm(f => ({ ...f, examType: t }))}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all border ${pForm.examType === t ? 'bg-neon text-black border-neon' : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/15'}`}>
                {t}
                </button>
            ))}
            </div>
            </div>

            <div className="mb-5">
            <label className="block text-xs text-white/40 mb-1.5 font-semibold uppercase tracking-widest">Number of Questions</label>
            <div className="flex gap-2">
            {[10, 15, 20].map(n => (
                <button key={n} onClick={() => setPForm(f => ({ ...f, count: n }))}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all border ${pForm.count === n ? 'bg-violet text-white border-violet' : 'bg-white/8 text-white/60 border-white/10 hover:bg-white/15'}`}>
                {n}
                </button>
            ))}
            </div>
            </div>

            {analysis?.has_history && analysis?.weak_topics?.length > 0 && (
                <div className="mb-4 p-3 rounded-xl bg-neon/5 border border-neon/10 text-xs text-neon/70">
                <strong className="text-neon">AI Plan:</strong> {Math.round(pForm.count * 0.6)} questions on weak areas
                · {Math.round(pForm.count * 0.3)} on medium areas
                · {Math.round(pForm.count * 0.1)} on strong areas
                </div>
            )}

            <button onClick={generatePersonalized} disabled={generating}
            className="btn-primary disabled:opacity-40">
            {generating
                ? <><Spinner size="sm" /> Generating personalized session…</>
                : <><Brain size={16} /> Generate My Personalized Practice</>
            }
            </button>
            </div>
            </div>
        )}

        {/* ── PREVIEW (both tabs) ───────────────────────────────────── */}
        {preview && (
            <div className="glass p-6">
            <div className="flex items-start justify-between mb-3 gap-4">
            <div>
            <h2 className="text-lg font-bold text-white">{preview.session_title}</h2>
            <p className="text-white/40 text-xs mt-0.5">{preview.exam_description}</p>
            </div>
            <div className="text-right shrink-0 space-y-0.5">
            <p className="text-xs text-white/30">{preview.total_questions} questions</p>
            <p className="text-xs text-white/30">~{preview.estimated_minutes} min</p>
            <p className="text-xs text-amber-400/70 font-semibold">{preview.markingScheme}</p>
            </div>
            </div>

            {/* Badges */}
            <div className="flex gap-2 mb-4 flex-wrap">
            <span className="px-2 py-0.5 rounded-full text-xs bg-neon/10 text-neon border border-neon/20">{preview.examType}</span>
            {preview.isPersonalized && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-violet/20 text-violet border border-violet/30">Personalized</span>
            )}
            <span className={`px-2 py-0.5 rounded-full text-xs border ${
                preview.difficulty === 'Hard'   ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                : preview.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                : preview.difficulty === 'Adaptive' ? 'bg-violet/10 text-violet border-violet/20'
                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            }`}>{preview.difficulty}</span>
            </div>

            {/* Weak topics targeted */}
            {preview.weakTopics?.length > 0 && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/5 border border-rose-500/15">
                <p className="text-xs text-rose-400/70 mb-2">Targeting your weak areas:</p>
                <div className="flex flex-wrap gap-1.5">
                {preview.weakTopics.map((t, i) => (
                    <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400">{t}</span>
                ))}
                </div>
                </div>
            )}

            {/* Question previews */}
            <div className="space-y-3 mb-5">
            {preview.questions.slice(0, 3).map((q, i) => (
                <div key={i} className="p-4 bg-white/5 rounded-xl border border-white/8">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-xs font-bold text-violet/80">Q{i + 1}</span>
                {q.subject && <span className="text-xs px-2 py-0.5 rounded-full bg-violet/10 text-violet/70">{q.subject}</span>}
                {q.topic   && <span className="text-xs px-2 py-0.5 rounded-full bg-white/8 text-white/40">{q.topic}</span>}
                <span className="text-xs text-white/20 ml-auto">{q.marks || 4} marks</span>
                </div>
                <p className="text-white text-sm leading-relaxed">
                {q.question_text || q.text || 'Question unavailable'}
                </p>
                {Array.isArray(q.options) && q.options.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-1">
                    {q.options.map((opt, oi) => (
                        <p key={oi} className="text-xs text-white/30 truncate">
                        {String.fromCharCode(65 + oi)}. {opt}
                        </p>
                    ))}
                    </div>
                )}
                </div>
            ))}
            </div>

            {preview.questions.length > 3 && (
                <p className="text-white/30 text-xs mb-4">+ {preview.questions.length - 3} more questions</p>
            )}

            <div className="flex gap-3">
            <button onClick={start} className="btn-primary">
            Start Practice <ArrowRight size={14} />
            </button>

            <button
            onClick={handleDownload}
            className="px-4 py-2 rounded-lg bg-violet-600 text-white font-semibold hover:bg-violet-700 transition"
            >
            📥 Download PDF
            </button>
            </div>

            </div>
        )}
        </div>
        </Layout>
    );
}
