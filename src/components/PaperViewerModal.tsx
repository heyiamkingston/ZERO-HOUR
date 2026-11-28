import type { PaperEvidence } from '../game/types';

interface PaperViewerModalProps {
  paper: PaperEvidence;
  onConfirm: () => void;
}

export function PaperViewerModal({ paper, onConfirm }: PaperViewerModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/45 p-3 sm:p-6 animate-fade-in">
      <article
        aria-label={paper.title}
        className="w-full max-w-[540px] max-h-[82vh] flex flex-col bg-[#f4ecd8] text-slate-900 border border-amber-900/35 shadow-2xl animate-dock-in"
      >
        {/* Paper Sheet Title */}
        <header className="px-7 pt-6 pb-4 border-b border-amber-900/20">
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-slate-950 leading-snug">
            {paper.title}
          </h2>
        </header>

        {/* Paper Contents Only */}
        <div className="flex-1 overflow-y-auto px-7 py-5 space-y-3.5 font-serif text-[15px] sm:text-[16px] leading-relaxed text-slate-900">
          {paper.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        {/* Fold / Close Action */}
        <footer className="px-7 py-3.5 bg-[#ebe1c7] border-t border-amber-900/20 flex justify-end">
          <button
            type="button"
            onClick={onConfirm}
            className="px-5 py-2 bg-slate-950 hover:bg-slate-800 text-[#f4ecd8] font-mono-tab text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Put Away Paper
          </button>
        </footer>
      </article>
    </div>
  );
}
