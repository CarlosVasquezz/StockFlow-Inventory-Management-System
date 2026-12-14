const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatCurrency = (value) => {
  if (value == null || value === "") return "—";

  const amount = Number(value);

  return Number.isFinite(amount) ? currencyFormatter.format(amount) : "—";
};

export const calculateProfit = (costPrice, salePrice) => {
  const cost = Math.round(Number(costPrice) * 100);
  const sale = Math.round(Number(salePrice) * 100);

  return (sale - cost) / 100;
};

export const calculateMargin = (costPrice, salePrice) => {
  const sale = Number(salePrice);

  if (!Number.isFinite(sale) || sale <= 0) {
    return null;
  }

  const profit = calculateProfit(costPrice, salePrice);

  return (profit / sale) * 100;
};

export const formatPercentage = (value) => {
  if (value == null || !Number.isFinite(value)) {
    return "—";
  }

  return `${value.toFixed(2)}%`;
};

export const formatDate = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};
