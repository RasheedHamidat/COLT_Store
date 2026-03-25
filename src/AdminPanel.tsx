import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";

const CATEGORIES = [
  { id: "cards", label: "💳 بطاقات" },
  { id: "subscriptions", label: "📺 اشتراكات" },
  { id: "shipping", label: "🚚 شحن" },
  { id: "accounts", label: "👤 حسابات" },
  { id: "digital", label: "⚡ خدمات إلكترونية" },
  { id: "other", label: "📦 منتجات أخرى" },
];

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  category: "cards",
  imageUrl: "",
  discount: "",
  inStock: true,
};

export default function AdminPanel() {
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<Id<"products"> | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const products = useQuery(api.products.listAll);
  const orders = useQuery(api.orders.listOrders);
  const addProduct = useMutation(api.products.add);
  const updateProduct = useMutation(api.products.update);
  const removeProduct = useMutation(api.products.remove);

  function openAdd() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setShowForm(true);
  }

  function openEdit(p: NonNullable<typeof products>[number]) {
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category,
      imageUrl: p.imageUrl ?? "",
      discount: p.discount ? String(p.discount) : "",
      inStock: p.inStock,
    });
    setEditId(p._id);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: parseFloat(form.price),
      category: form.category,
      imageUrl: form.imageUrl.trim() || undefined,
      discount: form.discount ? parseFloat(form.discount) : undefined,
      inStock: form.inStock,
    };
    try {
      if (editId) {
        await updateProduct({ id: editId, ...data, isActive: true });
        toast.success("تم تحديث المنتج");
      } else {
        await addProduct(data);
        toast.success("تم إضافة المنتج");
      }
      setShowForm(false);
    } catch {
      toast.error("حدث خطأ");
    }
  }

  async function handleDelete(id: Id<"products">) {
    if (!confirm("هل تريد حذف هذا المنتج؟")) return;
    await removeProduct({ id });
    toast.success("تم الحذف");
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-black text-red-400">⚙️ لوحة التحكم</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setTab("products")}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${tab === "products" ? "bg-red-800 text-white" : "bg-gray-800 text-gray-300"}`}
          >
            📦 المنتجات
          </button>
          <button
            onClick={() => setTab("orders")}
            className={`px-4 py-2 rounded-lg font-semibold text-sm ${tab === "orders" ? "bg-red-800 text-white" : "bg-gray-800 text-gray-300"}`}
          >
            🛒 الطلبات
          </button>
        </div>
      </div>

      {tab === "products" && (
        <>
          <button
            onClick={openAdd}
            className="mb-5 px-5 py-2.5 bg-red-800 hover:bg-red-700 text-white font-bold rounded-xl transition-colors"
          >
            + إضافة منتج جديد
          </button>

          {products === undefined ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p._id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-white font-bold text-sm line-clamp-1 flex-1">{p.name}</h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ml-2 ${
                        p.inStock ? "bg-green-900 text-green-400" : "bg-red-900 text-red-400"
                      }`}
                    >
                      {p.inStock ? "متوفر" : "نفذ"}
                    </span>
                  </div>
                  <p className="text-gray-500 text-xs mb-2 line-clamp-2">{p.description}</p>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-red-400 font-bold">${p.price}</span>
                    {p.discount && (
                      <span className="bg-red-800 text-white text-xs px-1.5 py-0.5 rounded">
                        -{p.discount}%
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(p)}
                      className="flex-1 py-1.5 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-xs font-semibold"
                    >
                      ✏️ تعديل
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="flex-1 py-1.5 bg-red-900 hover:bg-red-800 text-white rounded-lg text-xs font-semibold"
                    >
                      🗑️ حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "orders" && (
        <div className="space-y-3">
          {orders === undefined ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
            </div>
          ) : orders.length === 0 ? (
            <p className="text-gray-500 text-center py-10">لا توجد طلبات بعد</p>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-white font-bold">{order.productName}</p>
                    <p className="text-gray-400 text-sm">
                      👤 {order.customerName} • {order.customerContact}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                      الكمية: {order.quantity} • الإجمالي: ${order.totalPrice.toFixed(2)}
                    </p>
                    {order.notes && (
                      <p className="text-gray-500 text-xs mt-1">📝 {order.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs bg-yellow-900 text-yellow-400 px-2 py-0.5 rounded-full">
                      {order.status}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        order.discordSent
                          ? "bg-green-900 text-green-400"
                          : "bg-gray-800 text-gray-500"
                      }`}
                    >
                      {order.discordSent ? "✅ Discord" : "⏳ Discord"}
                    </span>
                  </div>
                </div>
                <p className="text-gray-600 text-xs mt-2">
                  {new Date(order._creationTime).toLocaleString("ar-SA")}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Product Form Modal */}
      {showForm && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="bg-gray-900 border border-red-900 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-red-900/40 border-b border-red-900 px-6 py-4 flex items-center justify-between">
              <h3 className="text-white font-bold">
                {editId ? "تعديل المنتج" : "إضافة منتج جديد"}
              </h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white">
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              <div>
                <label className="text-gray-300 text-sm font-semibold block mb-1">اسم المنتج *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none text-sm"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="text-gray-300 text-sm font-semibold block mb-1">الوصف *</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  required
                  rows={3}
                  className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none text-sm resize-none"
                  dir="rtl"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-300 text-sm font-semibold block mb-1">السعر ($) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                    className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="text-gray-300 text-sm font-semibold block mb-1">الخصم (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: e.target.value })}
                    placeholder="0"
                    className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-gray-300 text-sm font-semibold block mb-1">القسم *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-gray-300 text-sm font-semibold block mb-1">
                  رابط الصورة (اختياري)
                </label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none text-sm"
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="inStock"
                  checked={form.inStock}
                  onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  className="w-4 h-4 accent-red-600"
                />
                <label htmlFor="inStock" className="text-gray-300 text-sm font-semibold">
                  متوفر في المخزون
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-red-800 hover:bg-red-700 text-white font-black rounded-xl transition-colors"
              >
                {editId ? "💾 حفظ التعديلات" : "✅ إضافة المنتج"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
