# BookShelf

Aplikacja do prowadzenia domowej biblioteczki. Każdy użytkownik ma konto, własne regały i książki. Książkę można dodać, przenieść na inny regał, ustawić stronę, status i ocenę.

## Uruchomienie

Wymagany Docker:

```bash
cp .env.example .env
docker compose up --build
```

Adresy po uruchomieniu:

- Aplikacja: http://localhost:8080
- API: http://localhost:3000/api
- Dokumentacja API: http://localhost:3000/api/docs
- Adminer (podgląd bazy): http://localhost:8081 — serwer `db`, baza `bookshelf`, użytkownik `bookshelf`, hasło `bookshelf`

Zatrzymanie: `docker compose down`.

Lokalnie, bez Dockera (wymaga działającego PostgreSQL 16):

```bash
cd backend && npm install && npx prisma generate && npx prisma migrate deploy && npm run dev
cd frontend && npm install && npm run dev
```

Frontend jest wtedy pod http://127.0.0.1:5173.

## Funkcje

- Rejestracja e-mail i hasło (powtórzenie hasła, min. 8 znaków), logowanie tokenem JWT.
- Regały: tworzenie, zmiana nazwy, usuwanie pustych regałów. Niepusty regał nie da się usunąć.
- Książki: dodawanie (tytuł, autor, liczba stron, regał, opcjonalny adres okładki), edycja, usuwanie.
- Status ustawia się sam, z liczby przeczytanych stron: 0 = „Chcę przeczytać”, część = „Czytam”, całość = „Przeczytane”.
- Ocena 1–5 w gwiazdkach.
- Przeciąganie książki między regałami.
- Sekcja „Teraz czytasz” z paskami postępu, max. 3 kafelki w rzędzie.
- Listy w API mają paginację (limit domyślnie 20, max. 100).

## Testy

```bash
cd backend && npm test          # testy jednostkowe
cd backend && npm run test:e2e  # testy API, wymaga działającej bazy
```

## Struktura

```
backend/            API w NestJS, schema i migracja Prisma
frontend/src/       Aplikacja React (strony, komponenty, klient API)
docker-compose.yml  db :5432, backend :3000, frontend :8080, adminer :8081
```
