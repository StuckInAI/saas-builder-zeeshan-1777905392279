export interface Event {
  id: string;
  title: string;
  description: string;
  created_at: string;
  updated_at?: string;
}

export interface EventFormData {
  title: string;
  description: string;
}
