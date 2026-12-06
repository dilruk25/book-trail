const BookExploreIntro = () => {
  return (
    <section className="w-full bg-[var(--color-background)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[24px] px-[24px] py-[36px] md:gap-[28px] md:px-[40px] md:py-[48px] lg:px-[64px] xl:px-[96px]">
        <p className="text-[12px] leading-[1.55] font-semibold tracking-normal text-[var(--color-accent)]">
          THE BOOKTRAIL COLLECTION
        </p>
        <h1 className="font-serif text-[36px] leading-[1.18] font-normal text-[var(--color-text)] md:text-[48px]">
          Find your next great read.
        </h1>
        <p className="text-[16px] leading-[1.55] font-normal text-[var(--color-muted)]">
          From much-loved classics to unexpected discoveries. Follow your curiosity.
        </p>
      </div>
    </section>
  )
}

export default BookExploreIntro
