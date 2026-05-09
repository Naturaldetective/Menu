"use client";

import { useMenu } from "@/lib/menu-context";
import { useState } from "react";

type SidebarMode = "expanded" | "collapsed" | "hidden";

export type SidebarVariant = "admin" | "browse";

export function Sidebar({
  mode,
  setMode,
  variant = "admin",
}: {
  mode: SidebarMode;
  setMode: (m: SidebarMode) => void;
  /** browse：仅浏览选类选菜，适合大屏展示 */
  variant?: SidebarVariant;
}) {
  const {
    config,
    selectedCategoryId,
    selectedDishId,
    setSelectedCategoryId,
    setSelectedDishId,
    addCategory,
    renameCategory,
    removeCategory,
    addDish,
    removeDish,
  } = useMenu();

  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatValue, setEditingCatValue] = useState("");

  const browse = variant === "browse";

  if (mode === "hidden") {
    return (
      <button
        type="button"
        onClick={() => setMode("expanded")}
        className={
          browse
            ? "fixed left-3 top-[7.25rem] z-[60] flex h-10 items-center gap-2 rounded-sm border border-[var(--frame-border)] bg-[var(--sidebar-elevated)] px-3 text-sm font-medium text-[var(--text-on-dark)] shadow-lg hover:bg-[var(--sidebar-bg)] md:top-[8rem]"
            : "fixed left-4 top-4 z-[60] flex h-11 items-center gap-2 rounded-sm border border-[var(--frame-border)] bg-[var(--sidebar-elevated)] px-4 text-sm font-medium text-[var(--text-on-dark)] shadow-lg hover:bg-[var(--sidebar-bg)]"
        }
        aria-label="显示分类栏"
      >
        <span className="text-lg">☰</span>
        {browse ? "分类" : "菜单"}
      </button>
    );
  }

  const narrow = mode === "collapsed";

  const shell =
    browse
      ? "border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)]"
      : "border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)]";

  const expandedW = browse ? "w-[198px]" : "w-[228px]";

  return (
    <aside
      className={`relative z-30 flex h-full shrink-0 flex-col transition-[width] duration-300 ease-out ${shell} ${
        narrow ? "w-[46px]" : expandedW
      }`}
    >
      <div
        className={`flex items-center justify-between gap-1 border-b px-2 py-2.5 ${
          browse ? "border-[var(--sidebar-border)]" : "border-zinc-700/50"
        } ${narrow ? "flex-col px-1 py-3" : ""}`}
      >
        {!narrow && (
          <span
            className={`min-w-0 flex-1 truncate text-[10px] font-bold uppercase tracking-[0.2em] ${browse ? "text-[var(--gold-muted)]" : "text-[var(--gold-muted)]"}`}
          >
            {browse ? "点选分类" : "菜品分类"}
          </span>
        )}
        <div className={`flex shrink-0 gap-0.5 ${narrow ? "flex-col" : ""}`}>
          <button
            type="button"
            title={narrow ? "展开" : "收起"}
            onClick={() => setMode(narrow ? "expanded" : "collapsed")}
            className="rounded-sm p-1.5 text-[var(--text-muted-dark)] hover:bg-[var(--sidebar-active)] hover:text-[var(--gold)]"
          >
            {narrow ? "⟩" : "⟨"}
          </button>
          <button
            type="button"
            title="收起为浮动按钮"
            onClick={() => setMode("hidden")}
            className="rounded-sm p-1.5 text-[var(--text-muted-dark)] hover:bg-[var(--sidebar-active)] hover:text-[var(--gold)]"
          >
            ×
          </button>
        </div>
      </div>

      {!narrow && !browse && (
        <div className="border-b border-[var(--sidebar-border)] p-3">
          <div className="flex gap-2">
            <input
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="新分类名称"
              className="min-w-0 flex-1 rounded-sm border border-[var(--sidebar-border)] bg-[var(--shell-bg)] px-3 py-2 text-sm text-[var(--text-on-dark)] placeholder:text-[var(--text-muted-dark)] focus:border-[var(--gold)]/50 focus:outline-none focus:ring-1 focus:ring-[var(--gold)]/30"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addCategory(newCatName);
                  setNewCatName("");
                }
              }}
            />
            <button
              type="button"
              onClick={() => {
                addCategory(newCatName);
                setNewCatName("");
              }}
              className="shrink-0 rounded-sm bg-[var(--gold)] px-3 py-2 text-sm font-semibold text-[var(--shell-bg)] hover:brightness-110"
            >
              添加
            </button>
          </div>
        </div>
      )}

      <nav className="scrollbar-thin flex flex-1 flex-col gap-2 overflow-y-auto p-1.5">
        {config.categories.map((cat) => {
          const activeCat = cat.id === selectedCategoryId;
          return (
            <div
              key={cat.id}
              className={
                browse
                  ? "overflow-hidden rounded-sm bg-[var(--sidebar-elevated)] ring-1 ring-[var(--sidebar-border)]"
                  : "rounded-sm bg-[var(--sidebar-elevated)] ring-1 ring-[var(--sidebar-border)]"
              }
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  const first = cat.dishes[0];
                  setSelectedDishId(first?.id ?? null);
                }}
                className={`flex w-full items-center gap-1.5 rounded-t-sm px-2.5 py-2.5 text-left ${narrow ? "justify-center px-1" : ""} ${
                  browse
                    ? activeCat
                      ? "border-l-2 border-[var(--gold)] bg-[var(--sidebar-active)] text-[var(--text-on-dark)]"
                      : "border-l-2 border-transparent text-[var(--text-muted-dark)] hover:bg-[var(--sidebar-active)] hover:text-[var(--text-on-dark)]"
                    : activeCat
                      ? "border-l-2 border-[var(--gold)] bg-[var(--sidebar-active)] text-[var(--text-on-dark)]"
                      : "border-l-2 border-transparent text-[var(--text-muted-dark)] hover:bg-[var(--sidebar-active)]"
                } ${browse && !narrow ? "text-[13px] font-semibold tracking-wide" : "text-sm"}`}
              >
                {narrow ? (
                  <span className="text-xs font-bold" title={cat.name}>
                    {cat.name.slice(0, 1)}
                  </span>
                ) : browse ? (
                  <span className="flex-1 truncate font-medium">{cat.name}</span>
                ) : editingCatId === cat.id ? (
                  <input
                    autoFocus
                    value={editingCatValue}
                    onChange={(e) => setEditingCatValue(e.target.value)}
                    className="min-w-0 flex-1 rounded-sm border border-[var(--sidebar-border)] bg-[var(--shell-bg)] px-2 py-1 text-sm text-[var(--text-on-dark)]"
                    onBlur={() => {
                      renameCategory(cat.id, editingCatValue);
                      setEditingCatId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        renameCategory(cat.id, editingCatValue);
                        setEditingCatId(null);
                      }
                    }}
                  />
                ) : (
                  <>
                    <span className="flex-1 truncate font-medium">{cat.name}</span>
                    <button
                      type="button"
                      className="rounded px-1 text-xs text-[var(--text-muted-dark)] hover:text-[var(--gold)]"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingCatId(cat.id);
                        setEditingCatValue(cat.name);
                      }}
                    >
                      改名
                    </button>
                    <button
                      type="button"
                      className="rounded px-1 text-xs text-red-400/90 hover:text-red-300"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCategory(cat.id);
                      }}
                    >
                      删
                    </button>
                  </>
                )}
              </button>

              {!narrow && activeCat && (
                <div
                  className={
                    browse
                      ? "border-t border-[var(--sidebar-border)] bg-black/15 px-1 pb-2 pt-1.5"
                      : "border-t border-[var(--sidebar-border)] px-2 pb-2 pt-1"
                  }
                >
                  {!browse && (
                    <button
                      type="button"
                      onClick={() => addDish(cat.id)}
                      className="mb-2 w-full rounded-sm border border-dashed border-[var(--sidebar-border)] py-1.5 text-xs text-[var(--text-muted-dark)] hover:border-[var(--gold)]/45 hover:text-[var(--gold)]"
                    >
                      + 添加菜品
                    </button>
                  )}
                  {/* 菜品相对分类标题横向缩进 + 左侧导轨，形成层级 */}
                  <ul
                    className={`flex max-h-52 flex-col gap-1 overflow-y-auto scrollbar-thin ${
                      browse
                        ? "relative ml-2 mr-0.5 mt-0.5 border-l border-[var(--sidebar-rail)] pl-2.5"
                        : "relative ml-1.5 mt-1 border-l border-[var(--sidebar-rail)] pl-2.5"
                    }`}
                  >
                    {cat.dishes.map((d, di) => (
                      <li key={d.id} className="flex items-stretch gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedDishId(d.id)}
                          className={
                            browse
                              ? `flex min-w-0 flex-1 translate-x-0.5 items-center gap-1.5 rounded-sm px-2 py-1.5 text-left text-[11px] leading-snug transition-colors ${
                                  d.id === selectedDishId
                                    ? "bg-[var(--sidebar-active)] font-medium text-[var(--text-on-dark)] ring-1 ring-[var(--gold)]/35"
                                    : "bg-white/[0.04] text-[var(--text-muted-dark)] ring-1 ring-[var(--sidebar-border)] hover:bg-white/[0.07] hover:text-[var(--text-on-dark)]"
                                }`
                              : `flex min-w-0 flex-1 items-center rounded-sm px-2 py-1.5 text-left text-xs ${
                                  d.id === selectedDishId
                                    ? "bg-[var(--sidebar-active)] text-[var(--gold-bright)] ring-1 ring-[var(--gold)]/35"
                                    : "text-[var(--text-muted-dark)] hover:bg-[var(--sidebar-active)] hover:text-[var(--text-on-dark)]"
                                }`
                          }
                        >
                          {browse ? (
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--shell-bg)] text-[9px] font-bold text-[var(--gold)] ring-1 ring-[var(--gold)]/35">
                              {di + 1}
                            </span>
                          ) : null}
                          <span className="min-w-0 truncate">{d.name || "（未命名）"}</span>
                        </button>
                        {!browse && (
                          <button
                            type="button"
                            className="shrink-0 rounded px-1 text-[10px] text-red-400 hover:bg-red-950/40"
                            onClick={() => removeDish(cat.id, d.id)}
                          >
                            ×
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                  {browse && cat.dishes.length === 0 ? (
                    <p className="ml-3 py-2 pl-2 text-[10px] leading-relaxed text-[var(--text-muted-dark)]">该分类暂无菜品</p>
                  ) : null}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
