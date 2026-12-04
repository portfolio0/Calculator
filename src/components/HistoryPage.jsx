import { formatDisplayExpression, formatTimestamp } from "../utils/formatters";

const HistoryPage = ({
  history,
  onSelectEntry,
  onDeleteEntry,
  onClearHistory,
}) => {
  return (
    <section
      aria-label="Calculation history"
      className="flex h-[404px] flex-col"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-700">
          Recent calculations
        </h2>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            Clear all
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 text-center">
          <p className="text-sm font-medium text-slate-700">
            No calculations yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Evaluate an expression with = to save it here.
          </p>
        </div>
      ) : (
        <ul className="flex-1 space-y-2 overflow-y-auto pr-1">
          {history.map((entry) => {
            const displayExpr = formatDisplayExpression(entry.expression);
            const timeLabel = formatTimestamp(entry.timestamp);

            return (
              <li
                key={entry.id}
                className="flex items-stretch gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 transition-colors hover:border-slate-300"
              >
                <button
                  type="button"
                  onClick={() => onSelectEntry(entry)}
                  aria-label={`Use ${displayExpr} equals ${entry.result}`}
                  className="min-w-0 flex-1 cursor-pointer rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                    <span className="truncate font-mono">{displayExpr}</span>
                    {timeLabel && (
                      <span className="shrink-0 text-[11px] text-slate-500">
                        {timeLabel}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-lg font-semibold text-slate-900 tabular-nums">
                    = {entry.result}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  aria-label={`Delete ${displayExpr}`}
                  className="flex w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-sm font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default HistoryPage;
