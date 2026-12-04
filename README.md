# Movie Catalog

Movie Catalog — Node.js, Express және MongoDB негізіндегі фильмдер каталогы. Жоба фильмдерді, жанрларды, актерлерді, режиссерлерді, пікірлерді және пайдаланушыларды басқаруға арналған REST API мен заманауи, responsive EJS веб-интерфейсін біріктіреді.

## Мүмкіндіктер

- MongoDB деректерін Mongoose модельдерімен сақтау және валидациялау.
- Фильмдер, жанрлар, актерлер, режиссерлер және пікірлерге арналған JSON API.
- Фильмдер каталогын XML форматында экспорттау.
- EJS арқылы премиум стильдегі каталог, фильм ақпараты, тіркелу/кіру, профиль және әкімші беттері.
- Каталогтағы іздеу, жанр/жыл сүзгілері, рейтинг бойынша сұрыптау, watchlist және пікірлер.
- bcrypt арқылы құпиясөз хэштеу, JWT аутентификациясы және User/Admin рөлдері.
- TMDB арқылы сыртқы фильм деректерін алу.
- Swagger UI және OpenAPI құжаттамасы.
- Орталықтандырылған қате өңдеу және auth маршруттарына rate limit.

## Технологиялар

- Node.js, Express 5
- MongoDB, Mongoose
- EJS, HTML, CSS
- bcrypt, JSON Web Token
- Swagger UI, OpenAPI 3
- Postman Collection
- `node:test` және Supertest

## Жоба құрылымы

```text
movie-catalog/
├── config/                 # MongoDB қосылымы
├── controllers/            # HTTP сұраныстарын өңдеу
├── docs/                   # OpenAPI және Postman файлдары, есептер
├── middleware/             # JWT, RBAC, rate limit, қате өңдеу
├── models/                 # Mongoose модельдері
├── public/css/             # Responsive дизайн стильдері
├── public/js/              # Веб-интерфейс әрекеттері
├── routes/                 # API және веб маршруттары
├── scripts/                # Әкімші рөлін қауіпсіз беру және демо деректерін қосу
├── services/               # TMDB сыртқы API клиенті
├── tests/                  # Unit және интеграциялық тесттер
├── views/                  # EJS беттері
├── .env.example
├── package.json
└── server.js
```

## Орнату және іске қосу

Алдын ала Node.js, npm және MongoDB Server қажет. MongoDB жергілікті қызметі қосулы болуы керек немесе MongoDB Atlas URI қолданылады.

1. Жоба бумасында тәуелділіктерді орнатыңыз:

   ```powershell
   npm.cmd install
   ```

2. `.env.example` файлын `.env` атауымен көшіріп, мәндерді орнатыңыз. `JWT_SECRET` кемінде 32 таңбадан тұратын құпия мән болуы керек. TMDB кілтін тек `.env` файлына енгізіңіз.

3. Даму серверін іске қосыңыз:

   ```powershell
   npm.cmd run dev
   ```

   Немесе кәдімгі іске қосу:

   ```powershell
   npm.cmd start
   ```

4. Браузерде `http://localhost:3000` ашыңыз. Сервер мен дерекқордың күйі `http://localhost:3000/health` және `http://localhost:3000/health/db` мекенжайларында көрінеді.

`npm` PowerShell скрипті ретінде шектелген Windows жүйесінде `npm.cmd` командасын пайдаланыңыз.

## Каталогқа тест фильмдерін қосу

TMDB API кілті дайын болмаса, жергілікті MongoDB-ге 15 фильм, жанр, актер және режиссерден тұратын демо деректерін бір рет қосыңыз:

```powershell
npm.cmd run seed:movies
```

Скрипт фильмдерді атауы бойынша сәйкестендіреді: қайта іске қосқанда бар жазбаларды жаңартады, қайталама фильм қоспайды. Постер суреттері TMDB-дің ашық image CDN сілтемелерін пайдаланады; API кілті қажет емес. Серверді қайта іске қосқанда деректер MongoDB-де сақталып, каталогта көрінеді.

## Environment Variables

| Айнымалы | Міндетті | Мақсаты |
|---|---:|---|
| `PORT` | Жоқ | Сервер порты; әдепкісі `3000` |
| `HOST` | Жоқ | Тыңдайтын интерфейс; әдепкісі `127.0.0.1` |
| `NODE_ENV` | Жоқ | Жұмыс ортасы; жергілікті дамытуға `development` |
| `MONGODB_URI` | Иә | MongoDB URI; жергілікті әдепкі үлгісі `.env.example` ішінде |
| `JWT_SECRET` | Иә | JWT қолтаңбасының құпия кілті, кемінде 32 таңба |
| `JWT_EXPIRES_IN` | Жоқ | JWT жарамдылық мерзімі; әдепкісі `1d` |
| `TMDB_API_KEY` | TMDB үшін | TMDB API кілті; серверде ғана сақталады |
| `ENABLE_TEST_ENDPOINTS` | Жоқ | Тек жергілікті 500 қате демосын қосады; әдепкісі `false` |
| `ADMIN_EMAIL` | Admin CLI үшін | Бұрын тіркелген аккаунтты әкімші ету кезінде уақытша беріледі |

`.env` Git-ке қосылмайды. Құпия кілттерді репозиторийге, скриншотқа немесе Postman Collection экспортына қоспаңыз.

## API Endpoint-тері

Толық request/response мысалдары, статус кодтары және JWT талаптары Swagger-де берілген: [`/api-docs`](http://localhost:3000/api-docs/). Ашық спецификация: [`docs/openapi.json`](./docs/openapi.json).

| Әдіс | Endpoint | Қолжетімділік |
|---|---|---|
| `GET` | `/api/movies` | Ашық |
| `GET` | `/api/movies/:id` | Ашық |
| `GET` | `/api/movies/genre/:id` | Ашық |
| `POST` | `/api/movies` | Admin |
| `PUT` | `/api/movies/:id` | Admin |
| `DELETE` | `/api/movies/:id` | Admin |
| `GET` | `/api/movies.xml` | Ашық, XML |
| `GET` | `/api/genres`, `/api/actors`, `/api/directors` | Ашық |
| `POST`, `PUT`, `DELETE` | `/api/genres`, `/api/actors`, `/api/directors` (өзгерту үшін `/:id`) | Admin |
| `GET` | `/api/reviews` | Ашық |
| `POST` | `/api/reviews` | Кіру қажет; пікір иесі токеннен алынады |
| `POST` | `/api/auth/register` | Ашық; жаңа рөл әрқашан `user` |
| `POST` | `/api/auth/login` | Ашық; JWT қайтарады |
| `GET` | `/api/users/me` | JWT қажет |
| `GET` | `/api/tmdb/movies/:tmdbId` | Ашық; TMDB кілті серверде |

Веб беттер: `GET /` — каталог, `GET /movies/:id` — фильм ақпараты, `GET /login` және `GET /register` — аутентификация, `GET /profile` — профиль, `GET /admin` және `GET /admin/movies` — әкімші панелі мен фильмдерді басқару. Әкімші беттерінің API әрекеттері сервердегі JWT/RBAC тексеруімен қорғалған. Auth маршруттары 15 минут ішінде 10 сұраныспен шектеледі.

## Әкімші аккаунтын дайындау

Ашық тіркелу сұранысы `role` жіберілсе де әкімші рөлін бермейді. Алдымен пайдаланушыны `/api/auth/register` арқылы тіркеңіз, кейін PowerShell-де тіркелген email-ді уақытша көрсетіп, әкімшіге көтеріңіз:

```powershell
$env:ADMIN_EMAIL = "admin@example.com"
npm.cmd run admin:promote
Remove-Item Env:ADMIN_EMAIL
```

Әкімші құпиясөзін команда жолына немесе чатқа жазбаңыз; оны Postman-ның жеке Environment ішінде сақтаңыз.

## Swagger және Postman

- Swagger UI: `http://localhost:3000/api-docs/`
- OpenAPI JSON: `http://localhost:3000/api-docs/openapi.json`
- Postman Collection: [`docs/postman_collection.json`](./docs/postman_collection.json)
- Postman Environment үлгісі: [`docs/postman_environment.json`](./docs/postman_environment.json)

Postman ішінде **Import** арқылы Collection мен Environment файлдарын таңдаңыз. `adminEmail` және `adminPassword` мәндерін жеке, экспортталмайтын Environment ішінде сақтаңыз. Коллекция тест жанр/актер/режиссер/фильм құрады және бір пікір қалдырады; ағымдағы API-де пікірді жою маршруты жоқ. Сондықтан коллекцияны уақытша MongoDB базасымен орындаған дұрыс. Әдейі 500 қатесін көру үшін жергілікті `.env` ішінде `NODE_ENV=development`, `ENABLE_TEST_ENDPOINTS=true` деп орнатып, серверді қайта іске қосыңыз. Бұл маршрут production режимінде қосылмайды.

## Тестілеу

```powershell
npm.cmd test
npm.cmd audit
```

Тесттер Mongoose валидацияларын, CRUD маршруттарын, auth/RBAC, алдаулы/жарамсыз токендерді, HTTP қате жауаптарын, XML, EJS, OpenAPI және TMDB сервисінің сыртқы жауаптарын mock арқылы тексереді. API интеграциялық тесттері `movie_catalog_test` және `movie_catalog_auth_test` атты бөлек жергілікті базаларды пайдаланады; соңында сол базаларды тазартады. Нақты Postman орындалуы осы test runner нәтижесінен бөлек.

## Есептер және жариялау күйі

- СӨЖ №1 есебі: [`docs/srs1_report.md`](./docs/srs1_report.md)
- СӨЖ №2 есебі: [`docs/srs2_report.md`](./docs/srs2_report.md)

Render Blueprint конфигурациясы [`render.yaml`](./render.yaml) ішінде дайын. Орналастыру үшін:

1. Жобаны GitHub репозиторийіне жариялап, Render аккаунтына қосыңыз.
2. MongoDB Atlas-та дерекқор жасап, Atlas Network Access бөлімінде Render серверлеріне қосылуға рұқсат беріңіз. MongoDB URI-ін құпия сақтаңыз.
3. Render-де **New + → Blueprint** арқылы осы репозиторийді қосыңыз. Blueprint `HOST=0.0.0.0`, `NODE_ENV=production` және денсаулық тексерісін орнатады; `JWT_SECRET` автоматты түрде жасалады.
4. Render сұраған `MONGODB_URI` және `TMDB_API_KEY` мәндерін Dashboard ішіндегі Environment Variables бөлімінде енгізіңіз. Оларды GitHub-қа немесе осы файлға қоспаңыз.
5. Орналастыру біткен соң Render URL-де `/health`, `/health/db`, `/api/movies`, `/api/tmdb/movies/603` және `/api-docs/` мекенжайларын тексеріңіз. Жұмыс істейтін URL мен нәтижелерді тек нақты сәтті deployment-тен кейін есепке қосыңыз.

GitHub-қа жариялау, Atlas-пен қосылу және Render deployment әлі орындалған жоқ. Render үшін бастапқы конфигурация дайын, бірақ жұмыс істейтін production URL жоқ.
