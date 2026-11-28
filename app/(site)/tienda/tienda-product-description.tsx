"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { sanitizeProductDescriptionHtml } from "@/lib/web-store/description";

/** Descripciones hasta esta altura se muestran enteras; las más largas se pliegan con «Ver más». */
const SHOW_FULL_MAX_PX = 180;
/** ~4 líneas a 14px / line-height 1.6 */
const COLLAPSED_MAX_PX = 110;

type Props = {
  html: string | null;
};

export function TiendaProductDescription({ html }: Props) {
  const [expanded, setExpanded] = useState(false);
  const innerRef = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState({ collapsed: 0, full: 0 });

  const fullHtml = useMemo(
    () => sanitizeProductDescriptionHtml(html),
    [html],
  );
  useEffect(() => {
    setExpanded(false);
  }, [fullHtml]);

  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el || !fullHtml) {
      setHeights({ collapsed: 0, full: 0 });
      return;
    }
    /* Se mide de nuevo al cambiar el ancho (la hoja del móvil abre animada y la primera medida no vale). */
    const measure = () => {
      const full = el.scrollHeight;
      const collapsed = full <= SHOW_FULL_MAX_PX ? full : COLLAPSED_MAX_PX;
      setHeights((prev) =>
        prev.full === full && prev.collapsed === collapsed ? prev : { collapsed, full },
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullHtml]);

  if (!fullHtml) return null;

  const canExpand = heights.full > heights.collapsed + 4;
  const maxHeight = !canExpand
    ? 0
    : expanded
      ? heights.full + 8
      : heights.collapsed;

  return (
    <div className="tienda-sheet__desc">
      <div
        className={
          "tienda-sheet__desc-clip" +
          (expanded ? " is-expanded" : "") +
          (canExpand && !expanded ? " is-collapsed" : "")
        }
        style={{ maxHeight: maxHeight > 0 ? maxHeight : undefined }}
      >
        <div
          ref={innerRef}
          className="tienda-sheet__desc-prose"
          dangerouslySetInnerHTML={{ __html: fullHtml }}
        />
        {canExpand && !expanded ? (
          <div className="tienda-sheet__desc-fade">
            <button
              type="button"
              className="tienda-sheet__desc-more"
              aria-expanded={false}
              onClick={() => setExpanded(true)}
            >
              Ver más
            </button>
          </div>
        ) : null}
      </div>

      {canExpand && expanded ? (
        <button
          type="button"
          className="tienda-sheet__desc-more"
          aria-expanded={true}
          onClick={() => setExpanded(false)}
        >
          Ver menos
        </button>
      ) : null}
    </div>
  );
}
