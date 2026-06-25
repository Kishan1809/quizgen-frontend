import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "@/components/common/Layout";
import { practiceAPI } from "@/services/api";
import toast from "react-hot-toast";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const QS = {
    UNANSWERED: "unanswered",
    ANSWERED: "answered",
    SKIPPED: "skipped",
};

function fmt(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function PracticeSession() {
    const { state } = useLocation();
    const navigate = useNavigate();

    const practice = state?.practiceData;
    const initialQuestions = practice?.questions || [];

    const [questions, setQuestions] = useState(initialQuestions);
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState({});
    const [qStatus, setQStatus] = useState({});
    const [elapsed, setElapsed] = useState(0);
    const [done, setDone] = useState(false);
    const [results, setResults] = useState(null);

    const timerRef = useRef(null);

    useEffect(() => {
        if (!practice || !initialQuestions.length) {
            navigate("/practice");
            return;
        }

        const status = Object.fromEntries(
            initialQuestions.map((_, i) => [i, QS.UNANSWERED])
        );

        setQStatus(status);
    }, []);

    useEffect(() => {
        timerRef.current = setInterval(() => {
            setElapsed((prev) => prev + 1);
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, []);

    const answeredCount = Object.values(qStatus).filter(
        (x) => x === QS.ANSWERED
    ).length;

    useEffect(() => {
        const syncOffline = async () => {
            const offline = JSON.parse(localStorage.getItem("offline_results") || "[]");

            if (!offline.length) return;

            for (const item of offline) {
                try {
                    await practiceAPI.save(item);
                } catch (err) {
                    console.error("Offline sync failed", err);
                    return;
                }
            }

            localStorage.removeItem("offline_results");
        };

        window.addEventListener("online", syncOffline);
        return () => window.removeEventListener("online", syncOffline);
    }, []);

    const saveSession = async (payload) => {
        try {
            if (!navigator.onLine) {
                const existing = JSON.parse(localStorage.getItem("offline_results") || "[]");
                existing.push(payload);
                localStorage.setItem("offline_results", JSON.stringify(existing));
                return;
            }

            await practiceAPI.save(payload);
        } catch (err) {
            const existing = JSON.parse(localStorage.getItem("offline_results") || "[]");
            existing.push(payload);
            localStorage.setItem("offline_results", JSON.stringify(existing));
        }
    };

    const getAccuracy = () => {
        if (!questions.length) return 50;
        return Math.round((answeredCount / questions.length) * 100);
    };

    const fetchAdaptiveQuestion = async () => {
        try {
            const token = localStorage.getItem("token");

            const res = await fetch(`${API_URL}/practice/adaptive-next`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    accuracy: getAccuracy(),
                                     exam_name: practice.session_title,
                }),
            });

            const data = await res.json();

            if (data?.question) {
                setQuestions((prev) => {
                    const updated = [...prev, data.question];

                    setQStatus((status) => ({
                        ...status,
                        [updated.length - 1]: QS.UNANSWERED,
                    }));

                    return updated;
                });
            }
        } catch (err) {
            console.error("Adaptive question error:", err);
        }
    };

    const setAnswer = async (value) => {
        setAnswers((prev) => ({
            ...prev,
            [current]: value,
        }));

        setQStatus((prev) => ({
            ...prev,
            [current]: QS.ANSWERED,
        }));

        await fetchAdaptiveQuestion();
    };

    const handleSubmit = async () => {
        clearInterval(timerRef.current);

        try {
            const totalAnswered = Object.keys(answers).length;

            await saveSession({
                total_questions: questions.length,
                questions_correct: totalAnswered,
                time_taken: Math.round(elapsed / 60),
            });

            setResults({
                total: questions.length,
                answered: totalAnswered,
                score_pct: Math.round((totalAnswered / questions.length) * 100),
                       time: elapsed,
            });

            setDone(true);
        } catch {
            toast.error("Failed to save session");
        }
    };

    if (!questions.length) return null;

    const q = questions[current];

    if (done && results) {
        return (
            <Layout noFooter>
            <div className="page-center">
            <div className="glass p-8 text-center">
            <h1 className="text-xl font-bold">Practice Complete</h1>
            <p>{results.score_pct}% Score</p>

            <button
            onClick={() => navigate("/practice")}
            className="btn-primary mt-4"
            >
            New Session
            </button>
            </div>
            </div>
            </Layout>
        );
    }

    return (
        <Layout noFooter>
        <div className="p-6 max-w-4xl mx-auto">
        <div className="flex justify-between mb-4">
        <p>
        Q {current + 1} / {questions.length}
        </p>
        <p>{fmt(elapsed)}</p>
        </div>

        <h2 className="mb-6">{q.text || q.question_text}</h2>

        {q.options?.map((opt, i) => (
            <button
            key={i}
            onClick={() => setAnswer(i)}
            className="block w-full text-left p-3 mb-2 bg-white/10 rounded"
            >
            {opt}
            </button>
        ))}

        <div className="flex justify-between mt-6">
        <button
        onClick={() => setCurrent((c) => Math.max(0, c - 1))}
        disabled={current === 0}
        >
        Prev
        </button>

        {current < questions.length - 1 ? (
            <button onClick={() => setCurrent((c) => c + 1)}>Next</button>
        ) : (
            <button onClick={handleSubmit}>Finish</button>
        )}
        </div>
        </div>
        </Layout>
    );
}
