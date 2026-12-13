import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  CopyPlus,
  Download,
  FileCheck,
  FileText,
  Hash,
  Layers,
  Search,
  ShieldCheck,
} from 'lucide-react';
import './tools-bubbles.css';
import pastedToolsContent from './tools-content.txt?raw';

const toolCards = [
  { name: 'Join Geometry', category: 'Modeling Tools', Icon: Layers, colors: ['#78B7E4', '#B9D9EF'], idealUsers: 'Structural and Architectural Modelers, BIM Coordinators' },
  { name: 'Split Column', category: 'Modeling Tools', Icon: CopyPlus, colors: ['#9CC9E8', '#D3E7F5'], idealUsers: 'Structural Engineers, Concrete/Formwork Modelers' },
  { name: 'Sequential Numbering', category: 'Modeling Tools', Icon: Hash, colors: ['#86BDE3', '#C4DFF2'], idealUsers: 'Structural Engineers, MEP Teams, Architectural Detailers' },
  { name: 'Tagless Elements', category: 'QA & QC', Icon: Search, colors: ['#A9D0EB', '#D7E9F5'], idealUsers: 'BIM Coordinators, Architects, Documentation Leads' },
  { name: 'Double Tags', category: 'QA & QC', Icon: CopyPlus, colors: ['#78B7E4', '#D3E7F5'], idealUsers: 'QA/QC Auditors, Drafting Managers' },
  { name: 'Empty Tags', category: 'QA & QC', Icon: FileCheck, colors: ['#9CC9E8', '#C4DFF2'], idealUsers: 'Project Architects, QA/QC Leads' },
  { name: 'Revision Manager', category: 'Reports & Exports', Icon: Layers, colors: ['#B9D9EF', '#E2F0F8'], idealUsers: 'Document Controllers, Project Managers' },
  { name: 'Batch Export', category: 'Reports & Exports', Icon: Download, colors: ['#86BDE3', '#D7E9F5'], idealUsers: 'All Revit Users, CAD/BIM Managers, Submittal Teams' },
  { name: 'Multi Category Report', category: 'Reports & Exports', Icon: Activity, colors: ['#78B7E4', '#C4DFF2'], idealUsers: 'Quantity Surveyors, Estimators, BIM Managers' },
  { name: 'Schedulink', category: 'Reports & Exports', Icon: FileText, colors: ['#A9D0EB', '#E2F0F8'], idealUsers: 'BIM Coordinators, Data Managers, Project Engineers' },
  { name: 'Manage License', category: 'License', Icon: ShieldCheck, colors: ['#9CC9E8', '#D7E9F5'], idealUsers: 'Individual Users, IT & BIM Administrators' },
];

const contentParagraphs = pastedToolsContent.split(/\r?\n[ \t]*\r?\n+/).slice(1);
const tools = toolCards.map((tool, index) => ({
  ...tool,
  intro: contentParagraphs[index * 3],
  description: contentParagraphs[index * 3 + 2],
}));

const bubbleSizes = [124, 100, 132, 96, 116, 104, 128, 92, 120, 108, 112];
const bubbleRadii = [1, .94, 1, .93, 1, .95, 1, .93, 1, .94, .97];
const bubbleShifts = [0, 2, 0, -2, 0, 2, 0, -2, 0, 2, 0];

export default function ToolsBubbleSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isIn, setIsIn] = useState(false);
  const cloudRef = useRef<HTMLDivElement | null>(null);
  const orbitPausedRef = useRef(false);
  const activeTool = activeIndex === null ? null : tools[activeIndex];

  useEffect(() => {
    const cloud = cloudRef.current;
    if (!cloud) return undefined;
    let orbitFrame = 0;
    let orbitWidth = 0;
    let orbitHeight = 0;
    let orbitRx = 0;
    let orbitRy = 0;
    let orbitItems: HTMLElement[] = [];
    const orbitStart = performance.now();
    const placeOrbit = (rotation = 0) => {
      orbitItems.forEach((button, index) => {
        const fraction = index / tools.length + bubbleShifts[index] / 360 + rotation;
        const angle = -Math.PI / 2 + fraction * Math.PI * 2;
        const x = Math.cos(angle) * orbitRx * bubbleRadii[index];
        const y = Math.sin(angle) * orbitRy * bubbleRadii[index];
        button.style.left = `${orbitWidth / 2 + x}px`;
        button.style.top = `${orbitHeight / 2 + y}px`;
      });
    };
    const layout = () => {
      const width = cloud.clientWidth;
      const height = cloud.clientHeight;
      const scale = Math.max(.5, Math.min(1, width / 1100));
      const maxBubble = Math.max(...bubbleSizes) * scale;
      orbitWidth = width;
      orbitHeight = height;
      orbitRx = Math.max(0, Math.min(width * .42, width / 2 - maxBubble / 2 - (width < 700 ? 12 : 14)));
      orbitRy = Math.max(0, height / 2 - maxBubble / 2 - (width < 700 ? 22 : 34));
      orbitItems = Array.from(cloud.querySelectorAll<HTMLElement>('.tb-item'));
      if (width < 700) {
        const scatteredPoints: [number, number][] = [
          [21, 11], [76, 8], [46, 26], [87, 36], [14, 44],
          [65, 48], [31, 59], [83, 67], [15, 79], [58, 84], [39, 89],
        ];
        orbitItems.forEach((button, index) => {
          const [x, y] = scatteredPoints[index];
          button.style.left = `${width * x / 100}px`;
          button.style.top = `${height * y / 100}px`;
          button.style.setProperty('--size', `${Math.round(bubbleSizes[index] * scale)}px`);
        });
        return;
      }
      orbitItems.forEach((button, index) => {
        button.style.setProperty('--size', `${Math.round(bubbleSizes[index] * scale)}px`);
      });
      placeOrbit();
    };
    const animateOrbit = (timestamp: number) => {
      if (orbitWidth >= 700 && !orbitPausedRef.current) placeOrbit((timestamp - orbitStart) / 120000);
      orbitFrame = window.requestAnimationFrame(animateOrbit);
    };
    layout();
    orbitFrame = window.requestAnimationFrame(animateOrbit);
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(cloud);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsIn(true);
        intersectionObserver.disconnect();
      }
    }, { threshold: .2 });
    intersectionObserver.observe(cloud);
    return () => {
      window.cancelAnimationFrame(orbitFrame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveIndex(null);
      if (event.key === 'ArrowRight') setActiveIndex((index) => ((index ?? 0) + 1) % tools.length);
      if (event.key === 'ArrowLeft') setActiveIndex((index) => ((index ?? 0) + tools.length - 1) % tools.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const root = document.querySelector<HTMLElement>('.tbm__body');
    if (!root) return undefined;
    root.scrollTop = 0;
    const updateScale = () => {
      const shrink = Math.min(root.scrollTop / 800, 1) * 0.04;
      root.style.setProperty('--content-scale', String(1 - shrink));
    };
    updateScale();
    root.addEventListener('scroll', updateScale, { passive: true });
    return () => root.removeEventListener('scroll', updateScale);
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    const root = document.querySelector<HTMLElement>('.tbm__body');
    if (!root) return undefined;
    const revealItems = Array.from(root.querySelectorAll<HTMLElement>('.tbm__reveal'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    revealItems.forEach((item, index) => {
      item.classList.remove('is-visible');
      item.style.setProperty('--reveal-index', String(index));
    });
    if (prefersReducedMotion) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('is-visible', entry.isIntersecting));
    }, { root, threshold: .08, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [activeIndex]);

  const setByOffset = (offset: number) => setActiveIndex(((activeIndex ?? 0) + offset + tools.length) % tools.length);
  const dockSize = typeof window === 'undefined' ? 100 : (window.innerWidth < 700 ? 72 : Math.min(132, Math.max(76, window.innerWidth * .086)));

  return (
    <>
      <section className="tb" id="toolkit" aria-labelledby="tb-title">
        <div className="tb__head">
          <span className="tb__eyebrow"><i />BIMEasy toolkit</span>
          <h2 className="tb__title" id="tb-title">Tools built for Revit</h2>
          <p className="tb__sub">Explore the tools that simplify modeling, documentation, and quality checks.</p>
        </div>

        <div ref={cloudRef} className={`tb__cloud${isIn ? ' is-in' : ''}`}>
          <div className="tb__orb-wrap" aria-hidden="true"><div className="tb__orb-par"><div className="tb__orb-pop"><span className="tb-orb tb__orb"><img className="tb__brand-logo" src={`${import.meta.env.BASE_URL}logo.png`} alt="" /></span></div></div></div>
          {tools.map(({ name, category, Icon, colors }, index) => (
            <button className="tb-item" key={name} type="button" aria-label={`${name} — ${category}. Open details`} onMouseEnter={() => { orbitPausedRef.current = true; }} onMouseLeave={() => { orbitPausedRef.current = false; }} onFocus={() => { orbitPausedRef.current = true; }} onBlur={() => { orbitPausedRef.current = false; }} onClick={() => setActiveIndex(index)}>
              <span className="tb-par"><span className="tb-pop" style={{ '--i': index } as CSSProperties}><span className="tb-float" style={{ '--dur': `${5 + (index % 4) * .9}s`, '--delay': `${-index * .7}s` } as CSSProperties}>
                <span className="tb-halo" style={{ '--glow': `${colors[0]}88` } as CSSProperties} /><span className="tb-sphere" style={{ '--glow': `${colors[0]}88`, '--c1': colors[0] } as CSSProperties}><Icon aria-hidden="true" /></span><span className="tb-name">{name}</span>
              </span></span></span>
            </button>
          ))}
        </div>

      </section>

      {createPortal(
        <div className={`tbm${activeTool ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="tbm-text" aria-hidden={!activeTool}>
          <div className="tbm__bg" onClick={() => setActiveIndex(null)} />
          {activeTool && <>
            <button className="tbm__back-logo" type="button" aria-label="Back to tools" onClick={() => setActiveIndex(null)}>
              <span className="tb-orb"><img src={`${import.meta.env.BASE_URL}logo.png`} alt="" /></span>
            </button>
            <div className="tbm__header"><div className="tbm__title-tab">{activeTool.name}</div></div>
          </>}
          {activeTool && <>
            <div className="tbm__body">
              <div className="tbm__content">
              <h1 className="tbm__page-title tbm__reveal">{activeTool.name}</h1>
              <p className="tbm__intro tbm__reveal">{activeTool.intro}</p>
              <div className="tbm__video tbm__reveal">
                <iframe
                  src="https://www.youtube-nocookie.com/embed/ErEQGY0mHvo?rel=0"
                  title={`${activeTool.name} BIMEasy tutorial video`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
              <p className="tbm__text tbm__reveal" id="tbm-text">{activeTool.description}</p>
              <div className="tbm__meta"><span className="tbm__chip">{activeTool.category}</span><Link className="tbm__link" to="/pricing">Explore plans <span aria-hidden="true">↗</span></Link></div>
              </div>
            </div>
            <div className="tbm__scroll-fade" aria-hidden="true" />
          </>}
          <div className="tbm__dock">
            {tools.map(({ name, Icon, colors }, index) => {
              let offset = index - (activeIndex ?? 0);
              if (offset > tools.length / 2) offset -= tools.length;
              if (offset < -tools.length / 2) offset += tools.length;
              const variables = {
                '--glow': `${colors[0]}88`, '--c1': colors[0],
                '--x': `${offset * dockSize * (window.innerWidth < 700 ? 1.28 : 1.6)}px`,
                // Raise the selected icon and its neighbours into a shallow arc
                // so every round symbol stays fully visible above the viewport edge.
                '--y': `${-(.62 + .12 * (4 - Math.min(offset * offset, 4))) * dockSize + dockSize * .42}px`,
                '--s': offset === 0 ? 1 : .84,
                '--o': Math.abs(offset) <= 2 ? 1 : 0,
              } as CSSProperties;
              return <button key={name} className={`tbm__dot${offset === 0 ? ' is-active' : ''}`} type="button" aria-label={name} aria-current={offset === 0} tabIndex={activeTool && Math.abs(offset) <= 2 ? 0 : -1} onClick={() => setActiveIndex(index)} style={variables}><span className="tb-halo" /><span className="tb-sphere"><Icon aria-hidden="true" /></span></button>;
            })}
          </div>
          {activeTool && <div className="tbm__foot"><span className="tbm__count"><b>{String(activeIndex! + 1).padStart(2, '0')}</b> / {String(tools.length).padStart(2, '0')} · {activeTool.category}</span><div className="tbm__nav"><button type="button" aria-label="Previous tool" onClick={() => setByOffset(-1)}><ChevronLeft /></button><button type="button" aria-label="Next tool" onClick={() => setByOffset(1)}><ChevronRight /></button></div></div>}
        </div>,
        document.body,
      )}
    </>
  );
}
