import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { router } from '@inertiajs/react';
import { AlertTriangle, ArrowRightLeft, Check, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export interface RentCarCategoryItem {
    id: number;
    name: string;
    slug: string;
    sortOrder: number;
    carsCount: number;
    carModels: string[];
}

interface RentCarCategoryManagerProps {
    categories: RentCarCategoryItem[];
    selectedCategory?: string;
    onSelectCategory?: (categoryName: string) => void;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function RentCarCategoryManager({
    categories,
    selectedCategory,
    onSelectCategory,
    open,
    onOpenChange,
}: RentCarCategoryManagerProps) {
    const [newName, setNewName] = useState('');
    const [creating, setCreating] = useState(false);

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editingName, setEditingName] = useState('');
    const [renaming, setRenaming] = useState(false);

    const [deleteExpandedId, setDeleteExpandedId] = useState<number | null>(null);
    const [reassignTargetId, setReassignTargetId] = useState<string>('');
    const [deleting, setDeleting] = useState(false);

    const normalizeName = (raw: string) => raw.trim().replace(/\s+/g, ' ');

    const handleCreate = () => {
        const cleaned = normalizeName(newName);
        if (cleaned.length < 2) {
            toast.error('Category name must be at least 2 characters.');
            return;
        }

        setCreating(true);
        router.post(
            '/admin/rent-car-categories',
            { name: cleaned },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    setNewName('');
                    onSelectCategory?.(cleaned);
                    toast.success(`Category "${cleaned}" added and selected.`);
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    toast.error(first ? String(first) : 'Could not create category.');
                },
                onFinish: () => setCreating(false),
            },
        );
    };

    const startEdit = (cat: RentCarCategoryItem) => {
        setDeleteExpandedId(null);
        setEditingId(cat.id);
        setEditingName(cat.name);
    };

    const handleRename = (cat: RentCarCategoryItem) => {
        const cleaned = normalizeName(editingName);
        if (cleaned.length < 2) {
            toast.error('Category name must be at least 2 characters.');
            return;
        }
        if (cleaned === cat.name) {
            setEditingId(null);
            return;
        }

        setRenaming(true);
        router.put(
            `/admin/rent-car-categories/${cat.id}`,
            { name: cleaned },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    if (selectedCategory === cat.name) {
                        onSelectCategory?.(cleaned);
                    }
                    setEditingId(null);
                    toast.success(`Category renamed to "${cleaned}".`);
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    toast.error(first ? String(first) : 'Could not rename category.');
                },
                onFinish: () => setRenaming(false),
            },
        );
    };

    const openDeletePanel = (cat: RentCarCategoryItem) => {
        setEditingId(null);
        if (deleteExpandedId === cat.id) {
            setDeleteExpandedId(null);
            return;
        }
        const firstAlternative = categories.find((item) => item.id !== cat.id);
        setReassignTargetId(firstAlternative ? String(firstAlternative.id) : '');
        setDeleteExpandedId(cat.id);
    };

    const handleDelete = (cat: RentCarCategoryItem) => {
        const otherCategories = categories.filter((item) => item.id !== cat.id);
        if (otherCategories.length === 0) {
            toast.error('At least one category must remain in the system.');
            return;
        }

        const needsReassign = cat.carsCount > 0;
        const targetCategory = needsReassign
            ? otherCategories.find((item) => String(item.id) === reassignTargetId)
            : otherCategories[0];

        if (needsReassign && !targetCategory) {
            toast.error('Please select a target category to move existing vehicles into.');
            return;
        }

        setDeleting(true);
        router.delete(`/admin/rent-car-categories/${cat.id}`, {
            data: needsReassign && targetCategory ? { reassign_to_id: targetCategory.id } : {},
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                setDeleteExpandedId(null);
                if (selectedCategory === cat.name && targetCategory) {
                    onSelectCategory?.(targetCategory.name);
                }
                toast.success(
                    needsReassign && targetCategory
                        ? `"${cat.name}" deleted and ${cat.carsCount} vehicle(s) moved to "${targetCategory.name}".`
                        : `Category "${cat.name}" deleted.`,
                );
            },
            onError: (errors) => {
                const first = Object.values(errors)[0];
                toast.error(first ? String(first) : 'Could not delete category.');
            },
            onFinish: () => setDeleting(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent variant="panel" className="sm:max-w-xl">
                <DialogHeader className="gap-1.5 space-y-0 pr-8 text-left">
                    <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">Manage Vehicle Categories</DialogTitle>
                    <DialogDescription className="text-sm leading-6">
                        Create new rental categories, rename existing ones, or safely delete categories with automatic vehicle reassignment.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 pt-1">
                    {/* Quick Create Bar */}
                    <div className="border-border bg-muted/35 space-y-2 rounded-2xl border p-3.5">
                        <label htmlFor="new-rent-category-input" className="text-foreground block text-xs font-bold tracking-wide uppercase">
                            Create New Category
                        </label>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Input
                                id="new-rent-category-input"
                                density="comfortable"
                                value={newName}
                                disabled={creating}
                                onChange={(e) => setNewName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleCreate();
                                    }
                                }}
                                placeholder="e.g. Coaster Bus, Luxury Sedan, Wedding Car..."
                                className="flex-1"
                            />
                            <Button
                                type="button"
                                size="comfortable"
                                disabled={creating || normalizeName(newName).length < 2}
                                onClick={handleCreate}
                                className="h-12 shrink-0 gap-1.5 px-5"
                            >
                                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                <span>{creating ? 'Adding...' : 'Add Category'}</span>
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    {/* Existing Categories List */}
                    <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground text-xs font-bold tracking-wide uppercase">
                                Existing Categories ({categories.length})
                            </span>
                            {categories.length <= 1 && (
                                <span className="text-muted-foreground text-xs">At least 1 category is required</span>
                            )}
                        </div>

                        <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                            {categories.map((cat) => {
                                const isSelected = selectedCategory === cat.name;
                                const isEditing = editingId === cat.id;
                                const isDeleting = deleteExpandedId === cat.id;
                                const otherCategories = categories.filter((item) => item.id !== cat.id);

                                return (
                                    <div key={cat.id} className="border-border bg-background rounded-2xl border p-3 transition-colors">
                                        {isEditing ? (
                                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                <Input
                                                    value={editingName}
                                                    disabled={renaming}
                                                    onChange={(e) => setEditingName(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            handleRename(cat);
                                                        } else if (e.key === 'Escape') {
                                                            e.stopPropagation();
                                                            setEditingId(null);
                                                        }
                                                    }}
                                                    className="h-10 flex-1 rounded-xl"
                                                    autoFocus
                                                />
                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        disabled={renaming || normalizeName(editingName).length < 2}
                                                        onClick={() => handleRename(cat)}
                                                        className="h-10 gap-1 rounded-xl px-3.5"
                                                    >
                                                        {renaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                                                        <span>Save</span>
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="ghost"
                                                        disabled={renaming}
                                                        onClick={() => setEditingId(null)}
                                                        className="h-10 rounded-xl px-2.5"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                                    <span className="text-foreground text-sm font-bold">{cat.name}</span>
                                                    <Badge
                                                        variant={cat.carsCount > 0 ? 'secondary' : 'outline'}
                                                        className="rounded-md px-2 py-0.5 text-xs font-semibold"
                                                    >
                                                        {cat.carsCount > 0
                                                            ? `${cat.carsCount} ${cat.carsCount === 1 ? 'vehicle' : 'vehicles'}`
                                                            : 'Unused'}
                                                    </Badge>
                                                    {isSelected && (
                                                        <Badge variant="soft" className="rounded-md px-2 py-0.5 text-xs font-semibold">
                                                            Selected
                                                        </Badge>
                                                    )}
                                                </div>

                                                <div className="flex shrink-0 items-center gap-1.5">
                                                    {onSelectCategory && !isSelected && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => {
                                                                onSelectCategory(cat.name);
                                                                onOpenChange(false);
                                                            }}
                                                            className="h-9 rounded-xl px-3 text-xs font-semibold"
                                                        >
                                                            Use
                                                        </Button>
                                                    )}
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={`Rename ${cat.name}`}
                                                        title="Rename category"
                                                        onClick={() => startEdit(cat)}
                                                        className="h-9 w-9 rounded-xl"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant={isDeleting ? 'destructive' : 'ghost'}
                                                        size="icon"
                                                        disabled={categories.length <= 1}
                                                        aria-label={`Delete ${cat.name}`}
                                                        title={
                                                            categories.length <= 1
                                                                ? 'At least one category must remain'
                                                                : `Delete ${cat.name}`
                                                        }
                                                        onClick={() => openDeletePanel(cat)}
                                                        className={
                                                            isDeleting
                                                                ? 'h-9 w-9 rounded-xl'
                                                                : 'text-destructive hover:bg-destructive/10 hover:text-destructive h-9 w-9 rounded-xl'
                                                        }
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Delete / Smart Reassignment Drawer */}
                                        {isDeleting && (
                                            <div className="border-destructive/25 bg-destructive/[0.04] mt-3 space-y-3 rounded-xl border p-3.5">
                                                {cat.carsCount === 0 ? (
                                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                        <p className="text-foreground text-xs leading-5 font-medium">
                                                            Delete <strong>{cat.name}</strong>? No vehicles are assigned to this category.
                                                        </p>
                                                        <div className="flex shrink-0 items-center gap-2">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                disabled={deleting}
                                                                onClick={() => setDeleteExpandedId(null)}
                                                                className="h-9 rounded-xl text-xs"
                                                            >
                                                                Cancel
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="destructive"
                                                                size="sm"
                                                                disabled={deleting}
                                                                onClick={() => handleDelete(cat)}
                                                                className="h-9 gap-1.5 rounded-xl text-xs font-bold"
                                                            >
                                                                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                                                <span>Delete Category</span>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-3">
                                                        <div className="flex items-start gap-2.5">
                                                            <AlertTriangle className="text-destructive mt-0.5 h-4 w-4 shrink-0" />
                                                            <div className="space-y-1">
                                                                <p className="text-foreground text-xs leading-5 font-bold">
                                                                    {cat.carsCount} {cat.carsCount === 1 ? 'vehicle is' : 'vehicles are'} currently using{' '}
                                                                    &ldquo;{cat.name}&rdquo;
                                                                </p>
                                                                <p className="text-muted-foreground text-xs leading-5">
                                                                    Select which category these vehicles should automatically move to before deleting:
                                                                </p>
                                                                {cat.carModels.length > 0 && (
                                                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                                                        {cat.carModels.map((modelName) => (
                                                                            <span
                                                                                key={modelName}
                                                                                className="border-border bg-card text-foreground rounded-md border px-2 py-0.5 text-[11px] font-medium"
                                                                            >
                                                                                {modelName}
                                                                            </span>
                                                                        ))}
                                                                        {cat.carsCount > cat.carModels.length && (
                                                                            <span className="text-muted-foreground px-1 py-0.5 text-[11px] font-medium">
                                                                                +{cat.carsCount - cat.carModels.length} more
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                            <Select value={reassignTargetId} onValueChange={setReassignTargetId}>
                                                                <SelectTrigger
                                                                    aria-label="Move existing vehicles to category"
                                                                    className="bg-card h-10 flex-1 rounded-xl text-xs font-semibold"
                                                                >
                                                                    <SelectValue placeholder="Choose target category..." />
                                                                </SelectTrigger>
                                                                <SelectContent className="border-border z-[60] rounded-xl shadow-lg">
                                                                    {otherCategories.map((option) => (
                                                                        <SelectItem key={option.id} value={String(option.id)}>
                                                                            Move to: {option.name}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>

                                                            <div className="flex shrink-0 items-center gap-2">
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    disabled={deleting}
                                                                    onClick={() => setDeleteExpandedId(null)}
                                                                    className="h-10 rounded-xl text-xs"
                                                                >
                                                                    Cancel
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="destructive"
                                                                    size="sm"
                                                                    disabled={deleting || !reassignTargetId}
                                                                    onClick={() => handleDelete(cat)}
                                                                    className="h-10 gap-1.5 rounded-xl text-xs font-bold"
                                                                >
                                                                    {deleting ? (
                                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                    ) : (
                                                                        <ArrowRightLeft className="h-3.5 w-3.5" />
                                                                    )}
                                                                    <span>
                                                                        Move {cat.carsCount} &amp; Delete
                                                                    </span>
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
