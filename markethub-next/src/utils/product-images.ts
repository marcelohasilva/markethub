import { API_BASE_URL } from "@/lib/stores";

export type ProductImageSource = {
  imageUrl?: string | null;
  isCover?: boolean;
  order?: number;
  mediaType?: string;
};

export function normalizeProductImageUrl(
  imageUrl: string | null | undefined,
): string | null {
  const value = imageUrl?.trim();

  if (!value) {
    return null;
  }

  try {
    return new URL(value, `${API_BASE_URL.replace(/\/+$/, "")}/`).toString();
  } catch {
    return value;
  }
}

export function selectProductImageUrl(
  images: readonly ProductImageSource[] | null | undefined,
): string | null {
  const image = (images ?? [])
    .map((item, index) => ({ item, index }))
    .filter(
      ({ item }) =>
        Boolean(item.imageUrl?.trim()) &&
        (!item.mediaType || item.mediaType.toUpperCase() === "IMAGE"),
    )
    .sort(
      (left, right) =>
        Number(right.item.isCover === true) -
          Number(left.item.isCover === true) ||
        (left.item.order ?? left.index) - (right.item.order ?? right.index) ||
        left.index - right.index,
    )[0]?.item;

  return normalizeProductImageUrl(image?.imageUrl);
}
