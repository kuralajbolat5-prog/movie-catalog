const genreLabels = {
  Action: 'Боевик',
  Adventure: 'Приключения',
  Animation: 'Анимация',
  Comedy: 'Комедия',
  Crime: 'Криминал',
  Documentary: 'Документальный фильм',
  Drama: 'Драма',
  Family: 'Семейный',
  Fantasy: 'Фэнтези',
  History: 'История',
  Horror: 'Ужасы',
  Music: 'Музыка',
  Mystery: 'Детектив',
  Romance: 'Мелодрама',
  'Science Fiction': 'Фантастика',
  'TV Movie': 'Телефильм',
  Thriller: 'Триллер',
  War: 'Военный',
  Western: 'Вестерн'
};

function genreLabel(name) {
  return genreLabels[name] || name;
}

module.exports = genreLabel;
