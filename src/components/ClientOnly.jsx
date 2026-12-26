import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

const ClientOnly = ({ children, fallback = null }) => useSyncExternalStore(subscribe, () => true, () => false) ? children : fallback;

const useSecure = () => useSyncExternalStore(subscribe, () => window.location.protocol === "https:", () => false);

export { ClientOnly, useSecure };
