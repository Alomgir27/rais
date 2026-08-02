export default function ShopLoading() {
  return (
    <div className="container-rais section-y">
      <div className="mb-10 h-8 w-48 animate-pulse bg-bone" />
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[3/4] animate-pulse bg-bone" />
            <div className="h-3 w-2/3 animate-pulse bg-bone" />
            <div className="h-3 w-1/3 animate-pulse bg-bone" />
          </div>
        ))}
      </div>
    </div>
  );
}
