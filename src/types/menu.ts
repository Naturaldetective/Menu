export type Dish = {
  id: string;
  name: string;
  price: string;
  ingredients: string;
  steps: string;
  /** data URL or remote URL */
  imageUrl: string;
};

export type Category = {
  id: string;
  name: string;
  dishes: Dish[];
};

export type MenuConfig = {
  version: 1;
  categories: Category[];
};

export function createId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function totalDishCount(config: MenuConfig): number {
  return config.categories.reduce((sum, cat) => sum + cat.dishes.length, 0);
}

/**
 * 演示菜「固定」配图（与菜名对应，非随机图）。
 * 使用 Unsplash 稳定 photo id；若网络无法访问，界面中 `DishImage` 会 onError 退回本地占位。
 */
export const DEMO_DISH_IMAGES = {
  lionhead:
    "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=1200&q=80",
  fish: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1200&q=80",
  kungpao: "https://images.unsplash.com/photo-1525755662778-989d0524087e?auto=format&fit=crop&w=1200&q=80",
  steak: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
  lamb: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80",
  risotto: "https://images.unsplash.com/photo-1476124369491-e7add408e749?auto=format&fit=crop&w=1200&q=80",
  bisque: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1200&q=80",
  mango: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1200&q=80",
  tiramisu: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=1200&q=80",
  matcha: "https://images.unsplash.com/photo-1505253758473-96b701777fcd?auto=format&fit=crop&w=1200&q=80",
  souffle: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80",
  cheese: "https://images.unsplash.com/photo-1452195100486-5cccec741816?auto=format&fit=crop&w=1200&q=80",
} as const;

/** 首次加载或「载入示例」时使用 */
export function defaultConfig(): MenuConfig {
  const I = DEMO_DISH_IMAGES;
  return {
    version: 1,
    categories: [
      {
        id: createId(),
        name: "正餐",
        dishes: [
          {
            id: createId(),
            name: "红烧狮子头",
            price: "¥ 68",
            ingredients: "五花肉、荸荠、香菇、青菜、姜葱、料酒、冰糖、酱油",
            steps:
              "1. 五花肉手工剁馅，加盐、蛋清搅拌上劲，摔打出黏性。\n2. 荸荠、香菇切丁拌入，团成拳头大肉丸，油锅定型。\n3. 砂锅铺青菜垫底，肉丸加高汤与酱油冰糖，文火焖 45 分钟收汁。",
            imageUrl: I.lionhead,
          },
          {
            id: createId(),
            name: "清蒸鲈鱼",
            price: "¥ 88",
            ingredients: "鲜活鲈鱼、姜丝、葱丝、蒸鱼豉油、花生油",
            steps:
              "1. 鱼身划刀抹盐腌制 10 分钟，盘底垫姜片。\n2. 水开后大火蒸 8–10 分钟，倒掉汤汁。\n3. 铺葱姜丝淋热油，浇蒸鱼豉油即可。",
            imageUrl: I.fish,
          },
          {
            id: createId(),
            name: "宫保鸡丁",
            price: "¥ 48",
            ingredients: "鸡腿肉、花生米、干辣椒、花椒、葱白、宫保汁",
            steps:
              "1. 鸡肉切丁上浆滑油至断生盛出。\n2. 小火煸香花椒干辣椒，下鸡丁与葱段翻炒。\n3. 倒入宫保汁大火收汁，撒花生米拌匀出锅。",
            imageUrl: I.kungpao,
          },
          {
            id: createId(),
            name: "炭烤澳洲 M9 牛排",
            price: "¥ 268",
            ingredients: "澳洲和牛西冷、玫瑰盐、黑胡椒、蒜香黄油、迷迭香",
            steps:
              "1. 牛排回温后双面撒盐黑胡椒。\n2. 铸铁锅高温上色各面，夹蒜与迷迭香淋黄油。\n3. 静置 5 分钟醒肉后切件装盘。",
            imageUrl: I.steak,
          },
          {
            id: createId(),
            name: "香草慢烤羊排",
            price: "¥ 158",
            ingredients: "法式羊排、迷迭香、百里香、芥末籽、红酒汁",
            steps:
              "1. 羊排抹芥末籽与香草腌制。\n2. 低温慢烤至五分熟，高温上色表面。\n3. 红酒收汁淋面，配烤时蔬。",
            imageUrl: I.lamb,
          },
          {
            id: createId(),
            name: "黑松露菌菇烩饭",
            price: "¥ 128",
            ingredients: "意大利米、牛肝菌、黑松露酱、帕玛森芝士、鸡高汤",
            steps:
              "1. 橄榄油炒香菌菇，下米炒至半透明。\n2. 分次加入热高汤搅拌至米粒 creamy。\n3. 关火拌入芝士与松露酱，装盘刨鲜松露片。",
            imageUrl: I.risotto,
          },
          {
            id: createId(),
            name: "法式龙虾浓汤",
            price: "¥ 98",
            ingredients: "龙虾壳高汤、番茄、白兰地、淡奶油、茴香酒",
            steps:
              "1. 龙虾壳烘烤出香味，熬煮高汤过滤。\n2. 炒香蔬菜泥，加入高汤与白兰地收汁。\n3. 淡奶油调和稠度，点缀龙虾肉与香草油。",
            imageUrl: I.bisque,
          },
        ],
      },
      {
        id: createId(),
        name: "甜点",
        dishes: [
          {
            id: createId(),
            name: "杨枝甘露",
            price: "¥ 32",
            ingredients: "芒果、西柚粒、西米、椰浆、淡奶油",
            steps:
              "1. 西米煮至透明过冰水沥干。\n2. 芒果打泥与椰浆混合成底。\n3. 装杯分层放入西米、果泥，表面撒西柚粒与芒果丁。",
            imageUrl: I.mango,
          },
          {
            id: createId(),
            name: "提拉米苏",
            price: "¥ 36",
            ingredients: "马斯卡彭、手指饼干、浓缩咖啡、可可粉、蛋黄、细砂糖",
            steps:
              "1. 蛋黄加糖隔水打发，与马斯卡彭拌匀成芝士糊。\n2. 手指饼干蘸咖啡液铺底，抹一层芝士糊重复叠加。\n3. 冷藏 4 小时以上，食用前筛可可粉。",
            imageUrl: I.tiramisu,
          },
          {
            id: createId(),
            name: "抹茶千层",
            price: "¥ 42",
            ingredients: "日式抹茶粉、可丽饼皮、动物奶油、白巧甘纳许",
            steps:
              "1. 煎制极薄可丽饼晾凉。\n2. 抹茶奶油打发，层层叠加饼皮。\n3. 冷藏定型后表面抹甘纳许与抹茶粉。",
            imageUrl: I.matcha,
          },
          {
            id: createId(),
            name: "香草冰淇淋舒芙蕾",
            price: "¥ 38",
            ingredients: "鸡蛋、低筋粉、牛奶、香草荚、冰淇淋球、糖粉",
            steps:
              "1. 蛋黄面糊与打发蛋白分次拌匀。\n2. 入瓷碗烘烤至隆起上色。\n3. 出炉趁热置顶冰淇淋，筛糖粉上桌。",
            imageUrl: I.souffle,
          },
          {
            id: createId(),
            name: "芝士拼盘",
            price: "¥ 88",
            ingredients: "布里、蓝纹、陈年切达、无花果酱、坚果、苏打饼干",
            steps:
              "1. 芝士提前回温至室温。\n2. 按风味由淡到浓摆放。\n3. 配果酱与坚果，佐葡萄酒推荐写在卡片上。",
            imageUrl: I.cheese,
          },
        ],
      },
    ],
  };
}
