// src/App.jsx
import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import DashboardPage from "./pages/DashboardPage";
import TransactionsPage from "./pages/TransactionsPage";
import CategoriesPage from "./pages/CategoriesPage";
import BudgetPage from "./pages/BudgetPage";
import SavingsGoalsPage from "./pages/SavingsGoalsPage";
import ReportPage from "./pages/ReportPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { FinanceProvider } from "./context/FinanceContext";

function AuthenticatedApp() {
  const { logout } = useAuth();
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusedCategory, setFocusedCategory] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [searchToken, setSearchToken] = useState(0);

  function goToPage(page) {
    setFocusedCategory(null);
    setSearchText("");
    setActivePage(page);
  }

  function openCategory(category) {
    setFocusedCategory(category);
    setSearchText("");
    setActivePage("transactions");
  }

  function handleGlobalSearch(text) {
    setFocusedCategory(null);
    setSearchText(text);
    setSearchToken((t) => t + 1);
    setActivePage("transactions");
  }

  return (

    <FinanceProvider>
      <div className="app-shell">
        <Sidebar
          activePage={activePage}
          setActivePage={goToPage}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
          onLogout={logout}
        />
        <main className="app-main">
          <Topbar onNavigate={goToPage} onSearch={handleGlobalSearch} />

          {activePage === "dashboard" && <DashboardPage onNavigate={goToPage} />}
          {activePage === "transactions" && (
            <TransactionsPage key={`txn-${focusedCategory?.id || "all"}-${searchToken}`} focusedCategory={focusedCategory} initialSearch={searchText} />
          )}

          {activePage === "income" && <TransactionsPage key="income" lockedType="CREDIT" />}
          {activePage === "expenses" && <TransactionsPage key="expenses" lockedType="DEBIT" />}
          {activePage === "categories" && <CategoriesPage onOpenCategory={openCategory} />}
          {activePage === "budget" && <BudgetPage />}
          {activePage === "goals" && <SavingsGoalsPage />}
          {activePage === "reports" && <ReportPage />}
          {activePage === "profile" && <ProfilePage onNavigate={goToPage} />}
          {activePage === "settings" && <SettingsPage />}
        </main>
      </div>
    </FinanceProvider>
  );
}

function AuthGate() {
  const { isAuthenticated } = useAuth();
  const [authView, setAuthView] = useState("register");
  if (isAuthenticated) return <AuthenticatedApp />;
  if (authView === "login") return <LoginPage onSwitchToRegister={() => setAuthView("register")} />;
  return <RegisterPage onSwitchToLogin={() => setAuthView("login")} onRegisterSuccess={() => setAuthView("login")} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}