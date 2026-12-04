require('dotenv').config();

const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const Actor = require('../models/Actor');
const Director = require('../models/Director');
const Genre = require('../models/Genre');
const Movie = require('../models/Movie');

const imageBaseUrl = 'https://image.tmdb.org/t/p/w500';

const seedMovies = [
  {
    title: 'Inception',
    description: 'Опытный вор проникает в чужие сны, чтобы красть секреты, и получает задание, способное изменить его жизнь.',
    releaseYear: 2010,
    genres: ['Science Fiction', 'Action', 'Thriller'],
    actors: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt'],
    director: 'Christopher Nolan',
    duration: 148,
    rating: 8.8,
    poster: 'oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg'
  },
  {
    title: 'Interstellar',
    description: 'Когда будущее Земли оказывается под угрозой, пилот отправляется в космическую экспедицию на поиски нового дома для человечества.',
    releaseYear: 2014,
    genres: ['Science Fiction', 'Adventure', 'Drama'],
    actors: ['Matthew McConaughey', 'Anne Hathaway'],
    director: 'Christopher Nolan',
    duration: 169,
    rating: 8.7,
    poster: 'gEU2QniE6E77NI6lCU6MxlNBvIx.jpg'
  },
  {
    title: 'Titanic',
    description: 'Случайная встреча на борту знаменитого лайнера сближает двух молодых пассажиров во время его рокового первого рейса.',
    releaseYear: 1997,
    genres: ['Romance', 'Drama'],
    actors: ['Leonardo DiCaprio', 'Kate Winslet'],
    director: 'James Cameron',
    duration: 195,
    rating: 7.9,
    poster: '9xjZS2rlVxm8SFx8kPC3aIGCOYQ.jpg'
  },
  {
    title: 'Avatar',
    description: 'Бывший морской пехотинец отправляется на далёкую луну, где оказывается втянут в борьбу за её жителей и их родной мир.',
    releaseYear: 2009,
    genres: ['Science Fiction', 'Adventure', 'Action'],
    actors: ['Sam Worthington', 'Zoe Saldaña'],
    director: 'James Cameron',
    duration: 162,
    rating: 7.9,
    poster: 'kyeqWdyUXW608qlYkRqosgbbJyK.jpg'
  },
  {
    title: 'The Dark Knight',
    description: 'Бэтмен противостоит преступному гению, чьи атаки подвергают испытанию Готэм и его идеалы.',
    releaseYear: 2008,
    genres: ['Action', 'Crime', 'Drama'],
    actors: ['Christian Bale', 'Heath Ledger'],
    director: 'Christopher Nolan',
    duration: 152,
    rating: 9.0,
    poster: 'qJ2tW6WMUDux911r6m7haRef0WH.jpg'
  },
  {
    title: 'Harry Potter and the Philosopher’s Stone',
    description: 'В свой одиннадцатый день рождения сирота узнаёт о мире магии и начинает учиться в необычной школе.',
    releaseYear: 2001,
    genres: ['Fantasy', 'Adventure'],
    actors: ['Daniel Radcliffe', 'Emma Watson'],
    director: 'Chris Columbus',
    duration: 152,
    rating: 7.7,
    poster: 'wuMc08IPKEatf9rnMNXvIDxqP4W.jpg'
  },
  {
    title: 'The Matrix',
    description: 'Программист раскрывает правду о мире, в котором живёт, и присоединяется к сопротивлению ради свободы человечества.',
    releaseYear: 1999,
    genres: ['Science Fiction', 'Action'],
    actors: ['Keanu Reeves', 'Carrie-Anne Moss'],
    director: 'Lana Wachowski and Lilly Wachowski',
    duration: 136,
    rating: 8.7,
    poster: 'f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg'
  },
  {
    title: 'Joker',
    description: 'Неудачливый комик из Готэма переживает тяжёлые перемены, пока его жизнь постепенно рушится.',
    releaseYear: 2019,
    genres: ['Crime', 'Drama', 'Thriller'],
    actors: ['Joaquin Phoenix', 'Robert De Niro'],
    director: 'Todd Phillips',
    duration: 122,
    rating: 8.2,
    poster: 'udDclJoHjfjb8Ekgsd4FDteOkCU.jpg'
  },
  {
    title: 'Avengers: Endgame',
    description: 'После сокрушительной потери команда героев вновь объединяется, чтобы выполнить последнюю миссию и вернуть утраченное.',
    releaseYear: 2019,
    genres: ['Action', 'Adventure', 'Science Fiction'],
    actors: ['Robert Downey Jr.', 'Chris Evans'],
    director: 'Anthony Russo and Joe Russo',
    duration: 181,
    rating: 8.4,
    poster: 'or06FN3Dka5tukK1e9sl16pB3iy.jpg'
  },
  {
    title: 'Spider-Man: No Way Home',
    description: 'Из-за неудачного заклинания Питер Паркер встречает неожиданных гостей и задумывается о том, что значит быть ответственным.',
    releaseYear: 2021,
    genres: ['Action', 'Adventure', 'Science Fiction'],
    actors: ['Tom Holland', 'Zendaya'],
    director: 'Jon Watts',
    duration: 148,
    rating: 8.2,
    poster: '1g0dhYtq4irTY1GPXvft6k4YLjm.jpg'
  },
  {
    title: 'Parasite',
    description: 'Две семьи из разных миров оказываются связаны хитроумной договорённостью, которая неожиданно выходит из-под контроля.',
    releaseYear: 2019,
    genres: ['Drama', 'Thriller', 'Comedy'],
    actors: ['Song Kang-ho', 'Lee Sun-kyun'],
    director: 'Bong Joon Ho',
    duration: 132,
    rating: 8.5,
    poster: '7IiTTgloJzvGI1TAYymCfbfl3vT.jpg'
  },
  {
    title: 'The Shawshank Redemption',
    description: 'Банкир, оказавшийся в тюрьме, находит настоящую дружбу и не теряет надежды даже спустя долгие годы за решёткой.',
    releaseYear: 1994,
    genres: ['Drama', 'Crime'],
    actors: ['Tim Robbins', 'Morgan Freeman'],
    director: 'Frank Darabont',
    duration: 142,
    rating: 9.3,
    poster: 'q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg'
  },
  {
    title: 'Gladiator',
    description: 'Преданный римский полководец оказывается на арене, где борется за справедливость и возможность встретиться с императором.',
    releaseYear: 2000,
    genres: ['Action', 'Adventure', 'Drama'],
    actors: ['Russell Crowe', 'Joaquin Phoenix'],
    director: 'Ridley Scott',
    duration: 155,
    rating: 8.5,
    poster: 'ty8TGRuvJLPUmAR1H1nRIsgwvim.jpg'
  },
  {
    title: 'Dune',
    description: 'Молодой наследник отправляется на опасную пустынную планету, где редкий ресурс становится причиной борьбы за власть.',
    releaseYear: 2021,
    genres: ['Science Fiction', 'Adventure', 'Drama'],
    actors: ['Timothée Chalamet', 'Rebecca Ferguson'],
    director: 'Denis Villeneuve',
    duration: 155,
    rating: 8.0,
    poster: 'd5NXSklXo0qyIYkgV94XAgMIckC.jpg'
  },
  {
    title: 'Forrest Gump',
    description: 'Добродушный мужчина рассказывает о необыкновенной жизни, полной перемен и неожиданных встреч.',
    releaseYear: 1994,
    genres: ['Drama', 'Romance'],
    actors: ['Tom Hanks', 'Robin Wright'],
    director: 'Robert Zemeckis',
    duration: 142,
    rating: 8.8,
    poster: 'arw2vcBveWOVZr6pxd9XTd1TdQa.jpg'
  }
].map((movie) => ({
  ...movie,
  poster: `${imageBaseUrl}/${movie.poster}`
}));

async function findOrCreateReference(Model, name, cache) {
  if (!cache.has(name)) {
    cache.set(name, Model.findOneAndUpdate(
      { name },
      { $setOnInsert: { name } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).exec());
  }

  return cache.get(name);
}

async function seedMovieCatalog() {
  await connectDatabase();

  const genreCache = new Map();
  const actorCache = new Map();
  const directorCache = new Map();
  let created = 0;
  let updated = 0;

  for (const movieData of seedMovies) {
    const [genres, actors, director] = await Promise.all([
      Promise.all(movieData.genres.map((name) => findOrCreateReference(Genre, name, genreCache))),
      Promise.all(movieData.actors.map((name) => findOrCreateReference(Actor, name, actorCache))),
      findOrCreateReference(Director, movieData.director, directorCache)
    ]);

    const existingMovie = await Movie.exists({ title: movieData.title });
    const movieFields = { ...movieData };
    delete movieFields.genres;
    delete movieFields.actors;
    delete movieFields.director;
    await Movie.findOneAndUpdate(
      { title: movieData.title },
      {
        $set: {
          ...movieFields,
          genre: genres.map((genre) => genre._id),
          actors: actors.map((actor) => actor._id),
          director: director._id
        }
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    if (existingMovie) updated += 1;
    else created += 1;
  }

  console.log(`Movie catalog seed complete: ${created} created, ${updated} updated.`);
}

if (require.main === module) {
  seedMovieCatalog()
    .catch((error) => {
      console.error('Movie catalog seed failed:', error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.disconnect();
    });
}

module.exports = { seedMovieCatalog };
