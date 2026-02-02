import { format } from 'date-fns';

export const formatDate = (date: Date | string): string => {
  return format(new Date(date), 'yyyy-MM-dd');
};

export const formatDateTime = (date: Date | string): string => {
  return format(new Date(date), 'yyyy-MM-dd HH:mm:ss');
};

export const downloadBlob = (blob: Blob, filename: string): void => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const getPowerSourceColor = (source: string): string => {
  console.log('source', source);
  const colors: Record<string, string> = {
    grid: '#3b82f6', // blue
    solar: '#10b981', // green
    battery: '#eab308', // yellow
    generator: '#1f2937', // black/dark gray
  };
  return colors[source] || '#6b7280';
};
