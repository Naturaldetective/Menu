"use client";

import { DishEditor } from "@/components/DishEditor";
import { DisplayStage } from "@/components/DisplayStage";
import { Sidebar } from "@/components/Sidebar";
import { exportConfigJson, parseImportedConfig, useMenu } from "@/lib/menu-context";
import { defaultConfig } from "@/types/menu";
import { useCallback, useRef, useState } from "react";

type SidebarMode = "expanded" | "collapsed" | "hidden";

export default function Home() {
  const { config, replaceConfig } = useMenu();
  const fileImportRef = useRef<HTMLInputElement>(null);
  const [appMode, setAppMode] = useState<"display" | "manage">("display");
  const [sidebarDisplay, setSidebarDisplay] = useState<SidebarMode>("expanded");
  const [sidebarManage, setSidebarManage] = useState<SidebarMode>("expanded");
  const [importMessage, setImportMessage] = useState<string | null>(null);

  const handleExport = useCallback(() => {
    const blob = new Blob([exportConfigJson(config)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `menu-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [config]);

  const handleImportFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = reader.result as string;
          const next = parseImportedConfig(text);
          replaceConfig(next);
          setImportMessage("导入成功");
        } catch (e) {
          setImportMessage(e instanceof Error ? e.message : "导入失败");
        }
        setTimeout(() => setImportMessage(null), 3200);
      };
      reader.readAsText(file, "utf-8");
    },
    [replaceConfig],
  );

  if (appMode === "display") {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--shell-bg)] text-[var(--text-on-dark)]">
        <header className="shrink-0 border-b border-[var(--frame-border)] px-5 py-6 md:px-12 md:py-8">
          <div className="mx-auto flex max-w-[100rem] items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div
                className="hidden h-14 w-px shrink-0 bg-gradient-to-b from-transparent via-[var(--gold)] to-transparent opacity-70 sm:block"
                aria-hidden
              />
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.42em] text-[var(--gold-muted)]">
                  Fine Dining
                </p>
                <h1 className="mt-1 font-serif text-2xl font-semibold tracking-[0.04em] text-[var(--text-on-dark)] md:text-3xl">
                  那氏菜单
                </h1>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  replaceConfig(defaultConfig());
                }}
                className="rounded-sm border border-[var(--frame-border)] px-4 py-2.5 text-[11px] font-medium text-[var(--text-muted-dark)] transition hover:border-[var(--gold)]/40 hover:text-[var(--gold)]"
              >
                载入示例
              </button>
              <button
                type="button"
                onClick={() => setAppMode("manage")}
                className="rounded-sm border border-[var(--gold)]/45 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--gold)] transition hover:bg-[var(--gold)]/12"
              >
                管理菜品
              </button>
            </div>
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col px-3 pb-4 pt-1 md:px-8 md:pb-10 md:pt-2">
          <div className="mx-auto flex min-h-0 w-full max-w-[100rem] flex-1 overflow-hidden rounded-sm border border-[var(--frame-border)] bg-[var(--frame-inner)] shadow-[0_0_0_1px_rgba(0,0,0,0.5),0_28px_100px_rgba(0,0,0,0.65)]">
            <Sidebar variant="browse" mode={sidebarDisplay} setMode={setSidebarDisplay} />
            <DisplayStage onEnterManage={() => setAppMode("manage")} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--shell-bg)] text-[var(--text-on-dark)]">
      <header className="shrink-0 border-b border-[var(--frame-border)] px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-[100rem] flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[var(--gold-muted)]">那氏菜单 · 后台</p>
            <h1 className="mt-1 font-serif text-xl font-semibold text-[var(--text-on-dark)]">菜品管理</h1>
            <p className="mt-1 text-xs text-[var(--text-muted-dark)]">编辑完成后返回展示页即可预览</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {importMessage ? (
              <span className="text-xs text-[var(--gold-bright)]" role="status">
                {importMessage}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setAppMode("display")}
              className="rounded-sm bg-[var(--gold)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--shell-bg)] transition hover:brightness-110"
            >
              返回展示
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="rounded-sm border border-[var(--frame-border)] px-4 py-2.5 text-xs font-medium text-[var(--text-on-dark)] transition hover:bg-[var(--sidebar-active)]"
            >
              导出配置
            </button>
            <button
              type="button"
              onClick={() => fileImportRef.current?.click()}
              className="rounded-sm border border-[var(--gold)]/35 px-4 py-2.5 text-xs font-medium text-[var(--gold)] transition hover:bg-[var(--gold)]/10"
            >
              导入配置
            </button>
            <button
              type="button"
              onClick={() => {
                replaceConfig(defaultConfig());
                setImportMessage("已载入示例菜单（含占位图）");
                setTimeout(() => setImportMessage(null), 2800);
              }}
              className="rounded-sm border border-[var(--frame-border)] px-4 py-2.5 text-xs font-medium text-[var(--text-muted-dark)] transition hover:border-[var(--gold)]/35 hover:text-[var(--gold)]"
            >
              载入示例菜单
            </button>
            <input
              ref={fileImportRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                handleImportFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 px-3 pb-6 pt-2 md:px-8">
        <div className="mx-auto flex min-h-0 w-full max-w-[100rem] flex-1 overflow-hidden rounded-sm border border-[var(--frame-border)] bg-[var(--frame-inner)] shadow-[0_20px_80px_rgba(0,0,0,0.5)]">
          <Sidebar variant="admin" mode={sidebarManage} setMode={setSidebarManage} />
          <DishEditor />
        </div>
      </div>
    </div>
  );
}
