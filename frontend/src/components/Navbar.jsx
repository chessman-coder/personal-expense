
const navigationItems = [
  "Home",
  "Add Expense",
  "Transactions",
  "Analytics",
  "Budget",
];

function Navbar({ activePage, onNavigate }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#e5eadd] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#35483c]">
            Spendly<span className="text-[#91a985]">.</span>
          </h1>
          <p className="text-xs text-[#858f82]">
            Your spending, understood.
          </p>
        </div>

        <nav className="hidden items-center gap-2 md:flex">
          {navigationItems.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onNavigate(item)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                activePage === item
                  ? "bg-[#91a985] text-white"
                  : "text-[#687568] hover:bg-[#f2f5ec]"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
      </div>

      {/* Mobile navigation */}
      <nav className="flex gap-2 overflow-x-auto px-5 pb-3 md:hidden">
        {navigationItems.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onNavigate(item)}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium ${
              activePage === item
                ? "bg-[#91a985] text-white"
                : "bg-[#f2f5ec] text-[#687568]"
            }`}
          >
            {item}
          </button>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;
