import { adminLogin } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 cyber-grid flex items-center justify-center p-6">
      <form
        action={adminLogin}
        className="w-full max-w-sm bg-slate-900/60 border border-cyan-500/30 rounded-xl p-8 space-y-4 backdrop-blur"
      >
        <h1 className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-purple-600 bg-clip-text text-transparent">
          管理登入
        </h1>
        <p className="text-sm text-gray-400">請輸入管理密碼以進入後台。</p>
        {error ? (
          <p className="text-sm text-red-400">密碼錯誤，請再試一次。</p>
        ) : null}
        <input
          type="password"
          name="password"
          autoFocus
          required
          placeholder="管理密碼"
          className="w-full px-4 py-2 rounded bg-slate-800/70 border border-cyan-500/30 text-white outline-none focus:border-cyan-400"
        />
        <button
          type="submit"
          className="w-full py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition-colors"
        >
          登入
        </button>
      </form>
    </div>
  );
}
