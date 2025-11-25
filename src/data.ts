import { TechItem } from './types';

export async function loadData(): Promise<TechItem[]> {
  const response = await fetch('/data.json');
  return response.json();
}

export async function saveData(data: TechItem[]): Promise<void> {
  await fetch('/api/save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}
