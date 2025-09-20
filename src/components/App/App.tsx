import css from './App.module.css';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchNotes,
  createNote,
  deleteNote,
  updateNote,
} from '../../services/noteService';
import SearchBox from '../SearchBox/SearchBox';
import ReactPaginate from 'react-paginate';
import NoteList from '../NoteList/NoteList';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';
import { type Note, type NoteFormValues } from '../../types/note';
import type { FormikHelpers } from 'formik';

function App() {
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNote, setSelectedNote] = useState<null | Note>(null);

  // Використання react-query для отримання нотаток
  const { data, error, isLoading } = useQuery({
    queryKey: ['notes', currentPage, searchQuery],
    queryFn: () => fetchNotes(currentPage, searchQuery),
  });

  const queryClient = useQueryClient();

  const createNoteMutation = useMutation({
    mutationFn: (newNote: NoteFormValues) => createNote(newNote),
    onSuccess: () => {
      // Оновлення кешу після успішного створення нотатки
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      closeModal();
    },
  });

  const updateNoteMutation = useMutation({
    mutationFn: (note: { id: string; data: NoteFormValues }) =>
      updateNote(note.id, note.data),
    onSuccess: () => {
      // Оновлення кешу після успішного оновлення нотатки
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      closeModal();
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: (id: string) => deleteNote(id),
    onSuccess: () => {
      // Оновлення кешу після успішного видалення нотатки
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  const handleCreateOrEditNote = (
    values: NoteFormValues,
    actions: FormikHelpers<NoteFormValues>
  ) => {
    if (selectedNote) {
      updateNoteMutation.mutate({ id: selectedNote.id, data: values });

      setSelectedNote(null);
    } else {
      createNoteMutation.mutate(values);
    }
    actions.resetForm();
  };

  const handleDeleteNote = (id: string) => {
    deleteNoteMutation.mutate(id);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page on new search
  };

  const openModal = (note?: Note) => {
    setSelectedNote(note || null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedNote(null);
    setIsModalOpen(false);
  };

  const notes = data?.notes;
  const totalPages = data?.totalPages || 0;
  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onSearch={handleSearch} />
        {totalPages > 1 && (
          <ReactPaginate
            previousLabel={'<'}
            nextLabel={'>'}
            breakLabel={'...'}
            pageCount={totalPages}
            marginPagesDisplayed={1}
            pageRangeDisplayed={4}
            onPageChange={({ selected }) => setCurrentPage(selected + 1)}
            forcePage={currentPage - 1}
            containerClassName={css.pagination}
            activeClassName={css.active}
          />
        )}
        <button
          className={css.button}
          onClick={() => openModal()}
          disabled={isLoading}
        >
          Create note +
        </button>
      </header>
      {!isLoading && notes && notes.length > 0 && (
        <NoteList
          notes={notes || []}
          onDelete={handleDeleteNote}
          onEdit={id => {
            const note = notes.find(n => n.id === id);
            if (note) openModal(note);
          }}
        />
      )}
      {isLoading && <p>Loading...</p>}
      {error && <p>Error loading notes</p>}
      {isModalOpen && (
        <Modal onClose={closeModal}>
          {
            <NoteForm
              onCancel={closeModal}
              onSubmit={handleCreateOrEditNote}
              initialValues={
                selectedNote
                  ? {
                      title: selectedNote.title,
                      content: selectedNote.content,
                      tag: selectedNote.tag,
                    }
                  : undefined
              }
            />
          }
        </Modal>
      )}
    </div>
  );
}

export default App;
