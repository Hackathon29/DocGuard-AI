import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { I18nextProvider } from "react-i18next";
import { AnimatePresence } from "framer-motion";
import "@/i18n/index";
import i18n from "@/i18n/index";
import { Header } from "@/components/Header";
import Landing from "@/pages/Landing";
import Upload from "@/pages/Upload";
import Result from "@/pages/Result";
import Compare from "@/pages/Compare";
import History from "@/pages/History";
import Demo from "@/pages/Demo";
import Report from "@/pages/Report";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/upload" component={Upload} />
      <Route path="/result/:id" component={Result} />
      <Route path="/compare" component={Compare} />
      <Route path="/history" component={History} />
      <Route path="/demo" component={Demo} />
      <Route path="/report/:id" component={Report} />
      <Route component={NotFound} />
    </Switch>
  );
}

function LayoutWithHeader() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1">
        <AppRouter />
      </main>
      <footer className="border-t border-border bg-card py-6 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          DocGuard AI — Forensic Document Verification Platform
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider attribute="class" defaultTheme="light" storageKey="docguard_theme">
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <LayoutWithHeader />
          </WouterRouter>
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}

export default App;
