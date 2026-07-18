var express = require('express');
var router = express.Router();
var ctrlLocations = require('../controllers/locations');
var ctrlothers = require('../controllers/others');
var ctrlmain = require('../controllers/Main');

router.get('/', ctrlLocations.homelist);
router.get('/locations', ctrlLocations.locationInfo);
router.get('/locations/:locationName', ctrlLocations.locationInfo);
router.get('/location1', ctrlLocations.locationInfo1);
router.get('/location2', ctrlLocations.locationInfo2);
router.get('/location/review/new', ctrlLocations.addReview);
router.get('/location/review/new/:locationName', ctrlLocations.addReview);
router.post('/location/review/new', ctrlLocations.doAddReview);
router.post('/location/review/new/:locationName', ctrlLocations.doAddReview);

router.get('/about', ctrlothers.about);

router.get('/signin', ctrlmain.signin);
router.post('/signin', ctrlmain.handleSignin);
router.post('/login', ctrlmain.handleSignin);
router.get('/review', ctrlmain.review);
router.get('/register', ctrlmain.register);
router.post('/register', ctrlmain.handleRegister);

module.exports = router;