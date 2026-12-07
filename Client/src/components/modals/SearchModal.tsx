import SearchBar from "../ui/SearchBar";

export function SearchModal() {
  return (
    <div className="p-6">
      <SearchBar
        className="shadow-md shadow-black/30 focus:ring-offset-2 
        focus:ring-offset-brand-hover/25 focus:ring-4 focus:ring-layout-raised/50"
        size="lg"
        placeholder="Search for anything ..."
        id="global-search"
        value=""
        onChange={function () {}}
      />
    </div>
  );
}
