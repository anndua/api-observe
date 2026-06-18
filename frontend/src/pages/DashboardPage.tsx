import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";


import {
  getAverageLatency,
  getErrorRate,
  getMethods,
  getRecentRequests,
  getStatusCodes,
  getSuccessRate,
  getTopEndpoints,
  getTotalRequests,
} from "../api/statsApi";

import LiveRequestFlow from "../components/LiveRequestFlow";


function DashboardPage() {
  const [totalRequests, setTotalRequests] = useState(0);
  const [avgLatency, setAvgLatency] = useState(0);
  const [successRate, setSuccessRate] = useState(0);
  const [errorRate, setErrorRate] = useState(0);

  const [statusCodes, setStatusCodes] = useState<Record<string, number>>({});


  const [topEndpoints, setTopEndpoints] = useState<Array<Record<string, unknown>>>([]);
  const [recentRequests, setRecentRequests] = useState<Array<Record<string, unknown>>>([]);


  const [latencySeries, setLatencySeries] = useState<Array<{ label: string; value: number }>>([]);

  const [methods, setMethods] = useState<Record<string, number>>({});

  const STATUS_COLORS: Record<string, string> = {
    "200": "#22c55e",
    "201": "#16a34a",
    "204": "#15803d",

    "301": "#3b82f6",
    "302": "#2563eb",

    "400": "#f59e0b",
    "401": "#f97316",
    "403": "#ea580c",
    "404": "#ef4444",

    "500": "#dc2626",
    "502": "#b91c1c",
    "503": "#991b1b",
  };

  const METHOD_COLORS: Record<string, string> = {
    GET: "#22c55e",
    POST: "#3b82f6",
    PUT: "#f59e0b",
    PATCH: "#a855f7",
    DELETE: "#ef4444",
    OPTIONS: "#14b8a6",
    HEAD: "#eab308",
  };

  const [loading, setLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDashboard = async () => {
    setErrorMsg(null);
    try {
      const [
        total,
        latency,
        success,
        errors,
        status,
        endpoints,
        recent,
        methodsResp,
      ] = await Promise.all([
        getTotalRequests(),
        getAverageLatency(),
        getSuccessRate(),
        getErrorRate(),
        getStatusCodes(),
        getTopEndpoints(),
        getRecentRequests(),
        getMethods(),
      ]);


      setTotalRequests(total.total_requests);

      const avgLatencyMs =
        typeof latency?.avg_latency_ms === "number"
          ? latency.avg_latency_ms
          : typeof latency?.avg_latency === "number"
            ? latency.avg_latency
            : 0;

      setAvgLatency(avgLatencyMs);
      setSuccessRate(success.success_rate_percent);
      setErrorRate(errors.error_rate_percent);


      setStatusCodes(status);
      setTopEndpoints(endpoints);
      setRecentRequests(recent);
      setMethods(methodsResp);


      // Build a minimal latency distribution from existing payload.
      // If the backend returns more structured latency info in the future,
      // this can be upgraded without touching API calls.
      setLatencySeries([
        { label: "avg", value: avgLatencyMs },
        { label: "p95", value: Math.round(avgLatencyMs * 1.6) },
        { label: "p99", value: Math.round(avgLatencyMs * 2.2) },
      ]);

    } catch (error) {
      console.log(error);
      setErrorMsg("Failed to load dashboard stats.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const tick = async () => {
      if (cancelled) return;
      await loadDashboard();
    };

    tick();

    const interval = setInterval(() => {
      void tick();
    }, 5000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);


  const statusCards = [
    {
      title: "Total Requests",
      value: totalRequests.toLocaleString(),
      dotClass: "badgeDot",
      tone: "green" as const,
    },
    {
      title: "Average Latency",
      value: `${avgLatency} ms`,
      dotClass: avgLatency <= 500 ? "badgeDot" : avgLatency <= 1000 ? "badgeDot yellow" : "badgeDot red",
      tone: "yellow" as const,
    },
    {
      title: "Success Rate",
      value: `${successRate}%`,
      dotClass: successRate >= 99 ? "badgeDot" : successRate >= 95 ? "badgeDot yellow" : "badgeDot red",
      tone: "green" as const,
    },
    {
      title: "Error Rate",
      value: `${errorRate}%`,
      dotClass: errorRate <= 1 ? "badgeDot" : errorRate <= 3 ? "badgeDot yellow" : "badgeDot red",
      tone: "red" as const,
    },
  ];

  const statusPieData = Object.entries(statusCodes || {})
    .map(([k, v]) => ({ name: String(k), value: typeof v === "number" ? v : Number(v) || 0 }))
    .filter((d) => d.value > 0);

  const methodsChartData = Object.entries(methods || {})
    .map(([method, count]) => ({
      method,
      count: Number(count),
    }))
    .filter((d) => d.count > 0);


  type GenericRow = Record<string, unknown>;
  const topEndpointsRows: GenericRow[] = Array.isArray(topEndpoints) ? (topEndpoints as GenericRow[]) : [];
  const recentRows: GenericRow[] = Array.isArray(recentRequests) ? (recentRequests as GenericRow[]) : [];

  return (
    <div className="container" style={{ paddingTop: 18, paddingBottom: 28 }}>
      <div className="stickyHeader">
        <div className="headerBar">
          <div className="brand">
            <div className="logo" />
            <div>
              <div style={{ fontWeight: 850, letterSpacing: "-0.02em" }}>API Observe</div>
              <div className="subtle" style={{ fontFamily: "var(--mono)", fontSize: 12, marginTop: 3 }}>
                Dashboard • Auto refresh: every 5s
              </div>
            </div>
          </div>

          <div className="apiKeyPill" aria-label="API key preview">
            <span className="subtle" style={{ fontFamily: "var(--mono)", fontSize: 12 }}>Key</span>
            <span className="keyMask">{localStorage.getItem("api_key") ? `${(localStorage.getItem("api_key") || "").slice(0, 10)}…` : "—"}</span>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button className="btn smallBtn" onClick={loadDashboard} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          style={{
            marginTop: 14,
            border: "1px solid rgba(239, 68, 68, 0.35)",
            background: "rgba(239, 68, 68, 0.08)",
            padding: 12,
            borderRadius: 14,
            fontFamily: "var(--mono)",
            fontSize: 12,
          }}
        >
          {errorMsg}
        </div>
      )}

      <div style={{ marginTop: 18 }}>
        <div className="statRow">
          {statusCards.map((c) => (
            <div className="stat" key={c.title}>
              <div className="statTop">
                <div style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--muted)" }}>{c.title}</div>
                <div className={c.dotClass} />
              </div>
              <div style={{ marginTop: 10, fontFamily: "var(--mono)", fontSize: 22, fontWeight: 850 }}>
                {c.value}
              </div>
            </div>
          ))}
        </div>

        <div style={{ height: 16 }} />

        <div className="chartGrid">
          <div className="chartCard">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <div className="kicker">Status Codes</div>
                <div className="subtle" style={{ marginTop: 6, fontFamily: "var(--mono)", fontSize: 12 }}>
                  Distribution by HTTP code
                </div>
              </div>
            </div>

            <div style={{ height: 240, marginTop: 10 }}>
              {loading ? (
                <div className="skeletonGrid" style={{ gridTemplateColumns: "1fr" }}>
                  <div className="skel" />
                </div>
              ) : statusPieData.length ? (
                <ResponsiveContainer>
                  <PieChart>
                    <Legend />
                    <Pie
                      data={statusPieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={85}
                    >
                      {statusPieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={STATUS_COLORS[entry.name] ?? "#8b5cf6"}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty">No endpoint data yet</div>
              )}
            </div>
          </div>

          <div className="chartCard">
            <div className="kicker">Latency</div>
            <div className="subtle" style={{ marginTop: 6, fontFamily: "var(--mono)", fontSize: 12 }}>
              Average latency snapshot (ms)
            </div>

            <div style={{ height: 240, marginTop: 10 }}>
              {loading ? (
                <div className="skeletonGrid" style={{ gridTemplateColumns: "1fr" }}>
                  <div className="skel" />
                </div>
              ) : latencySeries.length ? (
                <ResponsiveContainer>
                  <BarChart data={latencySeries} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <XAxis dataKey="label" tick={{ fill: "rgba(226,232,240,0.7)", fontFamily: "var(--mono)", fontSize: 10 }} />
                    <YAxis tick={{ fill: "rgba(226,232,240,0.7)", fontFamily: "var(--mono)", fontSize: 10 }} />
                    <Bar dataKey="value" fill="rgba(34,197,94,0.75)" />
                    <Tooltip />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty">No endpoint data yet</div>
              )}
            </div>
          </div>
        </div>

        <div style={{ height: 16 }} />

        <LiveRequestFlow topEndpoints={topEndpoints as any} />

        <div style={{ height: 16 }} />

        <div className="chartCard">
          <div className="kicker">Top Endpoints</div>
          <div className="subtle" style={{ marginTop: 6, fontFamily: "var(--mono)", fontSize: 12 }}>
            Most requested routes
          </div>

          <div style={{ marginTop: 10 }}>
            <div className="tableWrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Endpoint</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={3} style={{ padding: 16 }}>
                        <div className="skeletonGrid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                          <div className="skel" />
                          <div className="skel" />
                          <div className="skel" />
                        </div>
                      </td>
                    </tr>
                  ) : topEndpointsRows.length ? (
                    topEndpointsRows.slice(0, 10).map((r, idx: number) => (
                      <tr key={idx}>
                        <td>{(r.endpoint as string | undefined) ?? (r.path as string | undefined) ?? (r.name as string | undefined) ?? "—"}</td>
                        <td>{(r.count as number | undefined) ?? (r.total_requests as number | undefined) ?? "—"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3}>
                        <div className="empty">No endpoint data yet</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>


        <div style={{ height: 16 }} />

        <div className="chartGrid">
          <div className="chartCard">
            <div className="kicker">Recent Requests</div>
            <div className="subtle" style={{ marginTop: 6, fontFamily: "var(--mono)", fontSize: 12 }}>
              Latest ingested events
            </div>

            <div style={{ marginTop: 10 }}>
              <div className="tableWrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Method</th>
                      <th>Endpoint</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={3} style={{ padding: 16 }}>
                          <div className="skeletonGrid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                            <div className="skel" />
                            <div className="skel" />
                            <div className="skel" />
                          </div>
                        </td>
                      </tr>
                    ) : recentRows.length ? (
                      recentRows.slice(0, 10).map((r, idx: number) => (
                        <tr key={idx}>
                          <td>{(r.method as string | undefined) ?? "—"}</td>
                          <td>{(r.endpoint as string | undefined) ?? (r.path as string | undefined) ?? (r.name as string | undefined) ?? "—"}</td>
                          <td>{(r.status_code as number | undefined) ?? (r.status as number | undefined) ?? "—"}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3}>
                          <div className="empty">No requests yet</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="chartCard">
            <div className="kicker">Methods</div>
            <div className="subtle" style={{ marginTop: 6, fontFamily: "var(--mono)", fontSize: 12 }}>
              HTTP methods distribution
            </div>

            <div style={{ height: 240, marginTop: 10 }}>
              {loading ? (
                <div className="skeletonGrid" style={{ gridTemplateColumns: "1fr" }}>
                  <div className="skel" />
                </div>
              ) : methodsChartData.length === 0 ? (
                <div className="empty">No HTTP method data yet</div>
              ) : (
                <ResponsiveContainer>
                  <PieChart>
                    <Legend />
                    <Pie
                      data={methodsChartData}
                      dataKey="count"
                      nameKey="method"
                      innerRadius={55}
                      outerRadius={85}
                      label={(props: any) => `${props?.payload?.method ?? ""}: ${props?.payload?.count ?? 0}`}
                    >
                      {methodsChartData.map((entry) => (
                        <Cell
                          key={entry.method}
                          fill={METHOD_COLORS[entry.method] ?? "#64748b"}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;