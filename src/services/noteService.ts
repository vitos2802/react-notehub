import axios, { type AxiosRequestConfig } from 'axios';
import { type Note, type NoteFormValues } from '../types/note';

const TOKEN = import.meta.env.VITE_NOTEHUB_TOKEN;

const API_URL = 'https://notehub-public.goit.study/api/notes';

const getAuthHeaders = () => {
  return {
    Authorization: `Bearer ${TOKEN}`,
  };
};

// Загальна функція для обробки помилок
const handleAxiosError = (error: unknown, message: string): never => {
  if (axios.isAxiosError(error)) {
    console.error(`Axios error ${message}:`, error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    } else if (error.request) {
      console.error('No response received:', error.request);
    }
  } else {
    console.error('Unexpected error:', error);
  }
  throw error; // Повторно викидаємо помилку, щоб її міг обробити виклик
};

interface NotesResponse {
  notes: Note[];
  totalPages: number;
}

export async function fetchNotes(
  page: number,
  query?: string
): Promise<NotesResponse> {
  const axiosConfig: AxiosRequestConfig = {
    headers: getAuthHeaders(),
    params: {
      page,
    },
  };
  if (query) {
    axiosConfig.params.search = query;
  }
  try {
    const response = await axios.get<NotesResponse>(API_URL, axiosConfig);
    return response.data;
  } catch (error) {
    return handleAxiosError(error, 'fetching notes');
  }
}

export async function createNote(note: NoteFormValues): Promise<Note> {
  try {
    const response = await axios.post<Note>(API_URL, note, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    return handleAxiosError(error, 'creating note');
  }
}

export async function deleteNote(id: string): Promise<Note> {
  try {
    const response = await axios.delete(`${API_URL}/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    return handleAxiosError(error, 'deleting note');
  }
}

export async function updateNote(
  id: string,
  note: NoteFormValues
): Promise<Note> {
  try {
    const response = await axios.patch<Note>(`${API_URL}/${id}`, note, {
      headers: getAuthHeaders(),
    });
    return response.data;
  } catch (error) {
    return handleAxiosError(error, 'updating note');
  }
}
