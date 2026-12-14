# BookShelf

BookShelf to prosta aplikacja webowa do prowadzenia domowej biblioteczki. Zamiast trzymać listę przeczytanych książek w głowie albo w osobnym pliku, można założyć tu regały i odkładać na nie książki znalezione w Open Library.

Projekt powstał na przedmiot Programowanie Aplikacji Webowych. Na razie repozytorium zawiera tylko szkielet folderów i puste pliki — właściwy kod jest dopiero do napisania. Opis poniżej dotyczy docelowej wersji aplikacji, zgodnej z planem projektu.

Autorem jest Sebastian Kloc (3 EF-DI). Repozytorium: https://github.com/bagnohash/bookshelf

## Co ma umieć aplikacja

- wyszukiwać książki i autorów w Open Library (jest też miejsce na Google Books — głównie do szukania po ISBN),
- tworzyć regały i dodawać na nie książki,
- prowadzić dla każdej książki status czytania (*chcę przeczytać / czytam / przeczytana*), ocenę od 1 do 5 i datę ukończenia,
- przeglądać listy z paginacją, zarówno po stronie backendu, jak i w interfejsie,
- obsługiwać błędy walidacji w jednym, przewidywalnym formacie.

Nie ma tu pełnego logowania. Użytkownika wybiera się z listy — do celów przedmiotowych wystarczyło. Własny backend jest dodatkowo zabezpieczony nagłówkiem `X-API-Key`, którego klucz trzymamy w pliku `.env`.

## Technologie

- **Baza danych:** PostgreSQL 16
- **Backend:** Node.js, NestJS, Prisma, class-validator, Swagger (`@nestjs/swagger`)
- **Frontend:** React, Vite, TypeScript, React-Bootstrap, React Hook Form, Zod, Axios
- **Inne:** Docker, docker-compose, Jest + supertest

Cały projekt jest napisany w TypeScriptie.

## Jak uruchomić

Wymagany jest Docker z docker-compose. Gdy backend i frontend będą już gotowe, uruchomienie ma wyglądać tak:

```bash
cp .env.example .env
docker compose up --build
```

Po postawieniu kontenerów:

- interfejs: http://localhost:8080
- dokumentacja API (Swagger): http://localhost:3000/api/docs
- Adminer do podglądu bazy: http://localhost:8081 (opcjonalny)

Dane konfiguracyjne — przede wszystkim adres bazy, klucz API do backendu oraz klucz do Google Books — trzymamy w pliku `.env`. Plik `.env.example` jest do pobrania wzorem, prawdziwego `.env` nie wrzucamy do repozytorium (jest w `.gitignore`).

Backend startuje dopiero, gdy baza zgłosi gotowość (`depends_on` z `service_healthy`), a migracje Prisma wykonują się przy starcie kontenera.

## Struktura repozytorium

```
.
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── Dockerfile
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── users/
│   │   ├── shelves/
│   │   ├── books/
│   │   └── common/
│   │       ├── filters/    # AllExceptionsFilter
│   │       └── guards/     # guard sprawdzający X-API-Key
│   └── test/
└── frontend/
    ├── Dockerfile
    ├── public/
    └── src/
        ├── api/
        ├── components/
        └── pages/
```

W `frontend/src/api` mają się znaleźć wywołania do Open Library, Google Books oraz naszego backendu. W `pages` — widoki: wyszukiwarka książek, szczegóły książki/autora, moje regały, książki na regale i wybór użytkownika.

## Model danych

Trzy tabele połączone relacjami jeden-do-wielu: użytkownik ma wiele regałów, a regał — wiele książek.

**User:** `id` (uuid), `email` (unikalny), `username` (3–50 znaków), `createdAt`.

**Shelf:** `id`, `name`, `description`, `isPublic`, `userId` (klucz obcy do User), `createdAt`.

**Book:** `id`, `externalId` (identyfikator z Open Library), `title`, `author`, `coverUrl`, `pages` (min. 1), `rating` (1–5), `status` (`want_to_read` / `reading` / `read`), `finishedAt`, `shelfId` (klucz obcy do Shelf), `addedAt`.

## API backendu

Podstawowe ścieżki:

- `/users`, `/users/:id` — CRUD użytkowników,
- `/users/:id/shelves`, `/shelves/:id/books` — endpointy relacji,
- `/shelves`, `/shelves/:id` — CRUD regałów,
- `/books`, `/books/:id` — CRUD książek.

Listy (`GET /users`, `/shelves`, `/books`) przyjmują `limit` (domyślnie 20, maksymalnie 100) i `offset`. Odpowiedź wygląda tak:

```json
{
  "data": [],
  "total": 0,
  "count": 0,
  "offset": 0,
  "limit": 20
}
```

Jeśli coś pójdzie nie tak, backend zwraca błąd w jednym formacie:

```json
{
  "statusCode": 404,
  "error": "Not Found",
  "message": "…",
  "path": "/books/…",
  "timestamp": "…"
}
```

Obsługiwane są m.in. kody 400 (złe dane), 404 (nie znaleziono), 409 (duplikat e-maila) i 500 (błąd serwera). Szczegóły endpointów i pól DTO opisuje Swagger.

## Frontend

Interfejs ma działać na telefonie i na komputerze, więc siatkę książek rozwiązujemy komponentami React-Bootstrap (`Container`, `Row`, `Col`). Formularze obsługuje React Hook Form, a schematy walidacji trzymamy w Zod — np. wyszukiwarka wymaga co najmniej 2 znaków, a ISBN musi mieć 10 albo 13 cyfr.

Przy okazji jest kilka drobiazgów dostępności, o które łatwo zapomnieć: etykiety pól powiązane z `htmlFor`, komunikaty błędów podpięte przez `aria-describedby` oraz widoczny focus w oknach modalnych.

## Testy

Plan zakłada testy jednostkowe serwisów w Jeście (głównie logika paginacji oraz tworzenie/usuwanie encji) i jeden test e2e napisany supertestem — sprawdza on `GET /books`: domyślny limit, limit maksymalny 100 oraz poprawność pól `total`, `count`, `offset`, `limit` w odpowiedzi. Responsywność widoków zweryfikuję ręcznie na szerokości mobilnej i desktopowej.
