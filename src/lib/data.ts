import type { MenuItem, Order, OrderItem } from "./types";

const INITIAL_MENU: MenuItem[] = [
  {
    id: "vtea-1",
    name: "Trà Ô Long",
    price: 35000,
    category: "Trà Nguyên Chất",
    description: "Hương ô long rang nhẹ thanh mát, hậu ngọt dịu tự nhiên.",
    image: "/images/tra-o-long.jpg",
    badge: "Best Seller",
  },
  {
    id: "vtea-2",
    name: "Trà Nhài Sữa",
    price: 38000,
    category: "Trà Sữa",
    description: "Trà xanh ướp hoa nhài thơm ngát hòa quyện sữa béo mịn.",
    image: "/images/tra-nhai-sua.jpg",
    badge: "Yêu thích",
  },
  {
    id: "vtea-3",
    name: "Trà Sữa Trân Châu Đường Đen",
    price: 45000,
    category: "Trà Sữa",
    description: "Hồng trà đậm vị cùng trân châu nấu đường đen dẻo thơm.",
    image: "/images/tra-sua-tran-chau.jpg",
    badge: "Signature",
  },
  {
    id: "vtea-4",
    name: "Matcha Kem Cheese",
    price: 48000,
    category: "Macchiato",
    description: "Matcha Uji Nhật Bản phủ lớp kem phô mai mặn béo ngậy.",
    image: "/images/matcha-kem-cheese.jpg",
  },
  {
    id: "vtea-5",
    name: "Trà Đào Cam Sả",
    price: 40000,
    category: "Trà Trái Cây",
    description: "Đào miếng giòn ngọt kết hợp cam tươi và hương sả dịu nhẹ.",
    image: "/images/tra-dao-cam-sa.jpg",
  },
  {
    id: "vtea-6",
    name: "Hồng Trà Kem Muối",
    price: 39000,
    category: "Macchiato",
    description: "Hồng trà ủ lạnh đậm đà kết hợp lớp kem muối biển sánh mịn.",
    image: "/images/hong-tra-kem-muoi.jpg",
  },
];

const INITIAL_ORDERS: Order[] = [
  {
    id: "842910",
    items: [
      {
        menuItemId: "vtea-1",
        name: "Trà Ô Long",
        price: 35000,
        quantity: 2,
        ice: "50%",
        sugar: "70%",
      },
      {
        menuItemId: "vtea-4",
        name: "Matcha Kem Cheese",
        price: 48000,
        quantity: 1,
        ice: "100%",
        sugar: "70%",
      },
    ],
    totalAmount: 118000,
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
  },
  {
    id: "739415",
    items: [
      {
        menuItemId: "vtea-2",
        name: "Trà Nhài Sữa",
        price: 38000,
        quantity: 2,
        ice: "Ít đá",
        sugar: "50%",
      },
    ],
    totalAmount: 76000,
    createdAt: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
  },
  {
    id: "615824",
    items: [
      {
        menuItemId: "vtea-3",
        name: "Trà Sữa Trân Châu Đường Đen",
        price: 45000,
        quantity: 2,
        ice: "100%",
        sugar: "100%",
      },
      {
        menuItemId: "vtea-5",
        name: "Trà Đào Cam Sả",
        price: 40000,
        quantity: 1,
        ice: "50%",
        sugar: "70%",
      },
    ],
    totalAmount: 130000,
    createdAt: new Date(Date.now() - 52 * 60 * 1000).toISOString(),
  },
  {
    id: "508271",
    items: [
      {
        menuItemId: "vtea-6",
        name: "Hồng Trà Kem Muối",
        price: 39000,
        quantity: 1,
        ice: "50%",
        sugar: "50%",
      },
      {
        menuItemId: "vtea-1",
        name: "Trà Ô Long",
        price: 35000,
        quantity: 1,
        ice: "100%",
        sugar: "70%",
      },
    ],
    totalAmount: 74000,
    createdAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
  },
  {
    id: "491603",
    items: [
      {
        menuItemId: "vtea-4",
        name: "Matcha Kem Cheese",
        price: 48000,
        quantity: 2,
        ice: "Ít đá",
        sugar: "70%",
      },
    ],
    totalAmount: 96000,
    createdAt: new Date(Date.now() - 140 * 60 * 1000).toISOString(),
  },
];

interface VTeaStore {
  menu: MenuItem[];
  orders: Order[];
}

const globalForVTea = globalThis as typeof globalThis & {
  __vteaStore?: VTeaStore;
};

function getStore(): VTeaStore {
  if (!globalForVTea.__vteaStore) {
    globalForVTea.__vteaStore = {
      menu: [...INITIAL_MENU],
      orders: [...INITIAL_ORDERS],
    };
  }
  return globalForVTea.__vteaStore;
}

const MENU_KEY = "vtea:menu";
const ORDERS_KEY = "vtea:orders";

function getRedisConfig(): { url: string; token: string } | null {
  const url =
    process.env.KV_REST_API_URL?.trim() ||
    process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token =
    process.env.KV_REST_API_TOKEN?.trim() ||
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

async function redisCommand<T>(command: string[]): Promise<T | null> {
  const config = getRedisConfig();
  if (!config) return null;

  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Upstash Redis HTTP ${response.status}`);
  }

  const data = (await response.json()) as { result?: T; error?: string };
  if (data.error) {
    throw new Error(data.error);
  }
  return data.result ?? null;
}

async function readCollection<T>(
  key: string,
  seed: T[],
  getMemory: () => T[],
  setMemory: (items: T[]) => void
): Promise<T[]> {
  if (!getRedisConfig()) {
    return getMemory();
  }

  try {
    const raw = await redisCommand<string>(["GET", key]);
    if (typeof raw === "string") {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const items = parsed as T[];
        setMemory(items);
        return items;
      }
    }

    if (raw === null) {
      const initial = [...seed];
      await redisCommand(["SET", key, JSON.stringify(initial)]);
      setMemory(initial);
      return initial;
    }
  } catch (err) {
    console.error(`[vtea] Redis read fallback (${key}):`, err);
  }

  return getMemory();
}

async function writeCollection<T>(
  key: string,
  items: T[],
  setMemory: (items: T[]) => void
): Promise<void> {
  setMemory(items);
  if (!getRedisConfig()) return;

  try {
    await redisCommand(["SET", key, JSON.stringify(items)]);
  } catch (err) {
    console.error(`[vtea] Redis write fallback (${key}):`, err);
  }
}

export async function getMenuItems(): Promise<MenuItem[]> {
  return readCollection(
    MENU_KEY,
    INITIAL_MENU,
    () => getStore().menu,
    (items) => {
      getStore().menu = items;
    }
  );
}

export async function addMenuItem(input: {
  name: string;
  price: number;
  category?: string;
  description?: string;
  image?: string;
}): Promise<MenuItem> {
  const current = [...(await getMenuItems())];
  const newItem: MenuItem = {
    id: `vtea-${Date.now()}`,
    name: input.name.trim(),
    price: Math.round(input.price),
    category: input.category?.trim() || "Món Mới",
    description:
      input.description?.trim() ||
      "Hương vị trà trái cây tươi mới, pha chế chuẩn vị VTea.",
    image: input.image?.trim() || "",
  };
  current.unshift(newItem);
  await writeCollection(MENU_KEY, current, (items) => {
    getStore().menu = items;
  });
  return newItem;
}

export async function updateMenuItem(
  id: string,
  input: {
    name?: string;
    price?: number;
    category?: string;
    image?: string;
  }
): Promise<MenuItem | undefined> {
  const current = (await getMenuItems()).map((entry) => ({ ...entry }));
  const item = current.find((entry) => entry.id === id);
  if (!item) return undefined;

  if (typeof input.name === "string" && input.name.trim()) {
    item.name = input.name.trim();
  }
  if (typeof input.price === "number" && Number.isFinite(input.price) && input.price > 0) {
    item.price = Math.round(input.price);
  }
  if (typeof input.category === "string" && input.category.trim()) {
    item.category = input.category.trim();
  }
  if (typeof input.image === "string" && input.image.trim()) {
    item.image = input.image.trim();
  }

  await writeCollection(MENU_KEY, current, (items) => {
    getStore().menu = items;
  });
  return item;
}

export async function deleteMenuItem(id: string): Promise<MenuItem | undefined> {
  const current = [...(await getMenuItems())];
  const index = current.findIndex((entry) => entry.id === id);
  if (index === -1) return undefined;

  const [removed] = current.splice(index, 1);
  await writeCollection(MENU_KEY, current, (items) => {
    getStore().menu = items;
  });
  return removed;
}

export async function getOrders(): Promise<Order[]> {
  return readCollection(
    ORDERS_KEY,
    INITIAL_ORDERS,
    () => getStore().orders,
    (items) => {
      getStore().orders = items;
    }
  );
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const orders = await getOrders();
  return orders.find((order) => order.id === id);
}

export async function createOrder(input: {
  items: OrderItem[];
  totalAmount: number;
}): Promise<Order> {
  const current = [...(await getOrders())];
  const id = Math.floor(100000 + Math.random() * 900000).toString();
  const order: Order = {
    id,
    items: input.items,
    totalAmount: Math.round(input.totalAmount),
    createdAt: new Date().toISOString(),
  };
  current.unshift(order);
  await writeCollection(ORDERS_KEY, current, (items) => {
    getStore().orders = items;
  });
  return order;
}

export function formatVND(amount: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}
