import React from 'react'
import { motion } from 'framer-motion'
import { LAYERS, VOLCANO_PARTS, ERUPTION_STAGES, SHAPES, QUAKE_PARTS, WAVES, FAULTS, BOUNDARIES } from '../data/content'
import './story.css'

const ease = [0.22, 1, 0.36, 1]
function Card({ kicker, title, children, wide, side = 'start' }) {
  return (
    <div className={`step step-${side}`}>
      <motion.article
        className={`card ${wide ? 'wide' : ''}`}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.5, margin: '-10% 0px -10% 0px' }}
        transition={{ duration: 0.9, ease }}
      >
        {kicker && <span className="card-kicker">{kicker}</span>}
        {title && <h3>{title}</h3>}
        {children}
      </motion.article>
    </div>
  )
}

function Chapter({ id, scene, chapter, children, className = '' }) {
  return (
    <section id={id} data-scene={scene} data-chapter={chapter} className={`chapter ${className}`}>
      {children}
    </section>
  )
}

export default function Story() {
  return (
    <div className="story">
      {/* ——— hero: Earth from space ——— */}
      <Chapter id="home" scene="space" chapter="home">
        <div className="step hero-step">
          <motion.div className="hero" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.4, ease, delay: 0.3 }}>
            <span className="hero-eyebrow">رحلة في أعماق الأرض</span>
            <h1>رحلة إلى أعماق الأرض</h1>
            <p className="hero-sub">اكتشفي عالم البراكين والزلازل وأسرار كوكبنا</p>
            <p className="hero-desc">من قلب الأرض المشتعل إلى اهتزاز سطحها… اكتشفي أسرار الظواهر الطبيعية التي تشكل عالمنا.</p>
            <div className="hero-credit">
              <span>عمل الطالبة رزان إلياس</span>
              <small>الصف الثاني المتوسط</small>
            </div>
          </motion.div>
          <div className="scroll-cue" aria-hidden="true"><i /> مرّري للأسفل لتبدأ الرحلة</div>
        </div>
        <Card kicker="كوكب الأرض" title="عالم حيّ تحت أقدامنا">
          <p>هذه صورة حقيقية لكوكبنا من صور أقمار ناسا الصناعية. يبدو هادئاً من الفضاء، لكن تحت قشرته حرارة هائلة وصخور تتحرك ببطء، ومنها تولد البراكين والزلازل.</p>
          <p className="card-note">يمكنك سحب الشاشة يميناً ويساراً لتدوير الكرة الأرضية.</p>
        </Card>
      </Chapter>

      {/* ——— Earth's layers ——— */}
      <Chapter id="earth" scene="layers" chapter="layers">
        {LAYERS.map((L, i) => (
          <Card key={L.key} kicker={`طبقات الأرض · ${['الأولى', 'الثانية', 'الثالثة', 'الرابعة'][i]}`} title={L.name}>
            <p>{L.text}</p>
            <dl className="facts">
              <div><dt>الحالة</dt><dd>{L.state}</dd></div>
              <div><dt>السُّمك</dt><dd>{L.thickness}</dd></div>
              <div className="full"><dt>درجة الحرارة</dt><dd>{L.temp}</dd></div>
            </dl>
            <p className="card-note">{L.fact}</p>
            {i === 0 && <p className="card-note">سُمك القشرة مكبَّر في المجسم ليظهر بوضوح.</p>}
          </Card>
        ))}
      </Chapter>

      {/* ——— dive toward the Philippines ——— */}
      <Chapter id="dive" scene="space" chapter="dive">
        <Card kicker="من الفضاء إلى البركان" title="لنقترب من بركان حقيقي">
          <p>نتجه الآن إلى جزيرة لوزون في الفلبين، حيث يقف بركان <strong>مايون</strong>، أحد أنشط براكين الفلبين وأشهرها بمخروطه المتناظر.</p>
        </Card>
        <div className="step spacer" />
      </Chapter>

      {/* ——— Volcano: real Mayon ——— */}
      <Chapter id="volcanoes" scene="volcano" chapter="volcano-intro">
        <Card kicker="البراكين" title="ما البركان؟">
          <p>البركان فتحة في القشرة الأرضية تخرج منها الصخور المنصهرة والغازات من باطن الأرض. في الأعماق تنصهر بعض الصخور فتتكوّن <strong>الصهارة</strong>، وهي أخف من الصخور المحيطة بها فتصعد ببطء.</p>
        </Card>
        <Card kicker="الصهارة والحمم" title="من الصهارة إلى الحمم">
          <p>عندما يزداد ضغط الغازات تشق الصهارة طريقها إلى السطح، فإذا خرجت سُمّيت <strong>حمماً بركانية</strong>. تسيل الحمم في الأودية على جوانب البركان كما ترين، ثم تبرد وتتصلب صخوراً جديدة.</p>
        </Card>
        <Card kicker="بركان مايون · الفلبين" title="تضاريس حقيقية">
          <p>المجسم مبني من بيانات ارتفاعات حقيقية لبركان مايون وصور القمر الصناعي <span className="latin">Sentinel‑2</span>. ارتفاعه نحو 2,460 متراً، والحمم في المحاكاة تسير في أودية البركان الحقيقية.</p>
          <p className="card-note">اسحبي الشاشة يميناً ويساراً لتدوري حول البركان 360°.</p>
        </Card>
      </Chapter>

      <Chapter id="volcano-inside" scene="volcano" chapter="volcano-inside">
        <Card kicker="داخل البركان" title="لنقطع البركان من المنتصف">
          <p>نشقّ الجبل نصفين لنرى ما في داخله: طبقات الحمم والرماد التي بنته عبر آلاف السنين، والطريق الذي تسلكه الصهارة من الأعماق.</p>
        </Card>
        {VOLCANO_PARTS.map((p) => (
          <Card key={p.key} kicker="أجزاء البركان" title={p.name}><p>{p.text}</p></Card>
        ))}
      </Chapter>

      <Chapter id="eruption" scene="volcano" chapter="eruption">
        {ERUPTION_STAGES.map((e, i) => (
          <Card key={i} kicker={`كيف يحدث الثوران · المرحلة ${['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة'][i]}`} title={e.title}><p>{e.text}</p></Card>
        ))}
      </Chapter>

      <Chapter id="volcano-types" scene="types" chapter="types">
        {SHAPES.map((s, i) => (
          <Card key={s.key} kicker={`أشكال البراكين · ${['ماونا لوا، هاواي', 'فوهة SP، أريزونا', 'جبل فوجي، اليابان'][i]}`} title={s.name}>
            <p>{s.text}</p>
            <p className="card-note">{['ماونا لوا أكبر بركان نشط على الأرض؛ لاحظي انحداره اللطيف رغم ارتفاعه الذي يزيد على 4,100 متر.', 'مخروط من الجمرات البركانية ارتفاعه نحو 250 متراً، وتظهر حممه الداكنة ممتدة نحو الشمال.', 'ارتفاعه 3,776 متراً، وآخر ثوران له عام 1707م، ولذلك يُعدّ بركاناً ساكناً.'][i]}</p>
          </Card>
        ))}
      </Chapter>
    </div>
  )
}

export function QuakeStory() {
  return (
    <div className="story">
      <Chapter id="earthquakes" scene="quake" chapter="quake-what">
        <Card kicker="الزلازل" title="ما الزلزال؟">
          <p>الزلزال اهتزاز مفاجئ لسطح الأرض. تتحرك الصفائح فتضغط على الصخور على جانبي الصدع، فتنثني الصخور ببطء وتختزن الطاقة. لاحظي السياج كيف ينحني.</p>
        </Card>
        <Card kicker="تراكم الطاقة" title="الصخور تقاوم… ثم تستسلم">
          <p>تعلق الكتلتان ببعضهما بسبب الاحتكاك، ويستمر تراكم الطاقة سنوات طويلة، كما تختزن المسطرة البلاستيكية الطاقة عندما نثنيها.</p>
        </Card>
        <Card kicker="لحظة الزلزال" title="الانكسار وتحرر الطاقة">
          <p>عندما تزيد القوة على قدرة الصخور على التحمل، تنزلق فجأة على الصدع وتتحرر الطاقة على شكل <strong>موجات زلزالية</strong> تهز الأرض. انظري كيف انقطع السياج وانزاح.</p>
        </Card>
      </Chapter>
      <Chapter id="quake-parts" scene="quake" chapter="quake-parts">
        {QUAKE_PARTS.map((p) => <Card key={p.key} kicker="أجزاء الزلزال" title={p.name}><p>{p.text}</p></Card>)}
      </Chapter>
      <Chapter id="quake-waves" scene="quake" chapter="quake-waves">
        {WAVES.map((w) => (
          <Card key={w.key} kicker={`الموجات الزلزالية · ${w.tag}`} title={w.name}>
            <p>{w.motion}</p>
            <dl className="facts">
              <div><dt>السرعة</dt><dd>{w.speed}</dd></div>
              <div><dt>تنتقل في</dt><dd>{w.medium}</dd></div>
              <div className="full"><dt>التأثير</dt><dd>{w.effect}</dd></div>
            </dl>
          </Card>
        ))}
      </Chapter>
      <Chapter id="quake-faults" scene="quake" chapter="quake-faults">
        {FAULTS.map((f) => (
          <Card key={f.key} kicker={`أنواع الصدوع · ${f.force}`} title={f.name}><p>{f.text}</p></Card>
        ))}
      </Chapter>
    </div>
  )
}

export function PlatesStory() {
  return (
    <div className="story">
      <Chapter id="plates" scene="plates" chapter="plates">
        <Card kicker="الصفائح التكتونية" title="ما الصفائح التكتونية؟">
          <p>سطح الأرض مقسّم إلى قطع ضخمة من الغلاف الصخري تسمى الصفائح، تطفو فوق طبقة لدنة ساخنة من الوشاح. الخطوط المضيئة على الكرة هي حدودها الحقيقية.</p>
        </Card>
        <Card kicker="الصفائح التكتونية" title="كيف تتحرك؟">
          <p>تسخن صخور الوشاح العميقة فترتفع ببطء ثم تبرد وتهبط، مكوّنة <strong>تيارات حمل</strong> تحرّك الصفائح بضعة سنتيمترات كل عام، أي تقريباً بسرعة نمو الأظافر.</p>
        </Card>
        <Card kicker="من هنا" title="الصفيحة العربية">
          <p>تقع المملكة العربية السعودية على الصفيحة العربية، التي تبتعد عن الصفيحة الإفريقية عند البحر الأحمر، وتتحرك نحو الصفيحة الأوراسية فترتفع جبال زاغروس.</p>
        </Card>
        {BOUNDARIES.map((b, i) => (
          <Card key={b.key} kicker={`حدود الصفائح · ${['مثال: البحر الأحمر', 'مثال: جبال الأنديز', 'مثال: صدع سان أندرياس'][i]}`} title={b.name}>
            <p>{b.text}</p>
            <p className="card-note">النتيجة: {b.result}</p>
          </Card>
        ))}
      </Chapter>
    </div>
  )
}
