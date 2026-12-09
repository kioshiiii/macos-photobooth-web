/** macOS-style dropdown list used by the menu bar and the desktop context menu. */
export default function MenuList({ items, onClose, className = "" }) {
  return (
    <div
      role="menu"
      className={`min-w-[220px] rounded-[10px] bg-[#f4f4f4]/75 p-[5px] text-[13px] text-black/90 shadow-[0_0_0_.5px_rgba(0,0,0,.28),0_10px_30px_rgba(0,0,0,.25)] backdrop-blur-3xl backdrop-saturate-150 animate-menu ${className}`}
    >
      {items.map((it, i) =>
        it.separator ? (
          <div key={i} className="mx-2.5 my-[5px] h-px bg-black/10" />
        ) : (
          <button
            key={i}
            role="menuitem"
            disabled={it.disabled}
            onClick={() => {
              it.onClick?.();
              onClose?.();
            }}
            className={`relative flex h-[22px] w-full items-center whitespace-nowrap rounded-[5px] pl-[22px] pr-3 text-left ${
              it.disabled ? "text-black/30" : "hover:bg-accent hover:text-white"
            } ${it.bold ? "font-semibold" : ""}`}
          >
            {it.checked && (
              <svg className="absolute left-[7px] top-1/2 -translate-y-1/2" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1.5 5.3 4 7.8l4.5-5.6" />
              </svg>
            )}
            <span>{it.label}</span>
            {it.shortcut && (
              <span className={`ml-auto pl-8 ${it.disabled ? "" : "opacity-50"}`}>{it.shortcut}</span>
            )}
          </button>
        )
      )}
    </div>
  );
}
