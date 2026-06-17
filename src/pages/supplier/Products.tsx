import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  Tag,
  Package,
  DollarSign,
  Boxes,
  FileText,
} from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import Loading from '@/components/Loading';
import Empty from '@/components/Empty';
import { apiClient } from '@/lib/apiClient';
import { cn } from '@/lib/utils';
import type { Product, ProductCategory } from '@shared/types';

const categories: { value: ProductCategory | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: '生鲜水果', label: '生鲜水果' },
  { value: '蔬菜蛋品', label: '蔬菜蛋品' },
  { value: '肉禽水产', label: '肉禽水产' },
  { value: '粮油调味', label: '粮油调味' },
  { value: '日用百货', label: '日用百货' },
  { value: '零食饮料', label: '零食饮料' },
];

const productCategories: ProductCategory[] = [
  '生鲜水果',
  '蔬菜蛋品',
  '肉禽水产',
  '粮油调味',
  '日用百货',
  '零食饮料',
];

interface ProductFormData {
  name: string;
  category: ProductCategory;
  description: string;
  originalPrice: number;
  groupPrice: number;
  minOrderQty: number;
  stock: number;
  unit: string;
  image: string;
}

const emptyForm: ProductFormData = {
  name: '',
  category: '生鲜水果',
  description: '',
  originalPrice: 0,
  groupPrice: 0,
  minOrderQty: 1,
  stock: 0,
  unit: '件',
  image: '',
};

function ProductFormModal({
  open,
  onClose,
  onSubmit,
  editData,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ProductFormData) => void;
  editData?: Product | null;
  loading?: boolean;
}) {
  const [form, setForm] = useState<ProductFormData>(emptyForm);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (editData) {
      setForm({
        name: editData.name,
        category: editData.category,
        description: editData.description,
        originalPrice: editData.originalPrice,
        groupPrice: editData.groupPrice,
        minOrderQty: editData.minOrderQty,
        stock: editData.stock,
        unit: editData.unit,
        image: editData.image,
      });
    } else {
      setForm(emptyForm);
    }
  }, [editData, open]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const prompt = encodeURIComponent(form.name || '新鲜商品图片');
      setForm(prev => ({ ...prev, image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=square&prompt=${prompt}` }));
    }
  }, [form.name]);

  const handleImageClick = () => {
    const prompt = encodeURIComponent(form.name || '新鲜商品图片');
    setForm(prev => ({ ...prev, image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?image_size=square&prompt=${prompt}` }));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-warm-900/40 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white shadow-card animate-fade-in-up max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between border-b border-warm-100 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-bold text-warm-900">
              {editData ? '编辑商品' : '新增商品'}
            </h2>
            <p className="text-xs text-warm-500 mt-0.5">
              {editData ? '修改商品信息' : '添加新的商品到库存'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-warm-400 transition-colors hover:bg-warm-100 hover:text-warm-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-140px)] px-6 py-5 space-y-5">
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={handleImageClick}
            className={cn(
              'relative flex h-48 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed transition-all',
              dragActive
                ? 'border-primary-400 bg-primary-50'
                : 'border-warm-200 bg-warm-50 hover:border-primary-300 hover:bg-primary-50/30',
            )}
          >
            {form.image ? (
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                <img src={form.image} alt="商品图片" className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity hover:opacity-100">
                  <div className="flex items-center gap-2 text-white">
                    <Upload size={18} />
                    <span className="text-sm">点击或拖拽更换图片</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-warm-400">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <ImageIcon size={28} />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-warm-600">点击或拖拽上传商品图片</p>
                  <p className="text-xs mt-1">支持 JPG、PNG、WebP 格式</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
              <Tag size={14} className="text-primary-500" />
              商品名称
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="请输入商品名称"
              className="h-11 w-full rounded-xl border border-warm-200 bg-white px-4 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
                <Package size={14} className="text-primary-500" />
                商品分类
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                className="h-11 w-full rounded-xl border border-warm-200 bg-white px-4 text-sm text-warm-800 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
              >
                {productCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
                <Boxes size={14} className="text-primary-500" />
                计量单位
              </label>
              <input
                type="text"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                placeholder="件/盒/斤/箱"
                className="h-11 w-full rounded-xl border border-warm-200 bg-white px-4 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
              <FileText size={14} className="text-primary-500" />
              商品描述
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="请输入商品描述，突出卖点和特色..."
              rows={3}
              className="w-full resize-none rounded-xl border border-warm-200 bg-white px-4 py-3 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
                <DollarSign size={14} className="text-warm-500" />
                市场价格（元）
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                placeholder="0.00"
                className="h-11 w-full rounded-xl border border-warm-200 bg-white px-4 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
                <DollarSign size={14} className="text-primary-500" />
                团购价格（元）
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.groupPrice}
                onChange={(e) => setForm({ ...form, groupPrice: Number(e.target.value) })}
                placeholder="0.00"
                className="h-11 w-full rounded-xl border border-warm-200 bg-white px-4 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
                <Boxes size={14} className="text-primary-500" />
                起购数量
              </label>
              <input
                type="number"
                min="1"
                value={form.minOrderQty}
                onChange={(e) => setForm({ ...form, minOrderQty: Number(e.target.value) })}
                placeholder="1"
                className="h-11 w-full rounded-xl border border-warm-200 bg-white px-4 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div className="space-y-1">
              <label className="flex items-center gap-1.5 text-sm font-medium text-warm-700">
                <Package size={14} className="text-primary-500" />
                库存数量
              </label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                placeholder="0"
                className="h-11 w-full rounded-xl border border-warm-200 bg-white px-4 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-warm-100 bg-warm-50/50 px-6 py-4">
          <button
            onClick={onClose}
            className="flex h-10 items-center gap-2 rounded-xl border border-warm-200 bg-white px-5 text-sm font-medium text-warm-700 transition-colors hover:bg-warm-50"
          >
            <X size={16} />
            取消
          </button>
          <button
            onClick={() => onSubmit(form)}
            disabled={loading || !form.name || form.groupPrice <= 0}
            className={cn(
              'flex h-10 items-center gap-2 rounded-xl px-5 text-sm font-medium text-white transition-all',
              loading || !form.name || form.groupPrice <= 0
                ? 'bg-warm-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-primary-500 to-orange-500 hover:shadow-hover',
            )}
          >
            <Plus size={16} />
            {loading ? '提交中...' : editData ? '保存修改' : '确认新增'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductsContent() {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'all'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadProducts();
  }, [activeCategory]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('supplierId', 'sup1');
      if (activeCategory !== 'all') {
        params.append('category', activeCategory);
      }
      const data = await apiClient.get<Product[]>(`/api/products?${params.toString()}`);
      setProducts(data);
    } catch (error) {
      console.error('加载商品失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(
    (p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleSubmit = async (data: ProductFormData) => {
    setSubmitting(true);
    try {
      if (editingProduct) {
        await apiClient.put(`/api/products/${editingProduct.id}`, {
          ...data,
          supplierId: 'sup1',
        });
      } else {
        await apiClient.post('/api/products', {
          ...data,
          supplierId: 'sup1',
          supplierName: '鲜果源供应链',
        });
      }
      await loadProducts();
      setModalOpen(false);
      setEditingProduct(null);
    } catch (error) {
      console.error('保存商品失败:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除该商品吗？')) return;
    try {
      await apiClient.delete(`/api/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error('删除商品失败:', error);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-warm-900">商品管理</h1>
          <p className="mt-1 text-sm text-warm-500">管理您的商品库存和价格</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-primary-500 to-orange-500 px-5 text-sm font-medium text-white transition-all hover:shadow-hover"
        >
          <Plus size={18} />
          新增商品
        </button>
      </div>

      <div className="rounded-2xl border border-warm-200 bg-white shadow-soft">
        <div className="border-b border-warm-100 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:w-80">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-warm-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="搜索商品名称..."
                className="h-11 w-full rounded-xl border border-warm-200 bg-warm-50 pl-10 pr-4 text-sm text-warm-800 placeholder:text-warm-400 focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setActiveCategory(cat.value)}
                  className={cn(
                    'rounded-xl px-4 py-2 text-sm font-medium transition-all',
                    activeCategory === cat.value
                      ? 'bg-primary-500 text-white shadow-sm'
                      : 'bg-warm-50 text-warm-600 hover:bg-warm-100',
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <Loading text="正在加载商品列表..." />
        ) : filteredProducts.length === 0 ? (
          <Empty />
        ) : (
          <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, index) => (
              <div
                key={product.id}
                style={{ animationDelay: `${index * 50}ms` }}
                className="group overflow-hidden rounded-2xl border border-warm-200 bg-white transition-all duration-300 hover:shadow-card animate-fade-in-up"
              >
                <div className="relative aspect-square overflow-hidden bg-warm-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3">
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-warm-700 backdrop-blur-sm shadow-sm">
                      {product.category}
                    </span>
                  </div>
                  {product.stock < 50 && (
                    <div className="absolute right-3 top-3">
                      <span className="rounded-full bg-amber-500/90 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm shadow-sm">
                        库存紧张
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <h3 className="font-medium text-warm-900 line-clamp-1">{product.name}</h3>
                  <p className="text-xs text-warm-500 line-clamp-2 h-8">{product.description}</p>

                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-xl font-bold text-primary-600">¥{product.groupPrice.toFixed(2)}</span>
                    <span className="text-xs text-warm-400 line-through">¥{product.originalPrice.toFixed(2)}</span>
                    <span className="text-xs text-warm-400">/{product.unit}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-warm-500">
                    <span className="flex items-center gap-1">
                      <Boxes size={12} />
                      起购 {product.minOrderQty}{product.unit}
                    </span>
                    <span className="flex items-center gap-1">
                      <Package size={12} />
                      库存 {product.stock}
                    </span>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-warm-100">
                    <button
                      onClick={() => handleEdit(product)}
                      className="flex flex-1 h-9 items-center justify-center gap-1.5 rounded-lg bg-primary-50 text-primary-700 text-xs font-medium transition-colors hover:bg-primary-100"
                    >
                      <Edit3 size={14} />
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 transition-colors hover:bg-red-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProductFormModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
        }}
        onSubmit={handleSubmit}
        editData={editingProduct}
        loading={submitting}
      />
    </div>
  );
}

export default function Products() {
  return (
    <AdminLayout role="supplier" title="商品管理">
      <ProductsContent />
    </AdminLayout>
  );
}
