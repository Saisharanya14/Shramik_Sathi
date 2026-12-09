import { Icon } from './Icon';

const ALERT_ICON = {
  error: 'alertCircle',
  success: 'checkCircle',
  info: 'info',
};

export function AlertBanner({ type = 'info', message }) {
  if (!message) return null;
  return (
    <div className={`alert alert-${type}`} role="alert">
      <Icon name={ALERT_ICON[type] || 'info'} size={18} />
      <span>{message}</span>
    </div>
  );
}
