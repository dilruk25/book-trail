import BookCollectionSection from '../features/books/components/BookCollectionSection.tsx'
import BookExploreIntro from '../features/books/components/BookExploreIntro.tsx'
import BookFiltersBar from '../features/books/components/BookFiltersBar.tsx'
import { useBookCatalog } from '../hooks/useBookCatalog.ts'

const BookListPage = () => {
  const {
    items,
    genres,
    totalCatalogCount,
    totalFilteredCount,
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    paginationTokens,
    searchQuery,
    selectedGenre,
    availability,
    sortBy,
    isLoading,
    isError,
    errorMessage,
    isEmpty,
    refetch,
    setSearchQuery,
    setSelectedGenre,
    setAvailability,
    setSortBy,
    setCurrentPage,
    resetFilters,
  } = useBookCatalog()

  return (
    <div className="w-full">
      <BookExploreIntro />
      <BookFiltersBar
        searchQuery={searchQuery}
        selectedGenre={selectedGenre}
        availability={availability}
        sortBy={sortBy}
        genres={genres}
        onSearchChange={setSearchQuery}
        onGenreChange={setSelectedGenre}
        onAvailabilityChange={setAvailability}
        onSortChange={setSortBy}
        onPageReset={() => setCurrentPage(1)}
      />
      <BookCollectionSection
        items={items}
        totalCatalogCount={totalCatalogCount}
        totalFilteredCount={totalFilteredCount}
        currentPage={currentPage}
        totalPages={totalPages}
        startIndex={startIndex}
        endIndex={endIndex}
        paginationTokens={paginationTokens}
        isLoading={isLoading}
        isError={isError}
        isEmpty={isEmpty}
        errorMessage={errorMessage}
        onPageChange={setCurrentPage}
        onRetry={() => {
          void refetch()
        }}
        onResetFilters={resetFilters}
      />
    </div>
  )
}

export default BookListPage
