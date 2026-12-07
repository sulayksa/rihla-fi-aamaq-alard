import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, ArrowLeft, RotateCcw, Trophy, Lightbulb } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { QUIZ } from '../data/content'
import s from './Quiz.module.css'

const LETTERS = ['أ', 'ب', 'ج', 'د']

function Result({ score, onRetry }) {
  const pct = score / QUIZ.length
  const msg = pct === 1 ? 'رائع! إجابات كاملة، أنتِ عالمة جيولوجيا صغيرة.' : pct >= 0.8 ? 'ممتاز! فهمك للبراكين والزلازل قوي جداً.' : pct >= 0.5 ? 'جيد! راجعي الأقسام التي أخطأتِ فيها وحاولي مرة أخرى.' : 'بداية جيدة! تصفحي الموقع مرة أخرى ثم أعيدي الاختبار.'
  const R = 70, C = 2 * Math.PI * R
  return (
    <motion.div className={s.result} initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .5 }}>
      <div className={s.ring}>
        <svg viewBox="0 0 170 170">
          <circle cx="85" cy="85" r={R} stroke="var(--rose-100)" strokeWidth="12" fill="none" />
          <motion.circle cx="85" cy="85" r={R} stroke="url(#qz-g)" strokeWidth="12" fill="none" strokeLinecap="round" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} transform="rotate(-90 85 85)" />
          <defs><linearGradient id="qz-g"><stop offset="0" stopColor="#e883a8" /><stop offset="1" stopColor="#9a83d9" /></linearGradient></defs>
        </svg>
        <div className={s.ringTxt}><b>{score}</b><span>من {QUIZ.length}</span></div>
      </div>
      <Trophy className={s.trophy} />
      <h3>انتهى الاختبار</h3>
      <p>{msg}</p>
      <button className="btn" onClick={onRetry}><RotateCcw /> أعيدي الاختبار</button>
    </motion.div>
  )
}

export default function Quiz() {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const q = QUIZ[i]
  const answered = picked !== null
  const pick = (k) => { if (answered) return; setPicked(k); if (k === q.a) setScore((v) => v + 1) }
  const next = () => { if (i + 1 >= QUIZ.length) setDone(true); else { setI(i + 1); setPicked(null) } }
  const retry = () => { setI(0); setPicked(null); setScore(0); setDone(false) }
  const progress = ((i + (answered ? 1 : 0)) / QUIZ.length) * 100

  return (
    <section id="quiz" className={`band ${s.section}`}>
      <div className="container">
        <SectionHeader kicker="الاختبار التفاعلي" title="اختبري معلوماتك" lead="عشرة أسئلة عن طبقات الأرض والبراكين والزلازل. اختاري إجابة لتعرفي فوراً إن كانت صحيحة ولماذا." align="center" />
        <div className={s.shell}>
          {done ? <Result score={score} onRetry={retry} /> : (
            <>
              <div className={s.top}>
                <span className={s.count}>السؤال {i + 1} من {QUIZ.length}</span>
                <span className={s.score}>النقاط: {score}</span>
              </div>
              <div className={s.bar} role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="التقدم في الاختبار">
                <motion.i animate={{ width: progress + '%' }} transition={{ duration: .6, ease: [0.22, 1, 0.36, 1] }} />
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={i} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: .4, ease: [0.22, 1, 0.36, 1] }}>
                  <h3 className={s.q}>{q.q}</h3>
                  <div className={s.options}>
                    {q.options.map((o, k) => {
                      const state = !answered ? '' : k === q.a ? s.correct : k === picked ? s.wrong : s.faded
                      return (
                        <button key={k} className={`${s.opt} ${state}`} onClick={() => pick(k)} disabled={answered} aria-pressed={picked === k}>
                          <span className={s.letter}>{answered && k === q.a ? <Check size={18} /> : answered && k === picked ? <X size={18} /> : LETTERS[k]}</span>
                          <span>{o}</span>
                        </button>
                      )
                    })}
                  </div>
                  <AnimatePresence>
                    {answered && (
                      <motion.div className={`${s.feedback} ${picked === q.a ? s.fbOk : s.fbNo}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }} aria-live="polite">
                        <strong>{picked === q.a ? 'إجابة صحيحة!' : 'إجابة غير صحيحة'}</strong>
                        <p><Lightbulb size={17} /> {q.why}</p>
                        <button className="btn" onClick={next}>{i + 1 >= QUIZ.length ? 'اعرضي النتيجة' : 'السؤال التالي'} <ArrowLeft /></button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
