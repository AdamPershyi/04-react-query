import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchMovies } from '../../services/movieService';
import type { Movie } from '../../types/movie';
import SearchBar from '../SearchBar/SearchBar';
import MovieGrid from '../MovieGrid/MovieGrid';
import Loader from '../Loader/Loader';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import css from './App.module.css';

// 🔥 Спеціальний імпорт для react-paginate у Vite 8+
import ReactPaginateModule from 'react-paginate';
import type { ReactPaginateProps } from 'react-paginate';
import type { ComponentType } from 'react';

type ModuleWithDefault<T> = { default: T };

const ReactPaginate = (
  ReactPaginateModule as unknown as ModuleWithDefault<ComponentType<ReactPaginateProps>>
).default;

const App = () => {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ['movies', query, page],
    queryFn: () => fetchMovies(query, page),
    enabled: !!query.trim(),
  });

  const movies: Movie[] = data?.results || [];
  const totalPages = data?.total_pages || 0;

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    setPage(1); // ← скидаємо на першу сторінку при новому пошуку
  };

  // 🔥 Обробник зміни сторінки
  const handlePageChange = ({ selected }: { selected: number }) => {
    setPage(selected + 1); // ← react-paginate рахує з 0, а API з 1
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={css.app}>
      <SearchBar onSearch={handleSearch} />
      
      <main className={css.main}>
        {(isLoading || isFetching) && <Loader />}
        
        {isError && (
          <ErrorMessage message={error instanceof Error ? error.message : 'Failed to fetch movies'} />
        )}
        
        {!isLoading && !isError && query && movies.length === 0 && (
          <p className={css.noResults}>No movies found for "{query}"</p>
        )}
        
        {!isLoading && !isError && movies.length > 0 && (
          <>
            <MovieGrid movies={movies} />
            
            {/* 🔥 ПАГІНАЦІЯ - показуємо тільки якщо сторінок > 1 */}
            {totalPages > 1 && (
              <ReactPaginate
                pageCount={totalPages}
                pageRangeDisplayed={5}
                marginPagesDisplayed={1}
                onPageChange={handlePageChange}
                forcePage={page - 1}
                containerClassName={css.pagination}
                activeClassName={css.active}
                nextLabel="→"
                previousLabel="←"
              />
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default App;