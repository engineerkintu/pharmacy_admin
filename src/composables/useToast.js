import { reactive } from 'vue';

const toasts = reactive([]);
let sequence = 0;

export function useToast() {
  function dismiss(id) {
    const index = toasts.findIndex((entry) => entry.id === id);
    if (index >= 0) toasts.splice(index, 1);
  }

  function toast(message, tone = 'success', duration = 4200) {
    const entry = { id: ++sequence, message, tone };
    toasts.push(entry);
    window.setTimeout(() => dismiss(entry.id), duration);
    return entry.id;
  }

  return { toasts, toast, dismiss };
}
