import { useCallback, useEffect, useReducer, useState } from "react";
import Calculator from "./components/Calculator";
import ErrorBoundary from "./components/ErrorBoundary";
import HistoryPage from "./components/HistoryPage";
import { INITIAL_STATE, calculatorReducer } from "./utils/calculatorState";
import {
  MAX_HISTORY_ITEMS,
  generateEntryId,
  loadHistory,
  saveHistory,
} from "./utils/historyStorage";

const createInitialAppState = () => ({
  calc: INITIAL_STATE,
  history: loadHistory(),
});

const appReducer = (state, action) => {
  switch (action.type) {
    case "DELETE_HISTORY_ENTRY":
      return {
        ...state,
        history: state.history.filter((item) => item.id !== action.id),
      };
    case "CLEAR_HISTORY":
      return {
        ...state,
        history: [],
      };
    default: {
      const nextCalc = calculatorReducer(state.calc, action);
      if (
        action.type === "EVALUATE" &&
        !state.calc.justEvaluated &&
        nextCalc.justEvaluated &&
        nextCalc.result &&
        !nextCalc.error
      ) {
        const entry = {
          id: action.meta.id,
          expression: nextCalc.expression,
          result: nextCalc.result,
          timestamp: action.meta.timestamp,
        };
        return {
          calc: nextCalc,
          history: [entry, ...state.history].slice(0, MAX_HISTORY_ITEMS),
        };
      }
      return { ...state, calc: nextCalc };
    }
  }
};

function App() {
  const [activePage, setActivePage] = useState("calculator");
  const [appState, rawDispatch] = useReducer(
    appReducer,
    null,
    createInitialAppState
  );

  useEffect(() => {
    saveHistory(appState.history);
  }, [appState.history]);

  const dispatch = useCallback((action) => {
    if (action.type === "EVALUATE") {
      rawDispatch({
        ...action,
        meta: {
          id: generateEntryId(),
          timestamp: new Date().toISOString(),
        },
      });
      return;
    }

    rawDispatch(action);
  }, []);

  const handleSelectEntry = (entry) => {
    rawDispatch({
      type: "LOAD_ENTRY",
      expression: entry.expression,
      result: entry.result,
    });
    setActivePage("calculator");
  };

  const handleDeleteEntry = (id) => {
    rawDispatch({ type: "DELETE_HISTORY_ENTRY", id });
  };

  const handleClearHistory = () => {
    rawDispatch({ type: "CLEAR_HISTORY" });
  };

  return (
    <main className="flex min-h-screen min-h-dvh w-full items-center justify-center bg-slate-100 p-4">
      <ErrorBoundary>
        <div className="w-full max-w-[360px] rounded-3xl border border-slate-200 bg-white p-5 shadow-xl">
          <header className="mb-4 flex items-center justify-between gap-2">
            <h1 className="text-base font-semibold tracking-tight text-slate-900">
              Calculator
            </h1>
            <nav
              aria-label="Primary"
              className="flex rounded-xl bg-slate-100 p-1"
            >
              <button
                type="button"
                aria-current={activePage === "calculator" ? "page" : undefined}
                onClick={() => setActivePage("calculator")}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  activePage === "calculator"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Calculator
              </button>
              <button
                type="button"
                aria-current={activePage === "history" ? "page" : undefined}
                onClick={() => setActivePage("history")}
                className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  activePage === "history"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                History
                {appState.history.length > 0
                  ? ` (${appState.history.length})`
                  : ""}
              </button>
            </nav>
          </header>

          {activePage === "calculator" ? (
            <Calculator
              state={appState.calc}
              dispatch={dispatch}
              isActive={activePage === "calculator"}
            />
          ) : (
            <HistoryPage
              history={appState.history}
              onSelectEntry={handleSelectEntry}
              onDeleteEntry={handleDeleteEntry}
              onClearHistory={handleClearHistory}
            />
          )}
        </div>
      </ErrorBoundary>
    </main>
  );
}

export default App;
