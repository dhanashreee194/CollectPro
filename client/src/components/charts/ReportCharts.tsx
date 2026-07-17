import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { Card } from "../ui/Card";
import { formatCurrency } from "../../lib/utils";

const COLORS = ["#059669", "#0ea5e6", "#f59e0b", "#f43f5e", "#8b5cf6", "#64748b"];

type ChartPoint = { name: string; value: number };
type TrendPoint = { month: string; amount: number };

type ReportChartsProps = {
  monthlyTrend: TrendPoint[];
  memberVsGuest: ChartPoint[];
  paymentModeDistribution: ChartPoint[];
  categoryDistribution: ChartPoint[];
  outstandingAmount?: number;
  outstandingCount?: number;
};

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-56 items-center justify-center text-sm text-slate-400">
      No data for {label}
    </div>
  );
}

export function ReportCharts({
  monthlyTrend,
  memberVsGuest,
  paymentModeDistribution,
  categoryDistribution,
  outstandingAmount = 0,
  outstandingCount = 0,
}: ReportChartsProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Monthly Collection Trend">
        {monthlyTrend.length ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#059669"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart label="monthly trend" />
        )}
      </Card>

      <Card title="Member vs Guest Collection">
        {memberVsGuest.some((d) => d.value > 0) ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={memberVsGuest}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {memberVsGuest.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart label="member vs guest" />
        )}
      </Card>

      <Card title="Payment Mode Distribution">
        {paymentModeDistribution.length ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentModeDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                />
                <Bar dataKey="value" fill="#0ea5e6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart label="payment modes" />
        )}
      </Card>

      <Card title="Business Category Distribution">
        {categoryDistribution.length ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                >
                  {categoryDistribution.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyChart label="categories" />
        )}
      </Card>

      <Card title="Outstanding Collection" className="xl:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Estimated outstanding</p>
            <p className="mt-1 text-3xl font-bold text-rose-600">
              {formatCurrency(outstandingAmount)}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {outstandingCount} active records pending this month
            </p>
          </div>
          <div className="h-40 w-full max-w-md">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Outstanding", value: outstandingAmount },
                  {
                    name: "Cleared estimate",
                    value: Math.max(outstandingAmount * 0.35, 0),
                  },
                ]}
              >
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0))}
                />
                <Bar dataKey="value" fill="#f43f5e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
    </div>
  );
}
