"use client";

import { DishImage } from "@/components/DishImage";
import { useMenu } from "@/lib/menu-context";
import type { Dish } from "@/types/menu";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

const NAME_CELL_PX = 144;

function DishPreviewThumb({
  dish,
  label,
  position,
  dimmed,
}: {
  dish: Dish | null;
  label: string;
  position: "prev" | "next";
  dimmed: boolean;
}) {
  const tilt = position === "prev" ? "rotateY(22deg) translateZ(-28px)" : "rotateY(-22deg) translateZ(-28px)";
  return (
    <div
      className={`flex h-[248px] w-[176px] shrink-0 flex-col overflow-hidden rounded-sm border border-[var(--frame-border)] bg-[var(--sidebar-elevated)] shadow-lg ring-1 ring-black/40 transition-all duration-500 ${
        position === "prev" ? "origin-right" : "origin-left"
      } ${dimmed ? "pointer-events-none scale-[0.96]" : ""}`}
      style={{
        transform: dish && !dimmed ? tilt : dimmed ? "scale(0.96)" : "scale(0.92) translateZ(-80px)",
        opacity: dimmed ? 0 : dish ? 0.88 : 0.28,
      }}
    >
      <div className="relative h-[118px] w-full bg-[var(--shell-bg)]">
        {dish?.imageUrl ? (
          <DishImage src={dish.imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-[10px] text-[var(--text-muted-dark)]">无图</div>
        )}
      </div>
      <div className="flex flex-1 flex-col border-t border-[var(--sidebar-border)] p-2.5">
        <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-muted)]">{label}</span>
        <p className="mt-1 line-clamp-2 text-xs font-medium text-[var(--text-on-dark)]">{dish?.name ?? "—"}</p>
        {dish?.price ? <p className="mt-auto text-xs font-semibold text-[var(--gold)]">{dish.price}</p> : null}
      </div>
    </div>
  );
}

function DishHeroCard({ dish }: { dish: Dish }) {
  return (
    <article className="luxury-hero-glow paper-sheen book-spine-shadow relative overflow-hidden rounded-sm border border-[var(--paper-edge)] bg-[var(--paper)] backface-hidden">
      <div className="grid gap-0 lg:grid-cols-[1.2fr_1fr]">
        <div className="relative min-h-[280px] bg-[#1a1916] lg:min-h-[520px]">
          {dish.imageUrl ? (
            <DishImage src={dish.imageUrl} alt={dish.name} className="h-full min-h-[280px] w-full object-cover lg:min-h-[520px]" />
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-2 lg:min-h-[520px]">
              <span className="text-xs uppercase tracking-[0.35em] text-[var(--gold-muted)]">No image</span>
              <span className="text-lg text-[var(--text-muted-dark)]">暂无菜品图片</span>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-5 p-8 md:gap-6 md:p-12 lg:p-14">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--accent)] md:text-sm">今日推荐</p>
            <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-[var(--ink)] md:text-5xl lg:text-6xl">
              {dish.name || "未命名菜品"}
            </h1>
            {dish.price ? (
              <p className="mt-5 font-serif text-3xl font-semibold text-[var(--ink)] md:text-4xl">{dish.price}</p>
            ) : null}
          </div>
          {dish.ingredients ? (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 md:text-sm">食材</h2>
              <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-stone-800 md:text-lg">{dish.ingredients}</p>
            </section>
          ) : null}
          {dish.steps ? (
            <section className="scrollbar-thin max-h-56 overflow-y-auto md:max-h-64">
              <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500 md:text-sm">制作步骤</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-700 md:text-base">{dish.steps}</p>
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function DishUnderlay({ dish }: { dish: Dish | null }) {
  if (!dish) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
      <article className="w-full max-w-6xl overflow-hidden rounded-sm border border-[var(--paper-edge)] bg-[var(--paper)] opacity-[0.98] shadow-inner">
        <div className="grid gap-0 lg:grid-cols-[1.2fr_1fr]">
          <div className="relative min-h-[280px] bg-[#1a1916] lg:min-h-[520px]">
            {dish.imageUrl ? <DishImage src={dish.imageUrl} alt="" className="h-full w-full object-cover" /> : null}
          </div>
          <div className="flex flex-col gap-3 p-8 md:p-12">
            <h2 className="font-serif text-3xl font-bold text-[var(--ink)] md:text-4xl">{dish.name}</h2>
            {dish.price ? <p className="text-xl text-stone-700">{dish.price}</p> : null}
          </div>
        </div>
      </article>
    </div>
  );
}

/** 仅菜名：三倍列表循环，当前项始终落在轨道几何中心 */
function DishNameRail({
  dishes,
  selectedId,
  onSelect,
  blocked,
}: {
  dishes: Dish[];
  selectedId: string;
  onSelect: (id: string) => void;
  blocked: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);

  const n = dishes.length;
  const rawIdx = dishes.findIndex((d) => d.id === selectedId);
  const idx = rawIdx >= 0 ? rawIdx : 0;
  const extended = useMemo(() => (n ? [...dishes, ...dishes, ...dishes] : []), [dishes, n]);
  const centerSlot = n ? n + idx : 0;

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el || !n) return;
    const update = () => {
      const w = el.clientWidth;
      setShift(w / 2 - centerSlot * NAME_CELL_PX - NAME_CELL_PX / 2);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [centerSlot, n]);

  if (!n) return null;

  return (
    <div
      ref={wrapRef}
      className="name-rail-fade relative z-10 h-[52px] w-full max-w-[56rem] shrink-0 overflow-hidden md:h-[56px]"
    >
      <div
        className="flex h-full will-change-transform"
        style={{
          width: extended.length * NAME_CELL_PX,
          transform: `translateX(${shift}px)`,
          transition: blocked ? "none" : "transform 0.55s cubic-bezier(0.25, 0.8, 0.25, 1)",
        }}
      >
        {extended.map((d, i) => {
          const isCenter = i === centerSlot;
          return (
            <button
              key={`${d.id}-${i}`}
              type="button"
              disabled={blocked}
              onClick={() => {
                if (blocked || d.id === selectedId) return;
                onSelect(d.id);
              }}
              style={{ width: NAME_CELL_PX }}
              className={`flex h-full shrink-0 flex-col items-center justify-center border-r border-[var(--rail-edge)] px-1 text-center transition-colors last:border-r-0 ${
                isCenter
                  ? "bg-black/35 text-[var(--gold-bright)]"
                  : "bg-transparent text-[var(--text-muted-dark)] hover:bg-black/25 hover:text-[var(--text-on-dark)]"
              }`}
            >
              <span
                className={`line-clamp-2 w-full leading-tight ${
                  isCenter ? "font-serif text-[13px] font-semibold tracking-wide md:text-sm" : "text-[10px] font-medium md:text-[11px]"
                }`}
              >
                {d.name || "未命名"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DisplayStage({
  onEnterManage,
}: {
  onEnterManage?: () => void;
}) {
  const { config, selectedCategoryId, selectedDishId, setSelectedDishId } = useMenu();
  const [flipClass, setFlipClass] = useState("");
  const [pendingNav, setPendingNav] = useState<"next" | "prev" | null>(null);

  const category = useMemo(
    () => config.categories.find((c) => c.id === selectedCategoryId),
    [config.categories, selectedCategoryId],
  );

  const index = useMemo(() => {
    if (!category || !selectedDishId) return -1;
    return category.dishes.findIndex((d) => d.id === selectedDishId);
  }, [category, selectedDishId]);

  const prevDish = category && index > 0 ? category.dishes[index - 1] : null;
  const nextDish = category && index >= 0 && index < category.dishes.length - 1 ? category.dishes[index + 1] : null;
  const current = category && index >= 0 ? category.dishes[index] : null;

  const isFlipping = !!flipClass;

  const finishFlip = useCallback(() => {
    if (!category || !pendingNav || index < 0) {
      setFlipClass("");
      setPendingNav(null);
      return;
    }
    const target = pendingNav === "next" ? category.dishes[index + 1] : category.dishes[index - 1];
    if (target) setSelectedDishId(target.id);
    setFlipClass("");
    setPendingNav(null);
  }, [category, pendingNav, index, setSelectedDishId]);

  const goNext = useCallback(() => {
    if (!nextDish || flipClass) return;
    setPendingNav("next");
    setFlipClass("book-flip-next");
  }, [nextDish, flipClass]);

  const goPrev = useCallback(() => {
    if (!prevDish || flipClass) return;
    setPendingNav("prev");
    setFlipClass("book-flip-prev");
  }, [prevDish, flipClass]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  if (!category || !current) {
    const hint =
      category && category.dishes.length === 0
        ? "当前分类尚无菜品，请切换分类或前往管理添加。"
        : "请在左侧选择分类与菜品。";
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 bg-[var(--stage-main)] px-8 py-16 text-center">
        <div className="max-w-md rounded-sm border border-[var(--frame-border)] bg-[var(--sidebar-elevated)] px-10 py-12 shadow-xl">
          <p className="font-serif text-xl font-semibold text-[var(--text-on-dark)]">{hint}</p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted-dark)]">
            左侧为料理分类；完整编辑与配置导入导出请在「管理菜品」中进行。
          </p>
          {onEnterManage ? (
            <button
              type="button"
              onClick={onEnterManage}
              className="mt-10 rounded-sm bg-[var(--gold)] px-8 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[var(--shell-bg)] transition hover:brightness-110"
            >
              管理菜品
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-[var(--stage-main)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.4]"
        style={{
          background: "radial-gradient(ellipse 90% 70% at 50% 80%, rgba(201,169,98,0.06) 0%, transparent 55%)",
        }}
        aria-hidden
      />

      <header className="relative z-10 flex shrink-0 flex-wrap items-center justify-between gap-4 border-b border-[var(--frame-border)] bg-[var(--header-bar)] px-6 py-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[var(--gold-muted)]">那氏菜单</span>
          <span className="hidden h-4 w-px bg-[var(--frame-border)] sm:block" aria-hidden />
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-serif text-xl text-[var(--text-on-dark)] md:text-2xl">{category.name}</span>
            <span className="tabular-nums text-sm text-[var(--text-muted-dark)]">
              {index + 1}
              <span className="mx-1.5 text-[var(--frame-border)]">/</span>
              {category.dishes.length}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={goPrev}
            disabled={!prevDish || !!flipClass}
            className="rounded-sm border border-[var(--frame-border)] px-4 py-2 text-xs font-medium text-[var(--text-on-dark)] transition hover:border-[var(--gold)]/45 hover:text-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-35"
          >
            上一道
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={!nextDish || !!flipClass}
            className="rounded-sm bg-[var(--gold)] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[var(--shell-bg)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-35"
          >
            下一道
          </button>
          {onEnterManage ? (
            <button
              type="button"
              onClick={onEnterManage}
              className="rounded-sm border border-[var(--gold)]/40 px-4 py-2 text-xs font-medium text-[var(--gold)] transition hover:bg-[var(--gold)]/10"
            >
              管理
            </button>
          ) : null}
        </div>
      </header>

      <div
        className="relative z-10 flex shrink-0 flex-col items-center border-b border-[var(--rail-edge)] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        style={{
          background: `linear-gradient(180deg, var(--rail-flat) 0%, var(--rail-flat-mid) 100%)`,
        }}
      >
        <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.28em] text-[var(--gold-muted)]">本类菜品</p>
        <DishNameRail
          dishes={category.dishes}
          selectedId={selectedDishId ?? current.id}
          blocked={isFlipping}
          onSelect={(id) => setSelectedDishId(id)}
        />
      </div>

      <main className="relative z-10 perspective-stage scrollbar-thin flex flex-1 flex-col items-center justify-center overflow-y-auto overflow-x-hidden px-5 py-10 md:px-10 md:py-14">
        <div className="flex w-full max-w-[90rem] flex-wrap items-center justify-center gap-10 lg:flex-nowrap lg:gap-14">
          <div className="order-2 lg:order-1">
            <DishPreviewThumb dish={prevDish} label="上一道" position="prev" dimmed={isFlipping} />
          </div>

          <div className="relative order-1 isolate flex min-h-[480px] w-full max-w-6xl flex-1 items-center justify-center overflow-hidden lg:order-2">
            {pendingNav === "next" && nextDish ? <DishUnderlay dish={nextDish} /> : null}
            {pendingNav === "prev" && prevDish ? <DishUnderlay dish={prevDish} /> : null}
            <div
              key={current.id}
              className={`preserve-3d relative z-10 mx-auto w-full max-w-6xl ${flipClass}`}
              onAnimationEnd={(e) => {
                if (e.target !== e.currentTarget) return;
                finishFlip();
              }}
            >
              <DishHeroCard dish={current} />
            </div>
          </div>

          <div className="order-3">
            <DishPreviewThumb dish={nextDish} label="下一道" position="next" dimmed={isFlipping} />
          </div>
        </div>
      </main>
    </div>
  );
}
