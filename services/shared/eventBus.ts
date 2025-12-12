export type Event = { type: string; payload: any };
type Listener = (event: Event) => void;

const listeners: Listener[] = [];

export function publish(event: Event): void {
  listeners.forEach((l) => l(event));
}

export function subscribe(listener: Listener): void {
  listeners.push(listener);
}



