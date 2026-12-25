import { useEffect, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import {
  Category,
  RevealStyle,
  SubscriptionPlan,
  TemplateItem,
} from '../../types/wishora';
import { GENERATED_BACKGROUNDS, INITIAL_TEMPLATES } from '../../config/catalog';
import { useAuth } from '../../hooks/useAuth';
import {
  AdminLogItem,
  listAdminLogs,
  removeCategory,
  removeTemplate,
  sanitizeId,
  saveCategory,
  saveTemplate,
  seedCatalogToFirestore,
} from '../../services/firebase/db';

interface AdminPanelProps {
  categories: Category[];
  templates: TemplateItem[];
  onCategoriesChange: (next: Category[]) => void;
  onTemplatesChange: (next: TemplateItem[]) => void;
}

const ARTWORK_OPTIONS = [
  { label: 'Ivory Pearl Arch', url: GENERATED_BACKGROUNDS.ivoryPearlArch, text: '#3B2820', tint: '#FBF7EE', accent: '#B89443' },
  { label: 'Blush Rose Floral', url: GENERATED_BACKGROUNDS.roseWaxFloral, text: '#3E2B2A', tint: '#FAF5F0', accent: '#8B5A52' },
  { label: 'Burgundy Velvet Arch', url: GENERATED_BACKGROUNDS.burgundyVelvetArch, text: '#32141E', tint: '#F8F3EC', accent: '#6B1F3A' },
  { label: 'Lace Nikah Arch', url: GENERATED_BACKGROUNDS.nikahLaceArch, text: '#3A2C1D', tint: '#F8F3E8', accent: '#9E7F43' },
  { label: 'Emerald Gold Celebration', url: GENERATED_BACKGROUNDS.emeraldGoldCelebration, text: '#F7F2EA', tint: '#123B32', accent: '#D6B66C' },
];

export function AdminPanel({
  categories,
  templates,
  onCategoriesChange,
  onTemplatesChange,
}: AdminPanelProps) {
  const { user, isAdmin } = useAuth();
  const [tab, setTab] = useState<'overview' | 'categories' | 'templates'>('overview');
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [logs, setLogs] = useState<AdminLogItem[]>([]);

  // Category form state
  const [catForm, setCatForm] = useState<Category>({
    id: '',
    slug: '',
    nameEn: '',
    nameBn: '',
    nameAr: '',
    description: '',
    parentId: '',
    sortOrder: categories.length + 1,
    isActive: true,
  });
  const [editingCat, setEditingCat] = useState(false);

  // Template form state
  const [tplForm, setTplForm] = useState<TemplateItem>({
    id: '',
    titleEn: '',
    titleBn: '',
    titleAr: '',
    categoryId: categories[0]?.id || 'wedding',
    tier: 'free',
    revealStyle: 'double-gate',
    backgroundUrl: ARTWORK_OPTIONS[0].url,
    accentColor: ARTWORK_OPTIONS[0].accent,
    textColor: ARTWORK_OPTIONS[0].text,
    surfaceTint: ARTWORK_OPTIONS[0].tint,
    isFeatured: false,
    isTrending: false,
    isActive: true,
    descriptionEn: '',
    defaultCustomData: INITIAL_TEMPLATES[0].defaultCustomData,
  });
  const [editingTpl, setEditingTpl] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      void listAdminLogs().then(setLogs);
    }
  }, [isAdmin]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <Shield className="w-8 h-8 text-[#6B1F3A] mx-auto mb-3" />
        <h1 className="font-display text-2xl text-[#123B32] mb-2">Restricted Admin Area</h1>
        <p className="text-sm text-[#57524C]">
          Admin access is verified server-side through Firestore security rules for authorized administrators only.
        </p>
      </div>
    );
  }

  const flash = (type: 'ok' | 'err', text: string) => setMessage({ type, text });

  const handleSyncCatalog = async () => {
    setSyncing(true);
    setMessage(null);
    try {
      await seedCatalogToFirestore(categories, templates, user.uid);
      flash('ok', `Synced ${categories.length} categories and ${templates.length} templates to wishora-ced99.`);
      setLogs(await listAdminLogs());
    } catch (err) {
      console.error(err);
      flash('err', 'Failed to sync catalog to Firestore.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.nameEn.trim()) return;
    setSyncing(true);
    setMessage(null);
    try {
      const targetId = editingCat ? catForm.id : sanitizeId(catForm.slug || catForm.nameEn);
      const saved = await saveCategory({ ...catForm, id: targetId, slug: targetId }, user.uid);
      const exists = categories.some((c) => c.id === saved.id);
      const next = exists
        ? categories.map((c) => (c.id === saved.id ? saved : c))
        : [...categories, saved];
      next.sort((a, b) => a.sortOrder - b.sortOrder);
      onCategoriesChange(next);
      setCatForm({
        id: '',
        slug: '',
        nameEn: '',
        nameBn: '',
        nameAr: '',
        description: '',
        parentId: '',
        sortOrder: next.length + 1,
        isActive: true,
      });
      setEditingCat(false);
      flash('ok', `Category "${saved.nameEn}" saved to Firestore.`);
      setLogs(await listAdminLogs());
    } catch {
      flash('err', 'Could not save category to Firestore.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    setSyncing(true);
    try {
      await removeCategory(cat.id, user.uid);
      onCategoriesChange(categories.filter((c) => c.id !== cat.id));
      flash('ok', `Deleted category "${cat.nameEn}".`);
      setLogs(await listAdminLogs());
    } catch {
      flash('err', 'Could not delete category.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplForm.titleEn.trim()) return;
    setSyncing(true);
    setMessage(null);
    try {
      const targetId = editingTpl ? tplForm.id : `tpl-${sanitizeId(tplForm.titleEn)}`;
      const saved = await saveTemplate({ ...tplForm, id: targetId }, user.uid);
      const exists = templates.some((t) => t.id === saved.id);
      const next = exists
        ? templates.map((t) => (t.id === saved.id ? saved : t))
        : [saved, ...templates];
      onTemplatesChange(next);
      setTplForm({
        id: '',
        titleEn: '',
        titleBn: '',
        titleAr: '',
        categoryId: categories[0]?.id || 'wedding',
        tier: 'free',
        revealStyle: 'double-gate',
        backgroundUrl: ARTWORK_OPTIONS[0].url,
        accentColor: ARTWORK_OPTIONS[0].accent,
        textColor: ARTWORK_OPTIONS[0].text,
        surfaceTint: ARTWORK_OPTIONS[0].tint,
        isFeatured: false,
        isTrending: false,
        isActive: true,
        descriptionEn: '',
        defaultCustomData: INITIAL_TEMPLATES[0].defaultCustomData,
      });
      setEditingTpl(false);
      flash('ok', `Template "${saved.titleEn}" saved to Firestore.`);
      setLogs(await listAdminLogs());
    } catch {
      flash('err', 'Could not save template to Firestore.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDeleteTemplate = async (tpl: TemplateItem) => {
    setSyncing(true);
    try {
      await removeTemplate(tpl.id, user.uid);
      onTemplatesChange(templates.filter((t) => t.id !== tpl.id));
      flash('ok', `Deleted template "${tpl.titleEn}".`);
      setLogs(await listAdminLogs());
    } catch {
      flash('err', 'Could not delete template.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 lg:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2D8C7]">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#6B1F3A] mb-1">
            Admin Control Center
          </p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#123B32]">
            Catalog &amp; Platform Management
          </h1>
          <p className="text-xs text-[#57524C] mt-1.5">
            Project: <span className="font-mono text-[#123B32]">wishora-ced99</span> · Verified admin: {user.email}
          </p>
        </div>

        <button
          onClick={() => void handleSyncCatalog()}
          disabled={syncing}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium hover:bg-[#0D2A24] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Database className="w-3.5 h-3.5" />
          <span>{syncing ? 'Working...' : 'Sync Default Catalog'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2D8C7] mb-8">
        {(
          [
            { id: 'overview', label: 'Overview & Logs' },
            { id: 'categories', label: `Categories (${categories.length})` },
            { id: 'templates', label: `Templates (${templates.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              tab === item.id
                ? 'border-[#123B32] text-[#123B32]'
                : 'border-transparent text-[#6E675F] hover:text-[#17151A]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {message && (
        <div
          className={`mb-6 px-4 py-3 border text-xs flex items-center gap-2 ${
            message.type === 'ok'
              ? 'bg-[#EEF5F3] border-[#B7CFC8] text-[#123B32]'
              : 'bg-[#FDF2F2] border-[#EBCACA] text-[#8B2332]'
          }`}
        >
          {message.type === 'ok' && <Check className="w-3.5 h-3.5" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Tab 1: Overview & Activity Logs */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E2D8C7] divide-y lg:divide-y-0 lg:divide-x divide-[#E2D8C7] bg-white">
            <div className="p-6">
              <p className="text-xs text-[#7B746C]">Categories</p>
              <p className="font-display text-3xl text-[#123B32] tabular-nums mt-1">{categories.length}</p>
            </div>
            <div className="p-6">
              <p className="text-xs text-[#7B746C]">Templates</p>
              <p className="font-display text-3xl text-[#123B32] tabular-nums mt-1">{templates.length}</p>
            </div>
            <div className="p-6">
              <p className="text-xs text-[#7B746C]">Featured</p>
              <p className="font-display text-3xl text-[#123B32] tabular-nums mt-1">
                {templates.filter((t) => t.isFeatured).length}
              </p>
            </div>
            <div className="p-6">
              <p className="text-xs text-[#7B746C]">Trending</p>
              <p className="font-display text-3xl text-[#123B32] tabular-nums mt-1">
                {templates.filter((t) => t.isTrending).length}
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E2D8C7]">
            <div className="px-6 py-4 border-b border-[#EFE8DC]">
              <h2 className="font-display text-lg text-[#17151A]">Recent Admin Activity Logs</h2>
            </div>
            {logs.length === 0 ? (
              <p className="p-6 text-xs text-[#7B746C]">
                No admin actions logged yet. Click &ldquo;Sync Default Catalog&rdquo; or create a category/template to record audit entries.
              </p>
            ) : (
              <div className="divide-y divide-[#F3EDE3]">
                {logs.map((log) => (
                  <div key={log.id} className="px-6 py-3 flex items-center justify-between gap-4 text-xs">
                    <span className="font-medium text-[#123B32]">{log.action}</span>
                    <span className="font-mono text-[#7B746C] truncate">{log.targetPath}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Category & Subcategory Management */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={(e) => void handleSaveCategory(e)} className="lg:col-span-4 bg-white border border-[#E2D8C7] p-6 space-y-4">
            <h2 className="font-display text-xl text-[#123B32]">
              {editingCat ? 'Edit Category' : 'Add Category / Subcategory'}
            </h2>
            <div>
              <label className="block text-xs text-[#3F3A35] mb-1">English Name</label>
              <input
                type="text"
                required
                value={catForm.nameEn}
                onChange={(e) => setCatForm((c) => ({ ...c, nameEn: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#3F3A35] mb-1">Bengali Name (বাংলা)</label>
              <input
                type="text"
                value={catForm.nameBn}
                onChange={(e) => setCatForm((c) => ({ ...c, nameBn: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#3F3A35] mb-1">Arabic Name (العربية)</label>
              <input
                type="text"
                dir="rtl"
                value={catForm.nameAr}
                onChange={(e) => setCatForm((c) => ({ ...c, nameAr: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Parent Category</label>
                <select
                  value={catForm.parentId || ''}
                  onChange={(e) => setCatForm((c) => ({ ...c, parentId: e.target.value }))}
                  className="w-full px-2.5 py-2 text-xs border border-[#D8CEBC] bg-white"
                >
                  <option value="">Top-level</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Sort Order</label>
                <input
                  type="number"
                  value={catForm.sortOrder}
                  onChange={(e) => setCatForm((c) => ({ ...c, sortOrder: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-[#3F3A35]">
              <input
                type="checkbox"
                checked={catForm.isActive}
                onChange={(e) => setCatForm((c) => ({ ...c, isActive: e.target.checked }))}
                className="accent-[#123B32]"
              />
              <span>Visible in Marketplace</span>
            </label>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={syncing}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editingCat ? 'Update Category' : 'Save Category'}</span>
              </button>
              {editingCat && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(false);
                    setCatForm({
                      id: '',
                      slug: '',
                      nameEn: '',
                      nameBn: '',
                      nameAr: '',
                      description: '',
                      parentId: '',
                      sortOrder: categories.length + 1,
                      isActive: true,
                    });
                  }}
                  className="px-4 py-2.5 border border-[#D8CEBC] text-xs cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 bg-white border border-[#E2D8C7] divide-y divide-[#F3EDE3]">
            {categories.map((cat) => {
              const parent = cat.parentId ? categories.find((p) => p.id === cat.parentId) : undefined;
              return (
                <div key={cat.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#FCFBF8]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#7B746C]">
                      <span className="font-mono tabular-nums">{String(cat.sortOrder).padStart(2, '0')}</span>
                      <span>·</span>
                      <span>{cat.isActive ? 'Active' : 'Hidden'}</span>
                      {parent && (
                        <>
                          <span>·</span>
                          <span>Sub of {parent.nameEn}</span>
                        </>
                      )}
                    </div>
                    <p className="font-display text-base text-[#17151A] truncate">
                      {cat.nameEn} — <span className="font-bengali text-sm">{cat.nameBn}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => {
                        setCatForm({ ...cat, parentId: cat.parentId || '' });
                        setEditingCat(true);
                      }}
                      className="p-2 text-[#57524C] hover:text-[#123B32] cursor-pointer"
                      aria-label="Edit category"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => void handleDeleteCategory(cat)}
                      className="p-2 text-[#57524C] hover:text-[#8B2332] cursor-pointer"
                      aria-label="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Reusable Template Management */}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form onSubmit={(e) => void handleSaveTemplate(e)} className="lg:col-span-5 bg-white border border-[#E2D8C7] p-6 space-y-4">
            <h2 className="font-display text-xl text-[#123B32]">
              {editingTpl ? 'Edit Template' : 'Create Reusable Template'}
            </h2>
            <div>
              <label className="block text-xs text-[#3F3A35] mb-1">Title (English)</label>
              <input
                type="text"
                required
                value={tplForm.titleEn}
                onChange={(e) => setTplForm((t) => ({ ...t, titleEn: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Title (বাংলা)</label>
                <input
                  type="text"
                  value={tplForm.titleBn}
                  onChange={(e) => setTplForm((t) => ({ ...t, titleBn: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Title (العربية)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={tplForm.titleAr}
                  onChange={(e) => setTplForm((t) => ({ ...t, titleAr: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Category</label>
                <select
                  value={tplForm.categoryId}
                  onChange={(e) => setTplForm((t) => ({ ...t, categoryId: e.target.value }))}
                  className="w-full px-2.5 py-2 text-xs border border-[#D8CEBC] bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Access Tier</label>
                <select
                  value={tplForm.tier}
                  onChange={(e) => setTplForm((t) => ({ ...t, tier: e.target.value as SubscriptionPlan }))}
                  className="w-full px-2.5 py-2 text-xs border border-[#D8CEBC] bg-white"
                >
                  <option value="free">Free</option>
                  <option value="premium">Premium</option>
                  <option value="pro">Pro</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Reveal Animation</label>
                <select
                  value={tplForm.revealStyle}
                  onChange={(e) => setTplForm((t) => ({ ...t, revealStyle: e.target.value as RevealStyle }))}
                  className="w-full px-2.5 py-2 text-xs border border-[#D8CEBC] bg-white"
                >
                  <option value="double-gate">Double-Gate Doors</option>
                  <option value="wax-envelope">Wax-Seal Envelope</option>
                  <option value="velvet-arch">Velvet Arch</option>
                  <option value="lace-nikah">Lace Nikah</option>
                  <option value="emerald-gold">Emerald Gold</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#3F3A35] mb-1">Artwork Backdrop</label>
                <select
                  value={tplForm.backgroundUrl}
                  onChange={(e) => {
                    const art = ARTWORK_OPTIONS.find((a) => a.url === e.target.value);
                    if (art) {
                      setTplForm((t) => ({
                        ...t,
                        backgroundUrl: art.url,
                        textColor: art.text,
                        surfaceTint: art.tint,
                        accentColor: art.accent,
                      }));
                    }
                  }}
                  className="w-full px-2.5 py-2 text-xs border border-[#D8CEBC] bg-white"
                >
                  {ARTWORK_OPTIONS.map((a) => (
                    <option key={a.url} value={a.url}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#3F3A35] mb-1">Short Description</label>
              <textarea
                rows={2}
                value={tplForm.descriptionEn}
                onChange={(e) => setTplForm((t) => ({ ...t, descriptionEn: e.target.value }))}
                maxLength={300}
                className="w-full px-3 py-2 text-sm border border-[#D8CEBC]"
              />
            </div>
            <div className="flex flex-wrap gap-4 text-xs text-[#3F3A35]">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={tplForm.isFeatured}
                  onChange={(e) => setTplForm((t) => ({ ...t, isFeatured: e.target.checked }))}
                  className="accent-[#123B32]"
                />
                <span>Featured</span>
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={tplForm.isTrending}
                  onChange={(e) => setTplForm((t) => ({ ...t, isTrending: e.target.checked }))}
                  className="accent-[#123B32]"
                />
                <span>Trending</span>
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={tplForm.isActive}
                  onChange={(e) => setTplForm((t) => ({ ...t, isActive: e.target.checked }))}
                  className="accent-[#123B32]"
                />
                <span>Active</span>
              </label>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={syncing}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#123B32] text-[#F7F2EA] text-xs font-medium cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editingTpl ? 'Update Template' : 'Save Template'}</span>
              </button>
              {editingTpl && (
                <button
                  type="button"
                  onClick={() => setEditingTpl(false)}
                  className="px-4 py-2.5 border border-[#D8CEBC] text-xs cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E2D8C7] divide-y divide-[#F3EDE3]">
            {templates.map((tpl) => (
              <div key={tpl.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#FCFBF8]">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={tpl.backgroundUrl}
                    alt={tpl.titleEn}
                    className="w-11 h-16 object-cover border border-[#E2D8C7] shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#7B746C]">
                      <span className="capitalize">{tpl.tier}</span>
                      <span>·</span>
                      <span className="capitalize">{tpl.revealStyle}</span>
                      {tpl.isFeatured && (
                        <>
                          <span>·</span>
                          <span className="text-[#123B32]">Featured</span>
                        </>
                      )}
                      {tpl.isTrending && (
                        <>
                          <span>·</span>
                          <span className="text-[#6B1F3A]">Trending</span>
                        </>
                      )}
                      {!tpl.isActive && (
                        <>
                          <span>·</span>
                          <span className="text-[#8B2332]">Hidden</span>
                        </>
                      )}
                    </div>
                    <p className="font-display text-base text-[#17151A] truncate">{tpl.titleEn}</p>
                    <p className="text-[11px] text-[#7B746C] truncate">{tpl.categoryId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      setTplForm(tpl);
                      setEditingTpl(true);
                    }}
                    className="p-2 text-[#57524C] hover:text-[#123B32] cursor-pointer"
                    aria-label="Edit template"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => void handleDeleteTemplate(tpl)}
                    className="p-2 text-[#57524C] hover:text-[#8B2332] cursor-pointer"
                    aria-label="Delete template"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
