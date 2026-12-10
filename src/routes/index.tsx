import { createFileRoute, Link } from '@tanstack/react-router';
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ArrowRight, ArrowDown, Network, Layers3, Code2, Database, ChartNoAxesCombined, Activity, BookOpen, FlaskConical, Clock3, Cpu, Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ModuleReader } from '@/components/portal/ModuleReader';
import { VivaPractice, QuestionPapers } from '@/components/portal/StudyPractice';
import { PdfModuleReader } from '@/components/portal/PdfModuleReader';
import { ExperimentManager } from '@/components/portal/ExperimentManager';
import { PersonalExperimentLibrary } from '@/components/portal/PersonalExperimentLibrary';
import { CareersSection, CertificationsSection, HackathonSection, SkillLearnSection } from '@/components/portal/PortalOpportunities';
import { uploadedModules as dataScienceDocuments } from '@/lib/uploaded-modules';
import { experimentCatalogQuery } from '@/lib/experiment-queries';
import { useSuspenseQuery } from '@tanstack/react-query';
import portrait from '@/assets/sangam-jashuva.jpeg.asset.json';
import dataScienceNotes from '@/assets/course-notes.json';
import { resources as dataScienceResources } from '@/lib/syllabus';
import logo from '@/assets/mbu-logo.png.asset.json';
import { PortalNav, PortalFooter, Socials } from '@/components/portal/PortalChrome';
import { modules as dataScienceModules, tools as dataScienceTools, pageMeta } from '@/lib/portal-data';

import { cloudModules, cloudQuestions, cloudTools, cloudResources, cloudExperiments, cloudHandout, cloudBooks } from '@/lib/cloud-computing';
import { studyQuestions } from '@/lib/study-practice';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const DataScene = lazy(() => import('@/components/portal/DataScene'));
export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): { subject?: 'data-science' | 'cloud-computing' } => ({ subject: search['subject'] === 'cloud-computing' ? 'cloud-computing' : 'data-science' }),
  loader: ({ context }) => context.queryClient.ensureQueryData(experimentCatalogQuery),
  head: ({ match }) => match.search.subject === 'cloud-computing' ? pageMeta('Cloud Computing Learning Portal — MBU · 22IT102003', 'Study five Cloud Computing modules, twelve course exercises, platform resources, viva questions and 2-mark and 8-mark practice papers from the MBU handout.') : pageMeta('Data Science Learning Portal — Sangam Jashuva · MBU', 'Explore five MBU Data Science syllabus modules, PDF notes, eight interactive Python experiments, viva practice, and module-wise 2-mark and 8-mark practice question papers.'),
  component: Index,
});
function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-30px' }} transition={{ duration: .55 }}>{children}</motion.div>;
}
function PhotoSlot({ professor = false }: { professor?: boolean }) {
  const [exists, setExists] = useState(false);
  useEffect(() => { if (!professor) return; const image = new Image(); image.onload = () => setExists(true); image.src = '/professor.jpg'; return () => { image.onload = null; }; }, [professor]);
  if (!professor) return <div className="avatar"><img src={portrait.url} alt="Sangam Jashuva" /></div>;
  return <div className="professor-avatar">SB{exists && <img src="/professor.jpg" alt="Mr. S. Bosu Babu" />}</div>;
}
function Index() {
  const { data: catalog } = useSuspenseQuery(experimentCatalogQuery);
  const cloud = Route.useSearch().subject === 'cloud-computing';
  const navigate = Route.useNavigate();
  const subjectName = cloud ? 'Cloud Computing' : 'Data Science';
  const modules = cloud ? cloudModules : dataScienceModules;
  const tools = cloud ? cloudTools : dataScienceTools;
  const resources = cloud ? cloudResources : dataScienceResources;
  const experiments = cloud ? cloudExperiments : catalog.experiments;
  const questions = cloud ? cloudQuestions : studyQuestions;
  const notes = cloud ? { all: { url: cloudHandout.url }, modules: cloudModules.map(module => ({ number: module.number, url: cloudHandout.url })) } : dataScienceNotes;
  const uploadedModules = cloud ? [{ number: 1, title: 'Cloud Computing · Complete Course Handout', pages: 12, asset: cloudHandout }] : dataScienceDocuments;
  function selectSubject(value: string) {
    setLesson(null); setPdfModule(null);
    void navigate({ search: { subject: value === 'cloud-computing' ? 'cloud-computing' : 'data-science' }, hash: 'modules' });
  }
  const [mounted, setMounted] = useState(false);
  const [typed, setTyped] = useState('');
  const [lesson, setLesson] = useState<number | null>(null);
  const [pdfModule, setPdfModule] = useState<number | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    const text = 'Explore data. Discover patterns. Build possibilities.';
    if (reduced) { setTyped(text); return; }
    let i = 0; const timer = setInterval(() => { i++; setTyped(text.slice(0, i)); if (i >= text.length) clearInterval(timer); }, 45);
    return () => clearInterval(timer);
  }, [reduced]);
  const icons = [Network, Layers3, Code2, Database, ChartNoAxesCombined, Activity];
  return <><PortalNav cloud={cloud} />
    <main>
      <section id="home" className="hero">
        <div className="hero-scene" aria-label="Animated three-dimensional data network">{mounted && <Suspense fallback={<img src={logo.url} alt="" className="absolute right-1/3 top-1/3 w-32 opacity-20" />}><DataScene /></Suspense>}</div>
        <div className="portal-container hero-layout">
          <div>
            <img className="university-logo" src={logo.url} alt="MBU Mohan Babu University — Dream. Believe. Achieve." />
            <div className="eyebrow"><span className="status-dot" />CSE · {subjectName.toUpperCase()} <span className="text-muted-foreground">/</span> {cloud ? '22IT102003' : '22DS102006'}</div>
            <h1>{subjectName}<br /><span>Learning Portal</span><span className="text-gold">.</span></h1>
            <p className="typing-line">{typed}</p>
            <div className="hero-actions"><Button asChild><Link to="/" search={{ subject: cloud ? 'cloud-computing' : 'data-science' }} hash="modules"><BookOpen />Explore modules<ArrowUpRight /></Link></Button><Button asChild variant="outline"><Link to="/" search={{ subject: cloud ? 'cloud-computing' : 'data-science' }} hash="experiments"><FlaskConical />Enter the lab<ArrowRight /></Link></Button></div>
            <div className="hero-meta"><span className="flex items-center gap-2"><BookOpen size={12} />05 MODULES</span><span className="flex items-center gap-2"><FlaskConical size={12} />{String(experiments.length).padStart(2, '0')} EXPERIMENTS</span><span className="flex items-center gap-2"><Cpu size={12} />{String(tools.length).padStart(2, '0')} TOOLS</span></div>
          </div>
          <motion.aside className="student-card" aria-label="Student details" initial={reduced ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3, duration: .7 }}>
            <div className="flex justify-between font-mono text-[9px]"><span className="text-muted-foreground">STUDENT PROFILE</span><span className="flex items-center gap-1.5 text-primary"><span className="status-dot" />MBU</span></div>
            <PhotoSlot />
            <h2 className="text-center text-[23px] font-medium">Sangam Jashuva</h2><p className="mt-2 text-center font-mono text-[11px] text-primary">24102A030108</p>
            <div className="mt-6 border-t border-border pt-1"><dl><div className="student-detail"><dt>Program</dt><dd>B.Tech · 3rd Year</dd></div><div className="student-detail"><dt>Branch</dt><dd>CSE (Data Science)</dd></div><div className="student-detail"><dt>Semester</dt><dd>{cloud ? '06' : '05'} <span className="text-muted-foreground">/ 08</span></dd></div><div className="student-detail"><dt>University</dt><dd>Mohan Babu University</dd></div></dl></div>
            <div className="mt-6 flex items-center justify-between border-t border-border pt-4"><span className="font-mono text-[8px] text-muted-foreground">LET’S CONNECT</span><Socials /></div>
          </motion.aside>
        </div>
        <div className="portal-container hero-bottom"><span className="flex items-center gap-2"><ArrowDown size={12} />SCROLL TO DISCOVER</span><span className="flex items-center gap-2"><span className="status-dot" />A SPACE FOR CURIOSITY</span></div>
      </section>
      <section className="course-strip" aria-label="Assistant professor and course details"><div className="portal-container course-strip-inner">
        <motion.div className="flex items-center gap-4" whileHover={reduced ? {} : { rotateY: 4, rotateX: -3 }}><PhotoSlot professor /><div><p className="mb-1 font-mono text-[8px] text-gold">YOUR COURSE MENTOR</p><h2 className="text-base font-medium">Mr. S. Bosu Babu</h2><p className="mt-1 text-[11px] text-muted-foreground">Assistant Professor <span className="mx-1">·</span> {subjectName}</p><p className="mt-1 text-[11px] text-muted-foreground">School of Computing · Mohan Babu University</p><Button asChild variant="link" size="sm" className="h-auto px-0 py-2"><a href="https://www.bosubabu.com/" target="_blank" rel="noopener noreferrer">Mentor website<ArrowUpRight size={14} /></a></Button></div></motion.div>
        <div className="course-stats"><div><strong>05<span className="ml-2 text-primary">/</span></strong><p>Syllabus modules</p></div><div><strong>{String(experiments.length).padStart(2, '0')}<span className="ml-2 text-gold">/</span></strong><p>Hands-on experiments</p></div><div><strong className="text-primary">{cloud ? '6th' : '5th'}</strong><p>Current semester</p></div></div>
      </div></section>
      <section id="subjects" className="page-section"><div className="portal-container"><div className="section-heading"><div><div className="eyebrow"><BookOpen size={14} />COURSE LIBRARY</div><h2>Subjects</h2><p>Switch courses to explore the matching modules, labs and study resources.</p></div><span className="section-caption">02 SUBJECTS</span></div><Tabs value={cloud ? 'cloud-computing' : 'data-science'} onValueChange={selectSubject}><TabsList aria-label="Choose subject" className="h-auto flex-wrap"><TabsTrigger value="data-science">Data Science</TabsTrigger><TabsTrigger value="cloud-computing">Cloud Computing</TabsTrigger></TabsList></Tabs><div className="mt-6 flex flex-wrap gap-6 text-sm text-muted-foreground"><span className="text-primary">{subjectName} · {cloud ? '22IT102003' : '22DS102006'}</span><span>Semester {cloud ? 'VI' : 'V'}</span><span>5 modules · 45 periods</span><span>{experiments.length} experiments</span></div></div></section>
      <section id="modules" className="page-section"><div className="portal-container"><Reveal><div className="section-heading"><div><div className="eyebrow"><BookOpen size={12} />THE FOUNDATION</div><h2>A little theory. A lot of possibility.</h2><p>Five modules · Your complete {subjectName} syllabus, across 45 periods.</p></div><span className="section-caption"><span className="status-dot" />05 MODULES</span></div></Reveal>
        <div className="module-grid">{modules.map((module, i) => { const Icon = icons[i] ?? BookOpen; const pdf = notes.modules.find(item => item.number === module.number); return <Reveal key={module.title}><motion.article className="module-card syllabus-card" whileHover={reduced ? {} : { rotateX: 3, rotateY: -3, y: -3 }}><div className="flex items-center justify-between"><div className="module-icon"><Icon size={19} /></div><span className="font-mono text-[9px] text-muted-foreground">{module.periods} PERIODS</span></div><div className="module-label">MODULE {module.number}</div><h3>{module.title}</h3><p>{module.description}</p><div className="syllabus-footer"><Button variant="link" size="sm" className="pl-0" onClick={() => setLesson(i)} aria-label={`Read Module ${module.number}`}><BookOpen />Read topics<ArrowRight /></Button>{pdf && <Button asChild variant="ghost" size="icon"><a href={pdf.url} download={`mbu-module-${module.number}-notes.pdf`} aria-label={`Download Module ${module.number} PDF notes`} title="Download PDF notes"><Download /></a></Button>}<span className="module-number">{module.pages.length} TOPICS</span></div></motion.article></Reveal>; })}</div>
        <div className="mt-10"><h3 className="mb-5 text-xl font-medium">{cloud ? 'Course document' : 'Complete module documents'}</h3><div className="resource-grid">{uploadedModules.map((module, index) => <article key={module.number} className="resource-card"><div className="flex justify-between"><BookOpen className="text-primary" size={22} /><span className="font-mono text-xs text-muted-foreground">{module.pages} PAGES</span></div><p className="mb-0 mt-4 font-mono text-xs text-gold">{cloud ? '22IT102003 · COURSE HANDOUT' : `MODULE ${module.number}`}</p><h3>{module.title}</h3><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => setPdfModule(index)} aria-label={`Read complete Module ${module.number}`}><BookOpen />Read document</Button><Button asChild size="icon" variant="ghost"><a href={module.asset.url} download={module.asset.original_filename} aria-label={`Download complete Module ${module.number} PDF`} title="Download PDF"><Download /></a></Button></div></article>)}</div></div>
      </div></section>
      <section id="experiments" className="page-section"><div className="portal-container"><Reveal><div className="section-heading"><div><div className="eyebrow"><FlaskConical size={12} />LEARNING BY DOING</div><h2>Meet your next experiment.</h2><p>{cloud ? 'Virtual machines, cloud services, deployment and simulation from your course handout.' : 'From your first dataset to your first model. One discovery at a time.'}</p></div><span className="section-caption"><Code2 size={13} />{cloud ? 'CLOUD LAB' : 'PYTHON LAB'}</span></div></Reveal>
        {!cloud && !catalog.available && <p role="status" className="mb-4 text-sm text-gold">The shared library is temporarily unavailable. Original experiments remain available; saved changes and editing will return when the connection recovers.</p>}
        {!cloud && <ExperimentManager experiments={experiments} available={catalog.available} />}
        {cloud && <p className="mb-6 text-sm text-gold">12 exercises from your handout · Browser code is local practice; actual VM and cloud deployment requires the listed platform.</p>}
        <PersonalExperimentLibrary subjectCode={cloud ? '22IT102003' : '22DS102006'} />
        <div className="experiment-grid">{experiments.map(exp => <Reveal key={exp.id}><article className="experiment-card"><div className="flex items-center justify-between"><span className="font-mono text-[10px] text-primary">{exp.id}</span><span className="font-mono text-[8px] text-muted-foreground">{exp.tag}</span></div><h3>{exp.title}</h3><p>{exp.description}</p><div className="experiment-footer"><span className="flex items-center gap-1.5 font-mono text-[9px] text-muted-foreground"><Clock3 size={12} />{exp.duration}</span><Button asChild variant="link" size="sm" className="pr-0 text-[11px]"><Link to="/experiments/$experimentId" params={{ experimentId: exp.id }}>Open lab<ArrowUpRight /></Link></Button></div></article></Reveal>)}</div>
      </div></section>
      <section id="tools" className="page-section"><div className="portal-container"><Reveal><div className="section-heading"><div><div className="eyebrow"><Cpu size={12} />YOUR DATA TOOLKIT</div><h2>Good questions. Great tools.</h2><p>The essentials for every step of your data science journey.</p></div><span className="section-caption"><Sparkles size={13} />{String(tools.length).padStart(2, '0')} ESSENTIALS</span></div></Reveal><Reveal className="tool-grid">{tools.map(tool => <a key={tool.name} className="tool-card" href={tool.url} target="_blank" rel="noopener noreferrer" title={`${tool.name} documentation`}><span className="tool-symbol">{tool.symbol}</span><span className="text-[12px]">{tool.name}</span><span className="flex items-center gap-1 font-mono text-[8px] text-muted-foreground">DOCUMENTATION<ArrowUpRight size={10} /></span></a>)}</Reveal></div></section>
      <section id="resources" className="page-section"><div className="portal-container"><Reveal><div className="section-heading"><div><div className="eyebrow"><BookOpen size={12} />STUDY RESOURCES</div><h2>Your reference shelf.</h2><p>Course notes and open reading for deeper understanding.</p></div><span className="section-caption">05 MODULES · 45 PERIODS</span></div></Reveal><div className="resource-grid">{resources.map(resource => <Reveal key={resource.title}><article className="resource-card"><BookOpen className="text-gold" size={22} /><h3>{resource.title}</h3><p>{resource.description}</p><Button asChild variant="outline" size="sm"><a href={resource.type === 'pdf' ? notes.all.url : resource.url} download={resource.type === 'pdf' ? (cloud ? 'cloud-computing-course-handout.pdf' : 'mbu-data-science-course-notes.pdf') : resource.type === 'download' ? 'CC_CHO-SBosubabu.doc' : undefined} target={resource.type === 'pdf' || resource.type === 'download' ? undefined : '_blank'} rel="noopener noreferrer">{resource.type === 'pdf' || resource.type === 'download' ? <><Download />Download {resource.type === 'download' ? 'Word document' : cloud ? 'handout PDF' : 'all notes'}</> : <>Open reference<ArrowUpRight /></>}</a></Button></article></Reveal>)}</div></div></section>
      {cloud && <section className="portal-container pb-12"><h3 className="mb-4 text-xl">Textbooks & reference books</h3><ul className="divide-y divide-border">{cloudBooks.map(book => <li key={book} className="py-3 text-sm text-muted-foreground">{book}</li>)}</ul></section>}
      <VivaPractice key={`viva-${cloud}`} modules={modules} questions={questions} />
      <QuestionPapers key={`papers-${cloud}`} modules={modules} questions={questions} />
      <HackathonSection />
      <SkillLearnSection />
      <CertificationsSection />
      <CareersSection />
    </main><PortalFooter />
    {lesson !== null && modules[lesson] && <ModuleReader key={lesson} module={modules[lesson]} pdfUrl={notes.modules.find(item => item.number === modules[lesson]?.number)?.url ?? notes.all.url} close={() => setLesson(null)} />}
    {pdfModule !== null && uploadedModules[pdfModule] && <PdfModuleReader key={pdfModule} module={uploadedModules[pdfModule]} close={() => setPdfModule(null)} />}
  </>;
}
