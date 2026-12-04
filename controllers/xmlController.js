const { create } = require('xmlbuilder2');
const Movie = require('../models/Movie');

async function exportMoviesXml(req, res) {
  const movies = await Movie.find()
    .populate('genre', 'name')
    .populate('actors', 'name')
    .populate('director', 'name')
    .sort({ title: 1 });

  const root = create({ version: '1.0', encoding: 'UTF-8' }).ele('movies');

  for (const movie of movies) {
    const movieElement = root.ele('movie', { id: movie.id });
    movieElement.ele('title').txt(movie.title);
    movieElement.ele('description').txt(movie.description);
    movieElement.ele('releaseYear').txt(String(movie.releaseYear));
    movieElement.ele('duration').txt(String(movie.duration));
    movieElement.ele('rating').txt(String(movie.rating));

    const genresElement = movieElement.ele('genres');
    for (const genre of movie.genre) {
      if (genre) {
        genresElement.ele('genre').txt(genre.name);
      }
    }

    const actorsElement = movieElement.ele('actors');
    for (const actor of movie.actors) {
      if (actor) {
        actorsElement.ele('actor').txt(actor.name);
      }
    }

    movieElement.ele('director').txt(movie.director ? movie.director.name : '');
    movieElement.ele('poster').txt(movie.poster);
  }

  res.status(200).type('application/xml').send(root.end({ prettyPrint: true }));
}

module.exports = { exportMoviesXml };
