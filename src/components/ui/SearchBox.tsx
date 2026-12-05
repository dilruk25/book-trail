const SearchBox = () => {
  return (
    <form className="mx-auto max-w-md" role="search">
      <label htmlFor="search" className="sr-only">
        Search books
      </label>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 inset-s-0 flex items-center ps-3">
          <svg
            className="h-4 w-4 text-gray-500"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="2"
              d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
            />
          </svg>
        </div>
        <input
          type="search"
          id="search"
          aria-label="Search books"
          className="block w-full rounded-lg border border-gray-300 bg-white p-3 ps-9 text-sm text-gray-900 shadow-xs placeholder:text-gray-500 focus:border-amber-700 focus:ring-2 focus:ring-amber-700/20 focus:outline-none"
          placeholder="Search"
          required
        />
        <button
          type="submit"
          className="absolute inset-e-1.5 bottom-1.5 box-border rounded bg-amber-700 px-3 py-1.5 text-xs leading-5 font-medium text-white shadow-xs hover:bg-amber-800 focus:ring-4 focus:ring-amber-700/30 focus:outline-none"
        >
          Search
        </button>
      </div>
    </form>
  )
}

export default SearchBox
