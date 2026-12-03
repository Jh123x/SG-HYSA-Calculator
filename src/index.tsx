import { StrictMode } from "react";
import { createRoot, type Container } from "react-dom/client";
import { App } from "./App";
import { MobileProvider } from "./hooks/useMobile";
import { AdFreeProvider } from "./ads/AdFreeProvider";
import { AdsBootstrap } from "./ads/AdsBootstrap";

const rootElem = document.getElementById("root");
const root = createRoot(rootElem as Container);
root.render(
  <StrictMode>
    <MobileProvider>
      <AdFreeProvider>
        <AdsBootstrap />
        <App />
      </AdFreeProvider>
    </MobileProvider>
  </StrictMode>,
);
