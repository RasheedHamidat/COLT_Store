import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Id } from "../convex/_generated/dataModel";
import OrderModal from "./OrderModal";

const CATEGORIES = [
  { id: "all", label: "🏠 الكل", icon: "🏠" },
  { id: "cards", label: "💳 بطاقات", icon: "💳" },
  { id: "subscriptions", label: "📺 اشتراكات", icon: "📺" },
  { id: "shipping", label: "🚚 شحن", icon: "🚚" },
  { id: "accounts", label: "👤 حسابات", icon: "👤" },
  { id: "digital", label: "⚡ خدمات إلكترونية", icon: "⚡" },
  { id: "other", label: "📦 منتجات أخرى", icon: "📦" },
];

export default function StoreFront() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<Id<"products"> | null>(null);

  const products = useQuery(api.products.list, {
    category: activeCategory === "all" ? undefined : activeCategory,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 justify-center">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 rounded-full font-semibold text-sm transition-all border-2 ${
              activeCategory === cat.id
                ? "bg-red-800 border-red-600 text-white shadow-lg shadow-red-900/50"
                : "bg-gray-800 border-gray-700 text-gray-300 hover:border-red-700 hover:text-white"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {products === undefined ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-500"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-xl">لا توجد منتجات في هذا القسم حالياً</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onOrder={() => setSelectedProduct(product._id)}
            />
          ))}
        </div>
      )}

      {selectedProduct && (
        <OrderModal
          productId={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}

function ProductCard({
  product,
  onOrder,
}: {
  product: {
    _id: Id<"products">;
    name: string;
    description: string;
    price: number;
    category: string;
    imageUrl?: string;
    discount?: number;
    inStock: boolean;
  };
  onOrder: () => void;
}) {
  const finalPrice = product.discount
    ? product.price * (1 - product.discount / 100)
    : product.price;

  const categoryIcon = CATEGORIES.find((c) => c.id === product.category)?.icon ?? "📦";

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-red-800 transition-all hover:shadow-lg hover:shadow-red-900/20 flex flex-col">
      {/* Image / Category Icon */}
      <div className="relative bg-gray-800 h-40 flex items-center justify-center">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-6xl">{categoryIcon}</span>
        )}
        {product.discount && product.discount > 0 && (
          <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-black px-2 py-1 rounded-full shadow">
            -{product.discount}%
          </div>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-red-400 font-bold text-lg">نفذ المخزون</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-white font-bold text-base mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-gray-400 text-sm mb-3 line-clamp-2 flex-1">{product.description}</p>

        {/* Price */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-red-400 font-black text-lg">${finalPrice.toFixed(2)}</span>
          {product.discount && product.discount > 0 && (
            <span className="text-gray-500 line-through text-sm">${product.price.toFixed(2)}</span>
          )}
        </div>

        <button
          onClick={onOrder}
          disabled={!product.inStock}
          className="w-full py-2 bg-red-800 hover:bg-red-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-colors text-sm"
        >
          {product.inStock ? "🛒 اطلب الآن" : "غير متوفر"}
        </button>
      </div>
    </div>
  );
}
