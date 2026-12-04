export const formatDisplayExpression = (expr) =>
  String(expr ?? "")
    .replace(/\*/g, "×")
    .replace(/\//g, "÷");

export const formatTimestamp = (isoString) => {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return "";
    }
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "";
  }
};
