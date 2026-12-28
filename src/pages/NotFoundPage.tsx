import { Link } from 'react-router'
import { getButtonClasses } from '../components/ui/buttonStyles.ts'

const NotFoundPage = () => {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto flex w-full max-w-[640px] flex-col items-start gap-[16px] rounded-[16px] border border-[var(--color-border)] bg-[var(--color-surface)] p-[28px] shadow-xs md:my-[24px] md:p-[40px]"
    >
      <h1
        id="not-found-heading"
        className="font-serif text-[32px] leading-[1.2] font-normal text-[var(--color-text)] md:text-[42px]"
      >
        404 - Page Not Found
      </h1>

      <p className="text-[15px] leading-[1.6] text-[var(--color-muted)] md:text-[16px]">
        The page you are looking for does not exist or may have moved.
      </p>

      <div className="flex w-full flex-col gap-[12px] pt-[8px] sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
        <Link to="/" className={getButtonClasses('primary', 'w-full sm:w-auto')}>
          Back to home
        </Link>

        <Link to="/books" className={getButtonClasses('secondary', 'w-full sm:w-auto')}>
          Explore books
        </Link>
      </div>
    </section>
  )
}

export default NotFoundPage
