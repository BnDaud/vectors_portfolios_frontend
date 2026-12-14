import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { FiAlertTriangle, FiExternalLink, FiX } from "react-icons/fi";
import { usePageOwner } from "../pageOwner";
import { SharedBadge } from "../projectSharing";

// Details of one project: description, a link out to the live site, and a note about free hosting.
// Escape or a click outside closes it, the page behind stops scrolling, focus returns to the card.
const ProjectModal = ({ project, onClose }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    const escape = (e) => e.key === "Escape" && closeRef.current();
    const scroll = document.body.style.overflow;
    document.addEventListener("keydown", escape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", escape);
      document.body.style.overflow = scroll;
      opener?.focus?.();
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 px-3 sm:px-5" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-frame_border bg-frame_bg p-5 sm:p-7 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wide text-text_color">{project.category}</div>
            <h3 id="project-modal-title" className="text-xl font-semibold text-fg break-words">{project.name}</h3>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {project.project_link && (
              <a
                href={project.project_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-text_color px-4 py-1.5 text-sm font-semibold text-body_bg hover:brightness-110"
              >
                Visit project <FiExternalLink aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-frame_border text-fg hover:text-text_color"
            >
              <FiX aria-hidden="true" />
            </button>
          </div>
        </div>
        {project.thumbnail && (
          <img src={project.thumbnail} alt="" className="w-full max-h-56 rounded-xl object-cover" />
        )}
        <p className="text-fg/90 text-base leading-relaxed whitespace-pre-line break-words">
          {project.description || "No description yet."}
        </p>
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-text_color/40 border-l-4 border-l-text_color bg-text_color/10 p-3 text-sm text-fg">
          <FiAlertTriangle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-text_color" />
          <p>
            <strong className="text-text_color">Heads up:</strong> some of these projects are hosted on a free
            server. If a project is slow to open or is down, please reach out to the developer and I will
            boot it back up.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};

// `tracks` and `currentId` let the owner see which projects other portfolios share too.
const Portfolio = ({ username, portfolio, tracks = [], currentId }) => {
  const { canEdit: isAuthenticated } = usePageOwner();   // the owner of this page only
  const [display, setDisplay] = useState("All");
  const [selected, setSelected] = useState(null);

  const categories = useMemo(
    () => [...new Set(portfolio.map((p) => p.category))],
    [portfolio]
  );

  // newest first: a higher id means the project was added later
  const visible = useMemo(
    () => (display === "All" ? portfolio : portfolio.filter((p) => p.category === display)).slice().sort((a, b) => b.id - a.id),
    [portfolio, display]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="mt-5 bg-frame_bg border border-frame_border rounded-2xl shadow-xl mx-5 sm:mx-10 pb-6"
    >
      <h2 className="text-text_color text-center text-2xl pt-6 font-semibold">
        My Portfolio
      </h2>
      <div className="mt-5">
        <div className="flex flex-wrap gap-2 justify-center px-2">
          <button
            type="button"
            className={`text-sm px-4 py-1.5 rounded-full transition-colors ${
              display === "All"
                ? "bg-text_color text-body_bg"
                : "bg-body_bg text-fg hover:text-text_color"
            }`}
            onClick={() => setDisplay("All")}
          >
            {categories.length === 0 ? "No Portfolio" : "All"}
          </button>
          {categories.map((p) => (
            <button
              key={p}
              type="button"
              className={`text-sm px-4 py-1.5 rounded-full transition-colors ${
                display === p
                  ? "bg-text_color text-body_bg"
                  : "bg-body_bg text-fg hover:text-text_color"
              }`}
              onClick={() => setDisplay(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-4 px-4 justify-center mt-5">
        {visible.map((p, i) => (
          <motion.button
            type="button"
            key={p.id}
            onClick={() => setSelected(p)}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className="group block relative w-72 h-72 overflow-hidden rounded-xl border border-frame_border shadow-lg text-left"
          >
            <img
              src={p.thumbnail}
              alt={`${p.name} - ${p.category} project`}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            {isAuthenticated && p.tracks?.length > 1 && (
              <SharedBadge
                className="absolute left-3 top-3 shadow"
                others={p.tracks.filter((id) => id !== currentId).map((id) => tracks.find((t) => t.id === id)?.name).filter(Boolean)}
              />
            )}
            <div className="absolute left-4 bottom-4 right-4 text-white">
              <div className="text-xs uppercase tracking-wide text-text_color">
                {p.category}
              </div>
              <div className="text-lg font-semibold">{p.name}</div>
              <div className="text-xs mt-1 underline opacity-0 group-hover:opacity-100 transition-opacity">
                Click for details
              </div>
            </div>
          </motion.button>
        ))}
      </div>
      {selected && <ProjectModal project={selected} onClose={() => setSelected(null)} />}
    </motion.div>
  );
};

export default Portfolio;
