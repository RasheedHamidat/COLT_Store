import { useState } from "react";
import { Authenticated, Unauthenticated } from "convex/react";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import StoreFront from "./StoreFront";
import AdminPanel from "./AdminPanel";

export default function App() {
  const [showAdmin, setShowAdmin] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-950">
      {/* Header */}
      <header className="bg-red-900 border-b-4 border-red-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-black text-red-400 tracking-widest drop-shadow-lg select-none">
              COLT Store
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Authenticated>
              <button
                onClick={() => setShowAdmin(!showAdmin)}
                className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded font-semibold text-sm transition-colors"
              >
                {showAdmin ? "🏪 المتجر" : "⚙️ لوحة التحكم"}
              </button>
              <SignOutButton />
            </Authenticated>
            <Unauthenticated>
              <AdminLoginButton />
            </Unauthenticated>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Authenticated>
          {showAdmin ? <AdminPanel /> : <StoreFront />}
        </Authenticated>
        <Unauthenticated>
          <StoreFront />
        </Unauthenticated>
      </main>

      <Toaster theme="dark" />
    </div>
  );
}

function AdminLoginButton() {
  const [show, setShow] = useState(false);

  return (
    <>
      <button
        onClick={() => setShow(!show)}
        className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 rounded text-xs transition-colors"
      >
        🔐 دخول المالك
      </button>
      {show && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setShow(false)}>
          <div className="bg-gray-900 border border-red-800 rounded-xl p-6 w-full max-w-sm mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold text-red-400 mb-4 text-center">دخول المالك</h2>
            <SignInForm />
            <button onClick={() => setShow(false)} className="mt-3 w-full text-gray-500 hover:text-gray-300 text-sm">إلغاء</button>
          </div>
        </div>
      )}
    </>
  );
}
