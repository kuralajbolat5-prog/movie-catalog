const express = require('express');
const { renderCatalog, renderMovieDetails } = require('../controllers/viewController');

const router = express.Router();

router.get('/', renderCatalog);
router.get('/login', (req, res) => res.render('login', { pageTitle: 'Вход в систему' }));
router.get('/register', (req, res) => res.render('register', { pageTitle: 'Регистрация' }));
router.get('/profile', (req, res) => res.render('profile', { pageTitle: 'Личный кабинет' }));
router.get('/admin', (req, res) => res.render('admin', { pageTitle: 'Панель администратора' }));
router.get('/admin/movies', (req, res) => res.render('admin-movies', { pageTitle: 'Управление фильмами' }));
router.get('/movies/:id', renderMovieDetails);

module.exports = router;
