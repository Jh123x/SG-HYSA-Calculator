import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface FakeWorker {
  state: string;
  postMessage: ReturnType<typeof vi.fn>;
  addEventListener: (
    type: string,
    listener: (...args: unknown[]) => void,
  ) => void;
}

interface FakeRegistration {
  waiting: FakeWorker | null;
  installing: FakeWorker | null;
  active: object;
  addEventListener: (
    type: string,
    listener: (...args: unknown[]) => void,
  ) => void;
  updateFoundListeners: Array<() => void>;
}

function makeWorker(state = "installing"): FakeWorker & {
  emitStateChange: () => void;
} {
  let onStateChange: (() => void) | undefined;
  return {
    state,
    postMessage: vi.fn(),
    addEventListener(type, listener) {
      if (type === "statechange") onStateChange = listener as () => void;
    },
    emitStateChange: () => onStateChange?.(),
  };
}

function makeRegistration({
  waiting = null,
  installing = null,
}: {
  waiting?: FakeWorker | null;
  installing?: FakeWorker | null;
} = {}): FakeRegistration {
  const updateFoundListeners: Array<() => void> = [];
  return {
    waiting,
    installing,
    active: {},
    addEventListener(type, listener) {
      if (type === "updatefound") updateFoundListeners.push(listener as () => void);
    },
    updateFoundListeners,
  };
}

function installNavigatorServiceWorker(
  registration: FakeRegistration,
  { controller = {} as object | null } = {},
) {
  const register = vi.fn().mockResolvedValue(registration);
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { register, controller },
  });
  return register;
}

/** Fresh module per test: the registration and listeners are module state. */
async function loadModule() {
  vi.resetModules();
  const mod = await import("./registerServiceWorker");
  const updates = vi.fn();
  mod.onServiceWorkerUpdate(updates);
  return { mod, updates };
}

async function fireLoad() {
  window.dispatchEvent(new Event("load"));
  // Registration is a promise; let its .then run.
  await Promise.resolve();
  await Promise.resolve();
}

beforeEach(() => {
  vi.stubEnv("PROD", true);
});

afterEach(() => {
  Reflect.deleteProperty(navigator, "serviceWorker");
  Reflect.deleteProperty(navigator, "storage");
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("registerServiceWorker", () => {
  it("registers the worker and announces an already-waiting update", async () => {
    const waiting = makeWorker("installed");
    const registration = makeRegistration({ waiting });
    const register = installNavigatorServiceWorker(registration);
    const { mod, updates } = await loadModule();

    mod.registerServiceWorker();
    await fireLoad();

    expect(register).toHaveBeenCalledWith("/sw.js");
    expect(updates).toHaveBeenCalledWith(registration);

    mod.activateServiceWorkerUpdate();
    expect(waiting.postMessage).toHaveBeenCalledWith({
      type: "SKIP_WAITING",
    });
  });

  it("announces a waiting worker discovered through updatefound", async () => {
    const installing = makeWorker("installing");
    const registration = makeRegistration({ installing });
    installNavigatorServiceWorker(registration);
    const { mod, updates } = await loadModule();

    mod.registerServiceWorker();
    await fireLoad();
    expect(updates).not.toHaveBeenCalled();

    registration.waiting = makeWorker("installed");
    registration.updateFoundListeners.forEach((listener) => listener());
    installing.state = "installed";
    installing.emitStateChange();

    expect(updates).toHaveBeenCalledWith(registration);
  });

  it("does not flag the first install as an update", async () => {
    const waiting = makeWorker("installed");
    const registration = makeRegistration({ waiting });
    installNavigatorServiceWorker(registration, { controller: null });
    const { mod, updates } = await loadModule();

    mod.registerServiceWorker();
    await fireLoad();

    expect(updates).not.toHaveBeenCalled();
  });

  it("asks for persistent storage so the offline cache survives", async () => {
    const persist = vi.fn().mockResolvedValue(true);
    Object.defineProperty(navigator, "storage", {
      configurable: true,
      value: { persist },
    });
    installNavigatorServiceWorker(makeRegistration());
    const { mod } = await loadModule();

    mod.registerServiceWorker();
    await fireLoad();

    expect(persist).toHaveBeenCalledTimes(1);
  });
});
