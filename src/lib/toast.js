import { confirmSound } from './sound';

export const TOAST_EVENT = 'pbs:toast';

export const notify = (text) => {
  confirmSound();
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: text }));
};
