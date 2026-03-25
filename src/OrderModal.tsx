import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";

export default function OrderModal({
  productId,
  onClose,
}: {
  productId: Id<"products">;
  onClose: () => void;
}) {
  const product = useQuery(api.products.get, { id: productId });
  const placeOrder = useMutation(api.orders.place);

  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  if (!product) return null;

  const finalPrice = product.discount
    ? product.price * (1 - product.discount / 100)
    : product.price;
  const total = finalPrice * quantity;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !customerContact.trim()) return;
    setLoading(true);
    try {
      await placeOrder({
        productId,
        customerName: customerName.trim(),
        customerContact: customerContact.trim(),
        quantity,
        notes: notes.trim() || undefined,
      });
      setDone(true);
      toast.success("تم إرسال طلبك بنجاح! 🎉");
    } catch {
      toast.error("حدث خطأ، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-gray-900 border border-red-900 rounded-2xl w-full max-w-md shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-red-900/50 border-b border-red-900 px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <h2 className="text-white font-bold text-lg">🛒 تفاصيل الطلب</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-xl">✕</button>
        </div>

        <div className="p-6">
          {done ? (
            <div className="text-center py-6">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-white font-bold text-xl mb-2">تم إرسال طلبك!</h3>
              <p className="text-gray-400 text-sm mb-2">سيتم التواصل معك قريباً</p>
              <p className="text-gray-500 text-xs mb-6">
                يمكنك أيضاً التواصل معنا عبر{" "}
                <a
                  href="https://discord.gg/zBMVtqry"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-400 hover:underline"
                >
                  Discord
                </a>
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2 bg-red-800 hover:bg-red-700 text-white rounded-lg font-bold"
              >
                إغلاق
              </button>
            </div>
          ) : (
            <>
              {/* Product Summary */}
              <div className="bg-gray-800 rounded-xl p-4 mb-5">
                <p className="text-gray-400 text-xs mb-1">المنتج</p>
                <p className="text-white font-bold">{product.name}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-red-400 font-black">${finalPrice.toFixed(2)}</span>
                  {product.discount && product.discount > 0 && (
                    <>
                      <span className="text-gray-500 line-through text-sm">${product.price.toFixed(2)}</span>
                      <span className="bg-red-700 text-white text-xs px-2 py-0.5 rounded-full">
                        -{product.discount}%
                      </span>
                    </>
                  )}
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="text-gray-300 text-sm font-semibold block mb-1">الاسم *</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="اكتب اسمك"
                    required
                    className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm"
                    dir="rtl"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-semibold block mb-1">طريقة التواصل *</label>
                  <input
                    type="text"
                    value={customerContact}
                    onChange={(e) => setCustomerContact(e.target.value)}
                    placeholder="Discord / واتساب / تيليغرام..."
                    required
                    className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm"
                    dir="rtl"
                  />
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-semibold block mb-1">الكمية</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-9 h-9 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold text-lg"
                    >
                      -
                    </button>
                    <span className="text-white font-bold text-lg w-8 text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-9 h-9 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-bold text-lg"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-gray-300 text-sm font-semibold block mb-1">ملاحظات (اختياري)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="أي تفاصيل إضافية..."
                    rows={2}
                    className="w-full bg-gray-800 border border-gray-700 focus:border-red-700 text-white rounded-lg px-4 py-2.5 outline-none transition-colors text-sm resize-none"
                    dir="rtl"
                  />
                </div>

                {/* Total */}
                <div className="bg-red-900/30 border border-red-900 rounded-xl p-3 flex justify-between items-center">
                  <span className="text-gray-300 font-semibold">الإجمالي:</span>
                  <span className="text-red-400 font-black text-xl">${total.toFixed(2)}</span>
                </div>

                <button
                  type="submit"
                  disabled={loading || !customerName.trim() || !customerContact.trim()}
                  className="w-full py-3 bg-red-800 hover:bg-red-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-black rounded-xl transition-colors text-base"
                >
                  {loading ? "جاري الإرسال..." : "✅ تأكيد الطلب"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
