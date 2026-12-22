import { ClerkProvider } from "@clerk/clerk-react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/inter";
import "@fontsource-variable/playfair-display";
import "@fontsource-variable/playfair-display/wght-italic.css";
import App from "./App";
import { CLERK_KEY } from "./lib/config";
import "./styles.css";

const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {CLERK_KEY ? (
      <ClerkProvider
        publishableKey={CLERK_KEY}
        appearance={{ variables: { colorPrimary: "#ff4500", colorBackground: "#0e0e0e", colorText: "#f5eded", colorInputBackground: "#161616", colorInputText: "#f5eded", borderRadius: "12px", fontFamily: "Inter Variable, sans-serif" } }}
      >
        {app}
      </ClerkProvider>
    ) : (
      app
    )}
  </StrictMode>,
);
