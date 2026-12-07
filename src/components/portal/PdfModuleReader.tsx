import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { ArrowLeft, ArrowRight, Download, BookOpen, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { UploadedModule } from '@/lib/uploaded-modules';

function PdfPage({ document, number }: { document: PDFDocumentProxy; number: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); } }, { rootMargin: '600px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    let stopped = false;
    let task: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | undefined;
    void document.getPage(number).then(page => {
      if (stopped || !canvas.current) return;
      const viewport = page.getViewport({ scale: 1.5 });
      canvas.current.width = Math.ceil(viewport.width);
      canvas.current.height = Math.ceil(viewport.height);
      task = page.render({ canvas: canvas.current, viewport });
      return task.promise;
    }).then(() => { if (!stopped) setReady(true); }).catch(() => { if (!stopped) setError('This page could not load. Reopen the document to try again.'); });
    return () => { stopped = true; task?.cancel(); };
  }, [document, number, visible]);
  return <div ref={container} className="pdf-page" aria-label={`PDF page ${number}`} data-ready={ready}>
    {!ready && <div className="pdf-page-loading">{error || <><Loader2 className="animate-spin" size={20} />Page {number}</>}</div>}
    <canvas ref={canvas} aria-label={`Document page ${number}`} />
  </div>;
}

export function PdfModuleReader({ module, close }: { module: UploadedModule; close: () => void }) {
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('pages');
  const [page, setPage] = useState(1);
  const [direction, setDirection] = useState(1);
  const reduced = useReducedMotion();
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | undefined;
    async function load() {
      try {
        const pdf = await import('pdfjs-dist');
        const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
        pdf.GlobalWorkerOptions.workerSrc = worker.default;
        if (cancelled) return;
        const loading = pdf.getDocument({ url: module.asset.url });
        task = loading;
        const result = await loading.promise;
        if (!cancelled) setDocument(result);
      } catch { if (!cancelled) setError('The PDF could not load. Please try again or download the original.'); }
    }
    void load();
    return () => { cancelled = true; void task?.destroy(); };
  }, [module.asset.url]);
  function turn(next: number) {
    if (!document || next < 1 || next > document.numPages) return;
    setDirection(next > page ? 1 : -1); setPage(next);
    scroll.current?.scrollTo({ top: 0 });
  }
  return <Dialog open onOpenChange={open => { if (!open) close(); }}><DialogContent className="pdf-reader-dialog" onKeyDown={event => { if (event.target instanceof HTMLInputElement || mode !== 'pages') return; if (event.key === 'ArrowLeft') turn(page - 1); if (event.key === 'ArrowRight') turn(page + 1); }}>
    <DialogHeader><p className="eyebrow"><BookOpen size={13} />MODULE {module.number} · UPLOADED NOTES</p><DialogTitle className="text-xl leading-snug">{module.title}</DialogTitle><DialogDescription>{document?.numPages ?? module.pages} pages · Original document</DialogDescription></DialogHeader>
    <div className="flex flex-wrap items-center justify-between gap-3"><Tabs value={mode} onValueChange={value => { setMode(value); scroll.current?.scrollTo({ top: 0 }); }}><TabsList aria-label="Reading mode"><TabsTrigger value="pages">Page turning</TabsTrigger><TabsTrigger value="scroll">Scroll</TabsTrigger></TabsList></Tabs><Button asChild variant="outline" size="sm"><a href={module.asset.url} download={module.asset.original_filename}><Download />Download PDF</a></Button></div>
    <div ref={scroll} className="pdf-reader-scroll">{error && <p role="alert" className="p-8 text-destructive">{error}</p>}{!document && !error && <div className="flex items-center justify-center gap-3 p-12 text-muted-foreground"><Loader2 className="animate-spin" />Loading document…</div>}{document && (mode === 'scroll' ? <div className="space-y-4">{Array.from({ length: document.numPages }, (_, index) => <PdfPage key={index} document={document} number={index + 1} />)}</div> : <motion.div key={page} className="pdf-turn" initial={reduced ? false : { rotateY: direction * 20, opacity: .4 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: .28 }}><PdfPage document={document} number={page} /></motion.div>)}</div>
    <div className="flex items-center justify-between gap-2"><Button size="sm" variant="outline" disabled={!document || page === 1 || mode === 'scroll'} onClick={() => turn(page - 1)}><ArrowLeft />Previous</Button><div className="flex items-center gap-2 text-xs text-muted-foreground"><span>Page</span><Input aria-label="PDF page number" className="h-8 w-16" type="number" min={1} max={document?.numPages ?? module.pages} disabled={!document || mode === 'scroll'} value={page} onChange={event => turn(Number(event.target.value))} /><span>of {document?.numPages ?? module.pages}</span></div><Button size="sm" variant="outline" disabled={!document || page === document.numPages || mode === 'scroll'} onClick={() => turn(page + 1)}>Next<ArrowRight /></Button></div>
  </DialogContent></Dialog>;
}