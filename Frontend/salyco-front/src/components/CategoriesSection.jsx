import CategoryGrid from "./CategoryGrid";

export default function CategoriesSection() {
  return (
    <section dir="rtl" className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6 lg:pt-12">
      <h2 className="mb-4 font-persian text-xl font-bold text-brand-navy md:text-2xl">
        دسته‌بندی محصولات
      </h2>
      <CategoryGrid />
    </section>
  );
}
