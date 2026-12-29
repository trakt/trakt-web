export type SyncLoadErrorProps = {
  message?: string;
  variant?: 'card' | 'plain';
  onRetry?: () => void;
};
