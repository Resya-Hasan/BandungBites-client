export type Cat = { _id: string; name_id?: string; name_en?: string };

export type Dish = {
    _id: string;
    name_en: string;
    name_id?: string;
    description_en?: string;
    description_id?: string;
    price: number;
    imageUrl?: string | null;
    tags?: string[];
    category?: string | Cat | null;
};

export const catIdOf = (d: Dish) =>
    typeof d.category === "object" ? (d.category?._id ?? "") : (d.category ?? "");

export const catName = (c?: Cat) => c?.name_en ?? c?.name_id ?? "Uncategorized";