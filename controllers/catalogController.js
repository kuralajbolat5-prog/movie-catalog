const Actor = require('../models/Actor');
const Director = require('../models/Director');
const Genre = require('../models/Genre');
const AppError = require('../utils/AppError');

async function listGenres(req, res) {
  const genres = await Genre.find().sort({ name: 1 });
  res.status(200).json(genres);
}

async function listActors(req, res) {
  const actors = await Actor.find().sort({ name: 1 });
  res.status(200).json(actors);
}

async function listDirectors(req, res) {
  const directors = await Director.find().sort({ name: 1 });
  res.status(200).json(directors);
}

function createCatalogCrudHandlers(Model, resourceName) {
  const label = resourceName[0].toUpperCase() + resourceName.slice(1);
  const errorCode = `${resourceName.toUpperCase()}_NOT_FOUND`;

  return {
    create: async (req, res) => {
      const resource = await Model.create(req.body);
      return res.status(201).json(resource);
    },
    update: async (req, res) => {
      const resource = await Model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true
      });

      if (!resource) {
        throw new AppError(404, `${label} not found`, errorCode);
      }

      return res.status(200).json(resource);
    },
    delete: async (req, res) => {
      const resource = await Model.findByIdAndDelete(req.params.id);

      if (!resource) {
        throw new AppError(404, `${label} not found`, errorCode);
      }

      return res.status(204).end();
    }
  };
}

module.exports = {
  actorCrud: createCatalogCrudHandlers(Actor, 'actor'),
  directorCrud: createCatalogCrudHandlers(Director, 'director'),
  genreCrud: createCatalogCrudHandlers(Genre, 'genre'),
  listActors,
  listDirectors,
  listGenres
};
