import { useId, useState, type KeyboardEvent } from "react";
import type { Place } from "../api/types";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePlaceSearch } from "../hooks/queries";

interface Props {
  onSelect: (place: Place) => void;
}

/** Accessible combobox (WAI-ARIA pattern) with debounced, cancellable search. */
export function SearchBox({ onSelect }: Props) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const debounced = useDebouncedValue(text, 300);
  const listId = useId();

  const { data: places = [], isFetching, isError, error } = usePlaceSearch(debounced);
  const ready = debounced.trim().length >= 2;
  const showList = open && ready;

  const choose = (place: Place) => {
    onSelect(place);
    setText("");
    setOpen(false);
    setActive(-1);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!showList || places.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % places.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? places.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(places[active >= 0 ? active : 0]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="search">
      <label htmlFor={`${listId}-input`} className="visually-hidden">
        Search for a city
      </label>
      <svg className="search-glyph" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <line x1="16.5" y1="16.5" x2="21" y2="21" />
      </svg>
      <input
        id={`${listId}-input`}
        type="search"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        placeholder="Search a city…"
        autoComplete="off"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={onKeyDown}
      />
      {isFetching && ready && <span className="spinner search-spinner" aria-label="Searching" />}

      {showList && (
        <ul id={listId} role="listbox" className="search-results">
          {isError ? (
            <li className="search-note" role="alert">
              {error.message}
            </li>
          ) : places.length === 0 && !isFetching ? (
            <li className="search-note">No places match “{debounced.trim()}”.</li>
          ) : (
            places.map((p, i) => (
              <li
                key={p.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={i === active ? "active" : undefined}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(p)}
                onMouseEnter={() => setActive(i)}
              >
                <span className="result-name">{p.name}</span>
                <span className="result-region">{p.region}</span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
