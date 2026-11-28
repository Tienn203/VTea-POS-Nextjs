"use client";

import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Pencil,
  PlusCircle,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { MenuItem } from "@/lib/types";
import { formatVND } from "@/lib/data";

const DEFAULT_CATEGORIES = [
  "Trà Nguyên Chất",
  "Trà Sữa",
  "Macchiato",
  "Trà Trái Cây",
];

interface MenuManagerProps {
  items: MenuItem[];
}

export function MenuManager({ items }: MenuManagerProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isEditing = editingId !== null;
  const categoryOptions = Array.from(
    new Set([
      ...DEFAULT_CATEGORIES,
      ...items.map((item) => item.category.trim()).filter(Boolean),
    ])
  );

  function handleSelectItem(item: MenuItem) {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setPrice(String(item.price));
    setImage(item.image);
    setError(null);
    setSuccessMessage(null);
  }

  function handleCancelEdit() {
    setEditingId(null);
    setName("");
    setCategory("");
    setPrice("");
    setImage("");
    setError(null);
  }

  async function handleDeleteItem(
    e: MouseEvent<HTMLButtonElement>,
    item: MenuItem
  ) {
    e.stopPropagation();
    if (deletingId) return;
    if (!window.confirm(`Bạn có chắc muốn xóa món "${item.name}"?`)) {
      return;
    }

    setDeletingId(item.id);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/menu", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        item?: { name: string };
      };

      if (!response.ok) {
        throw new Error(data.error || "Không thể xóa món.");
      }

      if (editingId === item.id) {
        handleCancelEdit();
      }
      setSuccessMessage(
        `Đã xóa "${data.item?.name ?? item.name}" khỏi thực đơn!`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra.");
    } finally {
      setDeletingId(null);
    }
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP...).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Ảnh tối đa 2MB để đảm bảo tốc độ tải nhanh.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const parsedPrice = Number(price);
    if (!name.trim()) {
      setError("Vui lòng nhập tên món.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Vui lòng nhập giá tiền hợp lệ (VNĐ).");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/menu", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                id: editingId,
                name: name.trim(),
                category: category.trim(),
                price: parsedPrice,
                image,
              }
            : {
                name: name.trim(),
                category: category.trim(),
                price: parsedPrice,
                image,
              }
        ),
      });

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        item?: { name: string };
      };

      if (!response.ok) {
        throw new Error(
          data.error ||
            (isEditing ? "Không thể cập nhật món." : "Không thể thêm món mới.")
        );
      }

      setSuccessMessage(
        isEditing
          ? `Đã cập nhật "${data.item?.name ?? name.trim()}" và làm mới cache trang POS!`
          : `Đã thêm "${data.item?.name ?? name.trim()}" và làm mới cache trang POS!`
      );

      setEditingId(null);
      setName("");
      setCategory("");
      setPrice("");
      setImage("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Đã có lỗi xảy ra.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Cột trái: Form Thêm / Sửa món */}
      <div className="lg:col-span-4">
        <div className="rounded-2xl border border-cream-300 bg-cream-50 p-6 shadow-soft">
          <div className="mb-5 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-tea-900">
                {isEditing ? "Chỉnh sửa món" : "Thêm món mới"}
              </h2>
            </div>
            {isEditing && (
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-cream-300 bg-white px-2.5 py-1 text-xs font-semibold text-tea-900 hover:bg-cream-100"
              >
                <X className="h-3.5 w-3.5" />
                <span>Hủy</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="menu-name"
                className="mb-1.5 block text-sm font-semibold text-tea-900"
              >
                Tên món
              </label>
              <input
                id="menu-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Trà Xoài Macchiato"
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-tea-900 placeholder:text-cream-500 focus:border-tea-600 focus:outline-none focus:ring-2 focus:ring-tea-500/20"
                required
              />
            </div>

            <div>
              <label
                htmlFor="menu-category"
                className="mb-1.5 block text-sm font-semibold text-tea-900"
              >
                Danh mục
              </label>
              <input
                id="menu-category"
                type="text"
                list="menu-category-options"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Chọn hoặc tự nhập danh mục"
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-tea-900 placeholder:text-cream-500 focus:border-tea-600 focus:outline-none focus:ring-2 focus:ring-tea-500/20"
              />
              <datalist id="menu-category-options">
                {categoryOptions.map((option) => (
                  <option key={option} value={option} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="menu-price"
                className="mb-1.5 block text-sm font-semibold text-tea-900"
              >
                Giá tiền (VNĐ)
              </label>
              <input
                id="menu-price"
                type="number"
                min={1000}
                step={1000}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="42000"
                className="w-full rounded-xl border border-cream-300 bg-white px-3.5 py-2.5 text-sm text-tea-900 placeholder:text-cream-500 focus:border-tea-600 focus:outline-none focus:ring-2 focus:ring-tea-500/20"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-tea-900">
                Ảnh món
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-cream-300 bg-white p-2.5">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-cream-200 bg-cream-100">
                  {image ? (
                    <Image
                      src={image}
                      alt={name || "Ảnh xem trước"}
                      fill
                      sizes="56px"
                      unoptimized={image.startsWith("data:")}
                      className="object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-cream-500" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-tea-100 px-3 py-1.5 text-xs font-semibold text-tea-900 transition-colors hover:bg-tea-200">
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>Tải ảnh từ máy</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-danger/10 px-3 py-2 text-xs font-medium text-danger">
                {error}
              </p>
            )}

            {successMessage && (
              <div className="rounded-xl border border-tea-300 bg-tea-50 p-3 text-xs text-tea-900">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tea-600" />
                  <div className="space-y-2">
                    <p className="font-semibold">{successMessage}</p>
                    <Link
                      href="/"
                      className="inline-flex items-center gap-1 font-bold text-tea-700 underline underline-offset-2 hover:text-tea-900"
                    >
                      <span>Về trang POS kiểm tra</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-tea-900 px-4 py-3 text-sm font-bold text-cream-50 shadow-soft transition-all hover:bg-tea-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : isEditing ? (
                <>
                  <Save className="h-4 w-4 text-champagne-400" />
                  <span>Lưu thay đổi</span>
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4 text-champagne-400" />
                  <span>Thêm món</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Cột phải: Bảng danh sách món (bấm vào dòng để chỉnh sửa) */}
      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-2xl border border-cream-300 bg-cream-50 shadow-soft">
          <div className="flex items-center justify-between border-b border-cream-200 px-6 py-4">
            <div>
              <h2 className="text-base font-bold text-tea-900">
                Danh sách món hiện có
              </h2>
              <p className="text-xs text-cream-700">
                Bấm vào bất kỳ món nào để chỉnh sửa tên, giá hoặc ảnh.
              </p>
            </div>
            <span className="rounded-full bg-tea-100 px-3 py-1 text-xs font-bold text-tea-800">
              {items.length} món
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-cream-200 bg-cream-100/80 text-xs font-bold uppercase tracking-wider text-cream-700">
                  <th className="w-14 px-5 py-3.5">STT</th>
                  <th className="w-20 px-4 py-3.5">Ảnh</th>
                  <th className="px-4 py-3.5">Tên món</th>
                  <th className="px-5 py-3.5 text-right">Giá tiền</th>
                  <th className="w-28 px-4 py-3.5 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {items.map((item, index) => {
                  const isSelected = editingId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => handleSelectItem(item)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-tea-50/90"
                          : "hover:bg-cream-100/70"
                      }`}
                    >
                      <td className="px-5 py-3 font-semibold text-cream-700">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-cream-200 bg-cream-100">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="44px"
                              unoptimized={item.image.startsWith("data:")}
                              className="object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-5 w-5 text-cream-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-bold text-tea-900">
                        <div>{item.name}</div>
                        <div className="text-xs font-normal text-cream-700">
                          {item.category}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right font-extrabold text-tea-800">
                        {formatVND(item.price)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <span
                            title="Chỉnh sửa"
                            className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                              isSelected
                                ? "bg-tea-900 text-champagne-300"
                                : "bg-cream-200/70 text-tea-800"
                            }`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </span>
                          <button
                            type="button"
                            title={`Xóa ${item.name}`}
                            aria-label={`Xóa ${item.name}`}
                            disabled={deletingId === item.id}
                            onClick={(e) => handleDeleteItem(e, item)}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-danger/10 text-danger transition-colors hover:bg-danger hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId === item.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
