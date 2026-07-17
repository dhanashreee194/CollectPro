import { ErrorBoundary } from "./app/ErrorBoundary";
import AppRouter from "./app/router/AppRouter";
import { ThemeProvider } from "./features/theme/ThemeProvider";
import { AppToaster } from "./components/ui/Toast";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AppRouter />
        <AppToaster />
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
