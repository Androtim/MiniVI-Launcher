import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { TranslationProvider } from "./i18n";
import { StartupUpdaterWindow } from "./components/UpdaterSplash";
import "./styles/theme.css";

const params = new URLSearchParams(window.location.search);
const isUpdaterWindow = params.get("window") === "updater";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <TranslationProvider>
      {isUpdaterWindow ? <StartupUpdaterWindow /> : <App />}
    </TranslationProvider>
  </React.StrictMode>
);
