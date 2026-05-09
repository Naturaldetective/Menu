"use client";

import { DishImage } from "@/components/DishImage";
import { useMenu } from "@/lib/menu-context";

const inputBase =
  "rounded-sm border border-[var(--sidebar-border)] bg-[var(--shell-bg)] px-4 py-3 text-[var(--text-on-dark)] placeholder:text-[var(--text-muted-dark)] focus:border-[var(--gold)]/45 focus:outline-none focus:ring-1 focus:ring-[var(--gold)]/25";

export function DishEditor() {
  const { config, selectedCategoryId, selectedDishId, updateDish } = useMenu();

  const category = config.categories.find((c) => c.id === selectedCategoryId);
  const dish = category?.dishes.find((d) => d.id === selectedDishId);

  if (!category) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[var(--stage-main)] text-[var(--text-muted-dark)]">
        请选择左侧分类
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[var(--stage-main)] text-[var(--text-muted-dark)]">
        <p>该分类下暂无菜品，点击侧边栏「添加菜品」开始。</p>
      </div>
    );
  }

  const patch = (fieldPatch: Parameters<typeof updateDish>[2]) => {
    updateDish(category.id, dish.id, fieldPatch);
  };

  return (
    <div className="scrollbar-thin flex flex-1 flex-col gap-8 overflow-y-auto bg-[var(--stage-main)] p-8 md:p-10">
      <header className="border-b border-[var(--frame-border)] pb-6">
        <h2 className="font-serif text-xl font-semibold text-[var(--text-on-dark)]">编辑菜品</h2>
        <p className="mt-2 text-sm text-[var(--text-muted-dark)]">
          分类：<span className="text-[var(--gold)]">{category.name}</span>
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-muted)]">菜名</span>
            <input value={dish.name} onChange={(e) => patch({ name: e.target.value })} className={inputBase} />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-muted)]">价格</span>
            <input
              value={dish.price}
              onChange={(e) => patch({ price: e.target.value })}
              placeholder="例如 ¥68"
              className={inputBase}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-muted)]">包含食材</span>
            <textarea
              value={dish.ingredients}
              onChange={(e) => patch({ ingredients: e.target.value })}
              rows={4}
              className={`resize-y ${inputBase} text-sm leading-relaxed`}
              placeholder="主料、辅料…"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-muted)]">制作步骤</span>
            <textarea
              value={dish.steps}
              onChange={(e) => patch({ steps: e.target.value })}
              rows={8}
              className={`resize-y ${inputBase} text-sm leading-relaxed`}
              placeholder="分步骤描述…"
            />
          </label>
        </div>

        <div className="flex flex-col gap-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold-muted)]">菜品图片</span>
          <div className="overflow-hidden rounded-sm border border-[var(--frame-border)] bg-[var(--shell-bg)] ring-1 ring-black/30">
            {dish.imageUrl ? (
              <DishImage src={dish.imageUrl} alt={dish.name} className="aspect-square w-full object-cover" />
            ) : (
              <div className="flex aspect-square items-center justify-center text-xs text-[var(--text-muted-dark)]">暂无图片</div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="flex cursor-pointer flex-col gap-2">
              <span className="rounded-sm border border-[var(--gold)]/35 py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-[var(--gold)] hover:bg-[var(--gold)]/10">
                选择图片文件
              </span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => patch({ imageUrl: reader.result as string });
                  reader.readAsDataURL(file);
                  e.target.value = "";
                }}
              />
            </label>
            {dish.imageUrl ? (
              <button
                type="button"
                onClick={() => patch({ imageUrl: "" })}
                className="rounded-sm border border-[var(--sidebar-border)] py-2 text-xs text-[var(--text-muted-dark)] hover:border-[var(--gold)]/35 hover:text-[var(--gold)]"
              >
                移除图片
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
