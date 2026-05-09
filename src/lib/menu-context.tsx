"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createId,
  defaultConfig,
  totalDishCount,
  type Category,
  type Dish,
  type MenuConfig,
} from "@/types/menu";

const STORAGE_KEY = "menu-display-config-v2";
/** 旧版 key：读过一次后若仍为空菜单会写入新版示例 */
const LEGACY_STORAGE_KEY = "menu-display-config-v1";

function parseStoredMenu(raw: string): MenuConfig | null {
  try {
    const parsed = JSON.parse(raw) as MenuConfig;
    if (parsed?.version !== 1 || !Array.isArray(parsed.categories)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function loadFromStorage(): MenuConfig {
  if (typeof window === "undefined") return defaultConfig();
  const rawV2 = window.localStorage.getItem(STORAGE_KEY);
  const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
  let parsed: MenuConfig | null = null;
  if (rawV2) parsed = parseStoredMenu(rawV2);
  if (!parsed && rawV1) parsed = parseStoredMenu(rawV1);
  if (!parsed) return defaultConfig();
  /** 本地曾存过「只有分类、没有菜」或空数据时，自动换成示例，避免一直看不到图 */
  if (totalDishCount(parsed) === 0) return defaultConfig();
  return parsed;
}

function saveToStorage(config: MenuConfig) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    /* quota or private mode */
  }
}

type MenuContextValue = {
  config: MenuConfig;
  selectedCategoryId: string | null;
  selectedDishId: string | null;
  setSelectedCategoryId: (id: string | null) => void;
  setSelectedDishId: (id: string | null) => void;
  replaceConfig: (config: MenuConfig) => void;
  addCategory: (name: string) => void;
  renameCategory: (categoryId: string, name: string) => void;
  removeCategory: (categoryId: string) => void;
  addDish: (categoryId: string) => void;
  updateDish: (categoryId: string, dishId: string, patch: Partial<Dish>) => void;
  removeDish: (categoryId: string, dishId: string) => void;
};

const MenuContext = createContext<MenuContextValue | null>(null);

export function MenuProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [config, setConfig] = useState<MenuConfig>(() => defaultConfig());
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);

  useEffect(() => {
    const next = loadFromStorage();
    setConfig(next);
    const first = next.categories[0];
    if (first) {
      setSelectedCategoryId(first.id);
      const firstDish = first.dishes[0];
      setSelectedDishId(firstDish?.id ?? null);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveToStorage(config);
    try {
      if (window.localStorage.getItem(STORAGE_KEY) && window.localStorage.getItem(LEGACY_STORAGE_KEY)) {
        window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    } catch {
      /* ignore */
    }
  }, [config, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (selectedCategoryId && config.categories.some((c) => c.id === selectedCategoryId)) return;
    const first = config.categories[0];
    setSelectedCategoryId(first?.id ?? null);
    setSelectedDishId(first?.dishes[0]?.id ?? null);
  }, [config.categories, selectedCategoryId, hydrated]);

  useEffect(() => {
    if (!hydrated || !selectedCategoryId) return;
    const cat = config.categories.find((c) => c.id === selectedCategoryId);
    if (!cat) return;
    if (selectedDishId && cat.dishes.some((d) => d.id === selectedDishId)) return;
    setSelectedDishId(cat.dishes[0]?.id ?? null);
  }, [config.categories, selectedCategoryId, selectedDishId, hydrated]);

  const replaceConfig = useCallback((next: MenuConfig) => {
    setConfig(next);
    const cat = next.categories[0];
    setSelectedCategoryId(cat?.id ?? null);
    const dish = cat?.dishes[0];
    setSelectedDishId(dish?.id ?? null);
  }, []);

  const addCategory = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setConfig((c) => ({
      ...c,
      categories: [...c.categories, { id: createId(), name: trimmed, dishes: [] }],
    }));
  }, []);

  const renameCategory = useCallback((categoryId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setConfig((c) => ({
      ...c,
      categories: c.categories.map((cat) =>
        cat.id === categoryId ? { ...cat, name: trimmed } : cat,
      ),
    }));
  }, []);

  const removeCategory = useCallback((categoryId: string) => {
    setConfig((c) => {
      const categories = c.categories.filter((cat) => cat.id !== categoryId);
      return { ...c, categories: categories.length ? categories : defaultConfig().categories };
    });
  }, []);

  const addDish = useCallback((categoryId: string) => {
    const dish: Dish = {
      id: createId(),
      name: "新菜品",
      price: "",
      ingredients: "",
      steps: "",
      imageUrl: "",
    };
    setConfig((c) => ({
      ...c,
      categories: c.categories.map((cat) =>
        cat.id === categoryId ? { ...cat, dishes: [...cat.dishes, dish] } : cat,
      ),
    }));
    setSelectedCategoryId(categoryId);
    setSelectedDishId(dish.id);
  }, []);

  const updateDish = useCallback(
    (categoryId: string, dishId: string, patch: Partial<Dish>) => {
      setConfig((c) => ({
        ...c,
        categories: c.categories.map((cat) =>
          cat.id !== categoryId
            ? cat
            : {
                ...cat,
                dishes: cat.dishes.map((d) => (d.id === dishId ? { ...d, ...patch } : d)),
              },
        ),
      }));
    },
    [],
  );

  const removeDish = useCallback((categoryId: string, dishId: string) => {
    setConfig((c) => ({
      ...c,
      categories: c.categories.map((cat) =>
        cat.id !== categoryId
          ? cat
          : { ...cat, dishes: cat.dishes.filter((d) => d.id !== dishId) },
      ),
    }));
    setSelectedDishId((id) => (id === dishId ? null : id));
  }, []);

  const value = useMemo<MenuContextValue>(
    () => ({
      config,
      selectedCategoryId,
      selectedDishId,
      setSelectedCategoryId,
      setSelectedDishId,
      replaceConfig,
      addCategory,
      renameCategory,
      removeCategory,
      addDish,
      updateDish,
      removeDish,
    }),
    [
      config,
      selectedCategoryId,
      selectedDishId,
      replaceConfig,
      addCategory,
      renameCategory,
      removeCategory,
      addDish,
      updateDish,
      removeDish,
    ],
  );

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--shell-bg)] text-[var(--gold-muted)]">
        加载中…
      </div>
    );
  }

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error("useMenu must be used within MenuProvider");
  return ctx;
}

export function exportConfigJson(config: MenuConfig): string {
  return JSON.stringify(config, null, 2);
}

export function parseImportedConfig(text: string): MenuConfig {
  const parsed = JSON.parse(text) as MenuConfig;
  if (parsed?.version !== 1 || !Array.isArray(parsed.categories)) {
    throw new Error("无效的配置文件格式");
  }
  for (const cat of parsed.categories as Category[]) {
    if (!cat.id || !Array.isArray(cat.dishes)) throw new Error("分类数据不完整");
    for (const d of cat.dishes as Dish[]) {
      if (!d.id || typeof d.name !== "string") throw new Error("菜品数据不完整");
      if (typeof d.price !== "string") d.price = "";
      if (typeof d.ingredients !== "string") d.ingredients = "";
      if (typeof d.steps !== "string") d.steps = "";
      if (typeof d.imageUrl !== "string") d.imageUrl = "";
    }
  }
  return parsed;
}
