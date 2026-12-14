import { userNameFromEmail } from '../utils';
import type { User } from '../types';

interface Props {
  user: User;
  onAddBook: () => void;
  onLogout: () => void;
}

export default function Header({ user, onAddBook, onLogout }: Props) {
  const name = userNameFromEmail(user.email);
  const initial = name.charAt(0).toUpperCase() || '?';
  return (
    <header className="top">
      <div className="top-in">
        <div className="wordmark">BookShelf</div>
        <nav className="main" aria-label="Nawigacja główna">
          <a className="navlink" href="#" aria-current="page" onClick={(e) => e.preventDefault()}>
            Moja półka
          </a>
          <a
            className="navlink"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onAddBook();
            }}
          >
            Szukaj książek
          </a>
        </nav>
        <span className="top-user">
          <span className="top-avatar" aria-hidden="true">
            {initial}
          </span>
          {name}
          <button type="button" className="text-link" onClick={onLogout} style={{ marginLeft: 8 }}>
            Wyloguj
          </button>
        </span>
      </div>
    </header>
  );
}
