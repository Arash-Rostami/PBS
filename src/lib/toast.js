export const TOAST_EVENT = 'pbs:toast';

export const notify = (text) => window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: text }));
