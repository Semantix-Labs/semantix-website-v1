declare interface Window {
  fbq?: (action: 'track', event: string, params?: Record<string, unknown>) => void;
}
