import { useEffect, useRef, useState } from "react";

function ScrollStory({ chapters }) {
  const [activeChapter, setActiveChapter] = useState(0);
  const chapterRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveChapter(Number(entry.target.dataset.chapter));
      }
    }, { rootMargin: "-38% 0px -38% 0px", threshold: 0 });

    chapterRefs.current.forEach((chapter) => chapter && observer.observe(chapter));
    return () => observer.disconnect();
  }, [chapters.length]);

  const active = chapters[activeChapter];
  const ActiveIcon = active.icon;

  return (
    <section className="grid gap-5 md:grid-cols-[1.05fr_.95fr] md:gap-10" aria-label="Zozis not alma yolculuğu">
      <div className="story-stage sticky top-3 z-10 flex h-[36vh] min-h-60 items-center justify-center overflow-hidden rounded-[2rem] border-4 border-slate-900 bg-white p-3 shadow-[8px_8px_0px_0px_rgba(15,23,42,1)] md:top-24 md:h-[68vh] md:p-8">
        <div className={`absolute inset-0 ${active.color} opacity-70 transition-colors duration-700`} />
        <div className="absolute -left-10 -top-12 h-44 w-44 rounded-full border-[24px] border-white/50" />
        <div className="absolute -bottom-16 -right-10 h-52 w-52 rounded-full border-[28px] border-white/50" />
        <img key={active.image} className="story-art relative z-10 max-h-full w-full max-w-lg rounded-xl border-4 border-slate-900 object-contain shadow-[5px_5px_0px_0px_rgba(15,23,42,1)]" src={active.image} alt={active.alt} loading="lazy" />
        <div className="absolute bottom-3 left-3 z-20 flex items-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-3 py-2 text-xs font-black shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] md:bottom-5 md:left-5">
          <ActiveIcon /> <span>0{activeChapter + 1} / 0{chapters.length}</span>
        </div>
      </div>

      <div className="relative">
        {chapters.map((chapter, index) => {
          const Icon = chapter.icon;
          return (
            <article
              key={chapter.title}
              ref={(element) => { chapterRefs.current[index] = element; }}
              data-chapter={index}
              className={`story-chapter flex min-h-[58vh] flex-col justify-center border-b-2 border-slate-900/15 py-8 transition-all duration-500 md:min-h-[76vh] ${activeChapter === index ? "is-active" : ""}`}
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-slate-900 bg-[#26cc94] shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"><Icon /></div>
              <p className="mb-3 text-xs font-black uppercase tracking-[.18em] text-emerald-900">{chapter.eyebrow}</p>
              <h2 className="max-w-xl text-4xl font-black leading-[1.05] md:text-5xl">{chapter.title}</h2>
              <p className="mt-5 max-w-lg text-base font-bold leading-relaxed text-slate-700">{chapter.description}</p>
              <span className="mt-8 text-sm font-black text-slate-500">Aşağı kaydır, sıradaki adımı keşfet ↓</span>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default ScrollStory;
