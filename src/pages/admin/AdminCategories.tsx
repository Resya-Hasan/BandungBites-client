import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { MdAdd, MdCategory, MdCheck, MdClose, MdDeleteOutline, MdEdit } from "react-icons/md";
import { createCategory, deleteCategory, getCategories, updateCategory } from "../../api/categoryApi";
import { getAllMenuItems } from "../../api/menuItemApi";
import type { CategoryData } from "../../types/category";
import Reveal from "../../components/ui/Reveal";
import LoadingButton from "../../components/ui/LoadingButton";
import ErrorState from "../../components/ui/ErrorState";
import EmptyState from "../../components/ui/EmptyState";
import { Skeleton } from "../../components/ui/Skeleton";
import { ConfirmDialog, PageHeader, inputClass } from "../../components/admin/ui";
import { catIdOf, catName, type Cat, type Dish } from "./adminTypes";

// Sesuaikan dengan field yang diminta backend
const toPayload = (name: string) => ({ name_id: name, name_en: name }) as CategoryData;

const AdminCategories = () => {
    const [cats, setCats] = useState<Cat[]>([]);
    const [dishes, setDishes] = useState<Dish[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [newName, setNewName] = useState("");
    const [newError, setNewError] = useState("");
    const [adding, setAdding] = useState(false);

    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    const [toDelete, setToDelete] = useState<Cat | null>(null);
    const [deleting, setDeleting] = useState(false);

    const load = async () => {
        try {
            setLoading(true);
            setError(null);
            const [c, m] = await Promise.all([getCategories(), getAllMenuItems("")]);
            setCats((c.data ?? []) as unknown as Cat[]);
            setDishes((m.data ?? []) as unknown as Dish[]);
        } catch (err) {
            console.error("Error loading categories:", err);
            setError("Couldn't load the categories. Please check your connection and try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load();
    }, []);

    const countOf = (id: string) => dishes.filter((d) => catIdOf(d) === id).length;
    const exists = (name: string, exceptId?: string) =>
        cats.some((c) => c._id !== exceptId && catName(c).toLowerCase() === name.toLowerCase());

    const add = async (e: React.FormEvent) => {
        e.preventDefault();
        const name = newName.trim();
        if (!name) return setNewError("Type a category name first.");
        if (exists(name)) return setNewError("That category already exists.");
        try {
            setAdding(true);
            await createCategory(toPayload(name));
            toast.success(`Category “${name}” added`);
            setNewName("");
            setNewError("");
            await load();
        } catch (err) {
            console.error(err);
            toast.error("Couldn't add the category. Please try again.");
        } finally {
            setAdding(false);
        }
    };

    const saveEdit = async (id: string) => {
        const name = editName.trim();
        if (!name) return toast.error("The name can't be empty.");
        if (exists(name, id)) return toast.error("That category already exists.");
        try {
            setSavingEdit(true);
            await updateCategory(id, toPayload(name));
            toast.success("Category renamed");
            setEditingId(null);
            await load();
        } catch (err) {
            console.error(err);
            toast.error("Couldn't rename the category. Please try again.");
        } finally {
            setSavingEdit(false);
        }
    };

    const confirmDelete = async () => {
        if (!toDelete) return;
        try {
            setDeleting(true);
            await deleteCategory(toDelete._id);
            setCats((cur) => cur.filter((c) => c._id !== toDelete._id));
            toast.success("Category deleted");
            setToDelete(null);
        } catch (err) {
            console.error(err);
            toast.error("Couldn't delete the category. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    const deleteCount = toDelete ? countOf(toDelete._id) : 0;

    return (
        <div>
            <PageHeader
                title="Categories"
                description="Categories group your dishes, like “Main course” or “Drinks”."
            />

            {loading ? (
                <div role="status" aria-busy="true" aria-label="Loading" className="space-y-3">
                    <Skeleton className="h-24 rounded-3xl" />
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-20 rounded-2xl" />
                    ))}
                </div>
            ) : error ? (
                <ErrorState message={error} onRetry={load} />
            ) : (
                <div className="space-y-6">
                    <Reveal>
                        <form
                            onSubmit={add}
                            noValidate
                            className="space-y-2 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sand-dark/60"
                        >
                            <label htmlFor="new-cat" className="font-semibold text-espresso">
                                Add a new category
                            </label>
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <input
                                    id="new-cat"
                                    value={newName}
                                    onChange={(e) => {
                                        setNewName(e.target.value);
                                        setNewError("");
                                    }}
                                    placeholder="e.g. Main course"
                                    aria-invalid={!!newError}
                                    className={inputClass(newError)}
                                />
                                <LoadingButton type="submit" loading={adding} loadingText="Adding…" className="shrink-0">
                                    <MdAdd className="text-xl" /> Add
                                </LoadingButton>
                            </div>
                            {newError && (
                                <p role="alert" className="text-sm text-red-500 motion-safe:animate-fade-up">
                                    {newError}
                                </p>
                            )}
                        </form>
                    </Reveal>

                    {cats.length === 0 ? (
                        <EmptyState
                            icon={<MdCategory />}
                            title="No categories yet"
                            description="Add your first category above, then assign dishes to it."
                        />
                    ) : (
                        <ul className="space-y-3">
                            {cats.map((c, i) => {
                                const editingThis = editingId === c._id;
                                const n = countOf(c._id);
                                return (
                                    <li key={c._id}>
                                        <Reveal delay={(i % 6) * 60}>
                                            <div className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sand-dark/60 transition duration-300 hover:shadow-md sm:flex-row sm:items-center">
                                                <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-2xl text-toska sm:flex">
                                                    <MdCategory />
                                                </span>

                                                {editingThis ? (
                                                    <input
                                                        autoFocus
                                                        value={editName}
                                                        onChange={(e) => setEditName(e.target.value)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") saveEdit(c._id);
                                                            if (e.key === "Escape") setEditingId(null);
                                                        }}
                                                        aria-label="Category name"
                                                        className={inputClass()}
                                                    />
                                                ) : (
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate font-semibold text-espresso">{catName(c)}</p>
                                                        <p className="text-sm text-muted">
                                                            {n} {n === 1 ? "dish" : "dishes"}
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="flex gap-2">
                                                    {editingThis ? (
                                                        <>
                                                            <LoadingButton
                                                                onClick={() => saveEdit(c._id)}
                                                                loading={savingEdit}
                                                                loadingText="Saving…"
                                                                className="px-4 py-2.5"
                                                            >
                                                                <MdCheck className="text-xl" /> Save
                                                            </LoadingButton>
                                                            <LoadingButton
                                                                variant="soft"
                                                                onClick={() => setEditingId(null)}
                                                                disabled={savingEdit}
                                                                className="px-4 py-2.5"
                                                            >
                                                                <MdClose className="text-xl" /> Cancel
                                                            </LoadingButton>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => {
                                                                    setEditingId(c._id);
                                                                    setEditName(catName(c));
                                                                }}
                                                                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-roast px-4 py-2.5 text-sm font-semibold text-roast transition hover:bg-roast/10 active:scale-95 sm:flex-none"
                                                            >
                                                                <MdEdit className="text-lg" /> Rename
                                                            </button>
                                                            <button
                                                                onClick={() => setToDelete(c)}
                                                                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 active:scale-95 sm:flex-none"
                                                            >
                                                                <MdDeleteOutline className="text-lg" /> Delete
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </Reveal>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            )}

            <ConfirmDialog
                open={!!toDelete}
                danger
                loading={deleting}
                title={`Delete “${toDelete ? catName(toDelete) : ""}”?`}
                message={
                    deleteCount > 0
                        ? `${deleteCount} ${deleteCount === 1 ? "dish uses" : "dishes use"} this category. Move them to another category first, otherwise they may lose their category.`
                        : "This category isn't used by any dish. You can't undo this."
                }
                confirmLabel="Yes, delete it"
                onConfirm={confirmDelete}
                onClose={() => setToDelete(null)}
            />
        </div>
    );
};

export default AdminCategories;