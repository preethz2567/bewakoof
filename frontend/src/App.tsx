import { useQuery } from "@tanstack/react-query";
import { Link, Route, Routes } from "react-router-dom";
import { DevUiPage } from "./pages/DevUiPage";

interface HealthResponse {
  status: string;
  api: string;
  database: string;
  env?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

function HelloPage() {
  const { data, isLoading, isError, error, refetch } = useQuery<HealthResponse>({
    queryKey: ["health"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/health`);
      if (!res.ok) {
        throw new Error(`Health check failed with status ${res.status}`);
      }
      return res.json() as Promise<HealthResponse>;
    },
    retry: 1,
  });

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] p-6">
      <div className="w-full max-w-md rounded-xl border border-[#e0e0e0] bg-white p-8 shadow-sm">
        <div className="mb-4 inline-block rounded-md bg-[#fdd835] px-3 py-1 text-xs font-bold tracking-wider text-black">
          REVERSE.REBUILT.101
        </div>
        <h1 className="text-2xl font-bold text-[#212121]">Bewakoof Rebuilt</h1>
        <p className="mt-2 text-sm text-[#757575]">
          Scaffold check — frontend calling Spring Boot <code>/api/health</code>.
        </p>

        <div className="mt-6 rounded-lg border border-[#eeeeee] bg-[#fafafa] p-4 text-sm">
          {isLoading && <p className="text-[#757575]">Checking API health…</p>}
          {isError && (
            <p className="font-medium text-[#ff1744]">
              Error: {error instanceof Error ? error.message : "Could not reach API"}
            </p>
          )}
          {data && (
            <dl className="space-y-2">
              <div className="flex justify-between">
                <dt className="text-[#757575]">Status</dt>
                <dd className="font-semibold text-[#00c853]">{data.status}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#757575]">API</dt>
                <dd className="font-medium text-[#212121]">{data.api}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#757575]">Database</dt>
                <dd className="font-medium text-[#212121]">{data.database}</dd>
              </div>
              {data.env && (
                <div className="flex justify-between">
                  <dt className="text-[#757575]">Environment</dt>
                  <dd className="font-medium text-[#212121]">{data.env}</dd>
                </div>
              )}
            </dl>
          )}
        </div>

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="flex-1 cursor-pointer rounded-lg bg-[#fdd835] px-4 py-2.5 text-sm font-bold text-black transition-colors hover:bg-[#fbc02d]"
          >
            Recheck /api/health
          </button>
          <Link
            to="/dev/ui"
            className="inline-flex items-center justify-center rounded-lg border border-[#e0e0e0] px-4 py-2.5 text-sm font-bold text-[#212121] transition-colors hover:border-black"
          >
            Open /dev/ui
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/dev/ui" element={<DevUiPage />} />
      <Route path="*" element={<HelloPage />} />
    </Routes>
  );
}
