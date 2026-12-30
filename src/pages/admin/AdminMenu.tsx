import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import toast from "react-hot-toast";
import {
    MdAdd,
    MdAddPhotoAlternate,
    MdDeleteOutline,
    MdEdit,
    MdRestaurantMenu,
    MdSearch,
    MdSearchOff,
} from "react-icons/md";
import {
    createMenuItem,
    deleteMenuItem,
    getAllMenuItems,
    updateMenuItem,
} from "../../api/menuItemApi";
import { getCategories } from "../../api/categoryApi";
import { formatIDRtoUSD } from "../../utils/currency";
import Reveal from "../../components/ui/Reveal";
import LoadingButton from "../../components/ui/LoadingButton";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { CardGridSkeleton } from "../../components/ui/Skeleton";
import { ConfirmDialog, Modal, PageHeader, inputClass } from "../../components/admin/ui";
import { handleAuthError, type FieldErrors } from "../auth/authErrors";
import { catIdOf, catName, type Cat, type Dish } from "./adminTypes";

const MAX_IMAGE_MB = 5;

const Field = ({
    label,
    hint,
    error,
    children,
}: {
    label: string;
    hint?: string;
    error?: string;
    children: React.ReactNode;
}) => (
    <div className="space-y-1.5">
        <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-espresso">{label}</span>
            {children}
        </label>
        {error ? (
            <p role="alert" className="text-sm text-red-500 motion-safe:animate-fade-up">
                {error}
            </p>
        ) : (
            hint && <p className="text-xs text-muted">{hint}</p>
        )}
    </div>
);

/* ---------------- Form tambah / ubah ---------------- */
const DishForm = ({
    dish,
    cats,
    onSaved,
    onClose,
}: {
    dish: Dish | null;
    cats: Cat[];
    onSaved: () => void;
    onClose: () => void;
}) => {
    const [form, setForm] = useState({
        name_en: dish?.name_en ?? "",
        name_id: dish?.name_id ?? "",
        description_en: dish?.description_en ?? "",
        description_id: dish?.description_id ?? "",
        price: dish ? String(dish.price) : "",
        category: dish ? catIdOf(dish) : "",
        tags: dish?.tags?.join(", ") ?? "",
    });
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(dish?.imageUrl ?? null);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [saving, setSaving] = useState(false);

    useEffect(
        () => () => {
            if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
        },
        [preview]
    );

    const set =
        (key: keyof typeof form) =>
            (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
                setForm((p) => ({ ...p, [key]: e.target.value }));
                if (errors[key]) setErrors((p) => ({ ...p, [key]: "" }));
            };

    const pickImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setErrors((p) => ({ ...p, image: "Please choose a photo (JPG or PNG)." }));
            return;
        }
        if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
            setErrors((p) => ({ ...p, image: `That photo is too big. Max ${MAX_IMAGE_MB} MB.` }));
            return;
        }
        setImage(file);
        setPreview(URL.createObjectURL(file));
        setErrors((p) => ({ ...p, image: "" }));
    };

    const validate = () => {
        const e: FieldErrors = {};
        if (!form.name_en.trim()) e.name_en = "Please enter the dish name.";
        if (!form.name_id.trim()) e.name_id = "Please enter the Indonesian name too.";
        if (!form.description_en.trim()) e.description_en = "Please describe the dish in a sentence.";
        if (!form.description_id.trim()) e.description_id = "Please add the Indonesian description.";
        if (!(Number(form.price) > 0)) e.price = "Enter a price greater than 0.";
        if (!form.category) e.category = "Choose a category.";
        if (!dish && !image) e.image = "Please add a photo of the dish.";
        return e;
    };

    const submit = async (ev: React.FormEvent) => {
        ev.preventDefault();
        if (saving) return;
        const e = validate();
        setErrors(e);
        if (Object.keys(e).length) return;

        // Sesuaikan nama field ini dengan yang diterima backend
        const fd = new FormData();
        fd.append("name_en", form.name_en.trim());
        fd.append("name_id", form.name_id.trim());
        fd.append("description_en", form.description_en.trim());
        fd.append("description_id", form.description_id.trim());
        fd.append("price", String(Number(form.price)));
        fd.append("category", form.category);
        form.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
            .forEach((t) => fd.append("tags", t));
        if (image) fd.append("image", image);

        try {
            setSaving(true);
            if (dish) await updateMenuItem(dish._id, fd);
            else await createMenuItem(fd);
            toast.success(dish ? "Dish updated" : "Dish added to the menu");
            onSaved();
        } catch (err) {
            setErrors(handleAuthError(err));
            setSaving(false);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-5">
            <Field label="Photo" error={errors.image} hint="Tap the box to choose a photo.">
                <span className="flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-sand-dark bg-cream/50 text-center transition hover:border-toska hover:bg-toska-50/40">
                    {preview ? (
                        <img src={preview} alt="Preview" className="h-48 w-full object-cover" />
                    ) : (
                        <span className="py-10">
                            <MdAddPhotoAlternate className="mx-auto text-4xl text-toska" />
                            <span className="mt-1 block font-semibold text-espresso">Tap to add a photo</span>
                            <span className="block text-xs text-muted">JPG or PNG, up to {MAX_IMAGE_MB} MB</span>
                        </span>
                    )}
                    <input type="file" accept="image/*" hidden onChange={pickImage} />
                </span>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Dish name (English)" error={errors.name_en}>
                    <input value={form.name_en} onChange={set("name_en")} placeholder="e.g. Special Fried Rice" className={inputClass(errors.name_en)} />
                </Field>
                <Field label="Dish name (Indonesian)" error={errors.name_id}>
                    <input value={form.name_id} onChange={set("name_id")} placeholder="e.g. Nasi Goreng Spesial" className={inputClass(errors.name_id)} />
                </Field>
            </div>

            <Field label="Description (English)" error={errors.description_en}>
                <textarea rows={2} value={form.description_en} onChange={set("description_en")} placeholder="What makes this dish special?" className={`${inputClass(errors.description_en)} resize-none`} />
            </Field>
            <Field label="Description (Indonesian)" error={errors.description_id}>
                <textarea rows={2} value={form.description_id} onChange={set("description_id")} className={`${inputClass(errors.description_id)} resize-none`} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    label="Price (Rp)"
                    error={errors.price}
                    hint={
                        Number(form.price) > 0
                            ? `Customers will see ${formatIDRtoUSD(Number(Number(form.price).toFixed(2)))}`
                            : "Type the price in Rupiah, e.g. 27000"
                    }
                >
                    <input type="number" inputMode="numeric" min={0} value={form.price} onChange={set("price")} placeholder="27000" className={inputClass(errors.price)} />
                </Field>
                <Field label="Category" error={errors.category}>
                    <select value={form.category} onChange={set("category")} className={inputClass(errors.category)}>
                        <option value="">Choose a category…</option>
                        {cats.map((c) => (
                            <option key={c._id} value={c._id}>
                                {catName(c)}
                            </option>
                        ))}
                    </select>
                </Field>
            </div>

            <Field label="Tags (optional)" hint="Separate with commas, e.g. Spicy, Best Seller. Tags help customers filter the menu.">
                <input value={form.tags} onChange={set("tags")} placeholder="Spicy, Popular" className={inputClass()} />
            </Field>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <LoadingButton type="button" variant="soft" onClick={onClose} disabled={saving}>
                    Cancel
                </LoadingButton>
                <LoadingButton type="submit" loading={saving} loadingText="Saving…">
                    {dish ? "Save changes" : "Add to menu"}
                </LoadingButton>
            </div>
        </form>
    );
};

/* ---------------- Halaman ---------------- */
const AdminMenu = () => {
    const [dishes, setDishes] = useState<Dish[]>([]);
    const [cats, setCats] = useState<Cat[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    const [catFilter, setCatFilter] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Dish | null>(null);
    const [toDelete, setToDelete] = useState<Dish | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [params, setParams] = useSearchParams();

    const load = async () => {
        try {
            setLoading(true);
            setError(null);
            const [menu, categories] = await Promise.all([getAllMenuItems(""), getCategories()]);
            setDishes((menu.data ?? []) as unknown as Dish[]);
            setCats((categories.data ?? []) as unknown as Cat[]);
        } catch (err) {
            console.error("Error loading menu:", err);
            setError("Couldn't load the menu. Please check your connection and try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    // dari dashboard: /admin/menu?new=1
    useEffect(() => {
        if (params.get("new")) {
            setEditing(null);
            setFormOpen(true);
            setParams({}, { replace: true });
        }
    }, [params, setParams]);

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return dishes.filter(
            (d) =>
                (!q || d.name_en.toLowerCase().includes(q)) &&
                (!catFilter || catIdOf(d) === catFilter)
        );
    }, [dishes, query, catFilter]);

    const catById = (id: string) => cats.find((c) => c._id === id);

    const openForm = (dish: Dish | null) => {
        setEditing(dish);
        setFormOpen(true);
    };

    const confirmDelete = async () => {
        if (!toDelete) return;
        try {
            setDeleting(true);
            await deleteMenuItem(toDelete._id);
            setDishes((cur) => cur.filter((d) => d._id !== toDelete._id));
            toast.success(`“${toDelete.name_en}” was removed`);
            setToDelete(null);
        } catch (err) {
            console.error("Error deleting dish:", err);
            toast.error("Couldn't delete the dish. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            <PageHeader
                title="Menu"
                description="Everything your customers can order. Add, change or remove dishes here."
                action={
                    <LoadingButton onClick={() => openForm(null)} className="py-3.5 text-base">
                        <MdAdd className="text-xl" /> Add a dish
                    </LoadingButton>
                }
            />

            {loading ? (
                <CardGridSkeleton count={6} />
            ) : error ? (
                <ErrorState message={error} onRetry={load} />
            ) : (
                <div className="space-y-6">
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative flex-1">
                            <MdSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted" />
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search dishes…"
                                aria-label="Search dishes"
                                className={`${inputClass()} rounded-full bg-white py-2.5 pl-11`}
                            />
                        </div>
                        <select
                            value={catFilter}
                            onChange={(e) => setCatFilter(e.target.value)}
                            aria-label="Filter by category"
                            className={`${inputClass()} rounded-full bg-white py-2.5 sm:w-56`}
                        >
                            <option value="">All categories</option>
                            {cats.map((c) => (
                                <option key={c._id} value={c._id}>
                                    {catName(c)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <p className="text-sm text-muted">
                        Showing {visible.length} of {dishes.length} dishes
                    </p>

                    {dishes.length === 0 ? (
                        <EmptyState
                            icon={<MdRestaurantMenu />}
                            title="Your menu is empty"
                            description="Add your first dish so customers can start ordering."
                            action={
                                <LoadingButton onClick={() => openForm(null)}>
                                    <MdAdd className="text-xl" /> Add your first dish
                                </LoadingButton>
                            }
                        />
                    ) : visible.length === 0 ? (
                        <EmptyState icon={<MdSearchOff />} title="No dishes match your search" />
                    ) : (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {visible.map((d, i) => (
                                <Reveal key={d._id} delay={(i % 3) * 70} className="h-full">
                                    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-sand-dark/60 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-roast/10">
                                        <div className="overflow-hidden bg-sand">
                                            <img
                                                src={d.imageUrl ?? "/placeholder-food.png"}
                                                alt={d.name_en}
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = "/placeholder-food.png";
                                                }}
                                                className="h-40 w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                            />
                                        </div>
                                        <div className="flex flex-1 flex-col gap-3 p-4">
                                            <div>
                                                <h3 className="font-serif text-lg font-semibold text-espresso">{d.name_en}</h3>
                                                <p className="text-sm text-muted">
                                                    {catName(catById(catIdOf(d)) ?? (typeof d.category === "object" ? d.category ?? undefined : undefined))}
                                                </p>
                                            </div>
                                            <p className="text-xl font-bold text-toska">
                                                {formatIDRtoUSD(Number(d.price.toFixed(2)))}
                                            </p>
                                            <div className="mt-auto grid grid-cols-2 gap-2">
                                                <button
                                                    onClick={() => openForm(d)}
                                                    className="flex items-center justify-center gap-1.5 rounded-xl border-2 border-roast py-2.5 text-sm font-semibold text-roast transition hover:bg-roast/10 active:scale-95"
                                                >
                                                    <MdEdit className="text-lg" /> Edit
                                                </button>
                                                <button
                                                    onClick={() => setToDelete(d)}
                                                    className="flex items-center justify-center gap-1.5 rounded-xl bg-red-50 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 active:scale-95"
                                                >
                                                    <MdDeleteOutline className="text-lg" /> Delete
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <Modal
                open={formOpen}
                onClose={() => setFormOpen(false)}
                title={editing ? "Edit dish" : "Add a new dish"}
                wide
            >
                <DishForm
                    key={editing?._id ?? "new"}
                    dish={editing}
                    cats={cats}
                    onClose={() => setFormOpen(false)}
                    onSaved={() => {
                        setFormOpen(false);
                        load();
                    }}
                />
            </Modal>

            <ConfirmDialog
                open={!!toDelete}
                danger
                loading={deleting}
                title={`Delete “${toDelete?.name_en}”?`}
                message="This dish will disappear from the menu for all customers. You can't undo this."
                confirmLabel="Yes, delete it"
                onConfirm={confirmDelete}
                onClose={() => setToDelete(null)}
            />
        </div>
    );
};

export default AdminMenu;