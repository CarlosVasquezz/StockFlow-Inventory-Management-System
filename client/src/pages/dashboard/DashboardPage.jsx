import { RefreshCw, CircleAlert, Clock } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

import { useDashboard } from "../../hooks/useDashboard";

import PageHeader from "../../components/common/PageHeader";

import Button from "../../components/common/Button";

import DashboardSkeleton from "./components/DashboardSkeleton";

import DashboardOverview from "./components/DashboardOverview";

import MovementTrendChart from "./components/MovementTrendChart";

import CategoryDistributionChart from "./components/CategoryDistributionChart";

import WarehouseDistributionChart from "./components/WarehouseDistributionChart";

import StockAlertsTable from "./components/StockAlertsTable";

import RecentMovements from "./components/RecentMovements";

import { formatDashboardDateTime } from "../../utils/dashboard";

const DashboardError = ({ message, onRetry, loading }) => {
  return (
    <div
      role="alert"
      className="
        flex flex-wrap items-center
        justify-between gap-4
        rounded-xl
        border border-red-200
        bg-red-50 p-4
      "
    >
      <div className="flex items-start gap-3">
        <CircleAlert size={20} className="mt-0.5 shrink-0 text-red-600" />

        <div>
          <p className="text-sm font-semibold text-red-800">
            Unable to load dashboard
          </p>

          <p className="mt-1 text-sm text-red-700">{message}</p>
        </div>
      </div>

      <Button variant="secondary" onClick={onRetry} loading={loading}>
        Retry
      </Button>
    </div>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();

  const {
    data,
    days,
    displayedDays,
    loading,
    initialLoading,
    refreshing,
    error,
    changePeriod,
    refresh,
  } = useDashboard();

  const firstName = user?.fullName?.trim().split(/\s+/)[0] || "there";

  return (
    <div className="min-w-0 space-y-6">
      {/* ============================================= */}
      {/* PAGE HEADER */}
      {/* ============================================= */}

      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Monitor your inventory and business performance."
      >
        <Button variant="secondary" onClick={refresh} disabled={loading}>
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />

          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </PageHeader>

      {/* ============================================= */}
      {/* LAST UPDATED */}
      {/* ============================================= */}

      {data?.generatedAt && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Clock size={14} />

          <span>Last updated: {formatDashboardDateTime(data.generatedAt)}</span>

          {refreshing && (
            <span className="text-emerald-600">· Updating data</span>
          )}
        </div>
      )}

      {/* ============================================= */}
      {/* ERROR STATE */}
      {/* ============================================= */}

      {error && (
        <DashboardError
          message={
            data ? `${error} Previously loaded data is being displayed.` : error
          }
          onRetry={refresh}
          loading={loading}
        />
      )}

      {/* ============================================= */}
      {/* INITIAL LOADING */}
      {/* ============================================= */}

      {initialLoading && <DashboardSkeleton />}

      {/* ============================================= */}
      {/* DASHBOARD CONTENT */}
      {/* ============================================= */}

      {data && (
        <div aria-busy={refreshing} className="space-y-6">
          {/* OVERVIEW */}

          <DashboardOverview summary={data.summary} />

          {/* MOVEMENT ANALYTICS */}

          {days !== displayedDays && (
            <div
              role="status"
              className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700"
            >
              {loading
                ? `Loading the last ${days} days. Currently displaying ${displayedDays} days.`
                : `The requested period could not be loaded. Currently displaying ${displayedDays} days.`}
            </div>
          )}

          <MovementTrendChart
            movements={data.movements}
            days={days}
            onPeriodChange={changePeriod}
            loading={refreshing}
          />

          {/* INVENTORY DISTRIBUTION */}

          <div className="grid min-w-0 gap-6 xl:grid-cols-2">
            <CategoryDistributionChart categories={data.categories} />

            <WarehouseDistributionChart warehouses={data.warehouses} />
          </div>

          {/* OPERATIONAL ANALYTICS */}

          <div className="grid min-w-0 gap-6 xl:grid-cols-2">
            <StockAlertsTable
              alerts={data.stockAlerts}
              totalAlerts={data.summary.stockAlerts}
            />

            <RecentMovements movements={data.recentMovements} />
          </div>

          {/* VALUATION NOTE */}

          <footer className="border-t border-slate-200 pt-4">
            <p className="text-xs leading-relaxed text-slate-500">
              Inventory valuation is calculated using current product costs.
              Potential sale value represents estimated retail value, not actual
              sales revenue. Stock alerts include active products in active
              warehouses only.
            </p>
          </footer>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
