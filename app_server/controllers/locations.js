var mongoose = require('mongoose');
var Location = mongoose.models.Location || require('../model/location');

var defaultLocationName = 'Starcups';

function buildLocationView(location) {
    var reviewCount = location.reviews && location.reviews.length ? location.reviews.length : 0;
    var rating = location.rating;

    if (reviewCount > 0) {
        var total = location.reviews.reduce(function(sum, review) {
            return sum + review.rating;
        }, 0);
        rating = Math.round((total / reviewCount) * 10) / 10;
    }

    return {
        name: location.name,
        address: location.address,
        rating: rating,
        facilities: location.facilities || [],
        distance: location.distance || '100m'
    };
}

function getDefaultReviews(locationName) {
    if (locationName === 'Cafe Hero') {
        return [{ author: 'Charlie Chaplin', rating: 4, reviewText: 'Fast wifi and good coffee.' }];
    }

    if (locationName === 'Burger Queen') {
        return [{ author: 'Mina Patel', rating: 2, reviewText: 'Good burgers but noisy.' }];
    }

    return [{ author: 'Simon Holmes', rating: 5, reviewText: 'Great place to work.' }];
}

async function getLocation(name) {
    var locationName = name || defaultLocationName;
    var location = await Location.findOne({ name: locationName }).lean();

    if (!location) {
        location = await Location.create({
            name: locationName,
            address: '125 High Street, Reading, RG6 1PS',
            rating: 3,
            facilities: ['Hot drinks', 'Food', 'Premium wifi'],
            distance: '100m',
            openingTimes: [],
            reviews: getDefaultReviews(locationName)
        });
    } else if (!location.reviews || location.reviews.length === 0) {
        location.reviews = getDefaultReviews(locationName);
        location.rating = location.reviews.reduce(function(sum, item) {
            return sum + item.rating;
        }, 0) / location.reviews.length;
        await Location.findByIdAndUpdate(location._id, { reviews: location.reviews, rating: location.rating });
    }

    return location;
}

module.exports.homelist = async function(req, res) {
    try {
        var locations = await Location.find().lean();
        if (locations.length === 0) {
            locations = await Location.create([{ name: 'Starcups', address: '125 High Street, Reading, RG6 1PS', rating: 3, facilities: ['Hot drinks', 'Food', 'Premium wifi'], distance: '100m', openingTimes: [], reviews: [] }, { name: 'Cafe Hero', address: '125 High Street, Reading, RG6 1PS', rating: 4, facilities: ['Hot drinks', 'Food', 'Premium wifi'], distance: '200m', openingTimes: [], reviews: [] }, { name: 'Burger Queen', address: '90 King Road, Reading, RG7 2ST', rating: 2, facilities: ['Food', 'Premium wifi'], distance: '250m', openingTimes: [], reviews: [] }]);
        }

        res.render('location-list', {
            title: 'Loc8r',
            pageHeader: {
                title: 'Loc8r',
                strapline: 'Find places to work with wifi near you!'
            },
            sidebar: 'Looking for wifi and a seat? Loc8r helps you find places to work when out and about. Perhaps with coffee, cake or a pint? Let Loc8r help you find the place you are looking for.',
            locations: locations.map(buildLocationView)
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

module.exports.locationInfo = async function(req, res) {
    try {
        var locationName = req.params.locationName || req.query.name || defaultLocationName;
        var location = await getLocation(locationName);
        res.render('location-info', { title: location.name, location: location });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

module.exports.locationInfo1 = async function(req, res) {
    try {
        var location = await getLocation();
        res.render('locations-info1', { title: location.name, location: location });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

module.exports.locationInfo2 = async function(req, res) {
    try {
        var location = await getLocation();
        res.render('locations-info2', { title: location.name, location: location });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

module.exports.addReview = async function(req, res) {
    try {
        var locationName = req.params.locationName || req.query.name || defaultLocationName;
        var location = await getLocation(locationName);
        res.render('locations-review-form', { title: 'Add Review', location: location, message: '' });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

module.exports.doAddReview = async function(req, res) {
    try {
        var locationName = req.params.locationName || req.body.locationName || req.query.name || defaultLocationName;
        var location = await getLocation(locationName);
        var review = {
            author: req.body.name || 'Anonymous',
            rating: Number(req.body.rating) || 5,
            reviewText: req.body.review || 'No comments provided'
        };

        location.reviews = location.reviews || [];
        location.reviews.push(review);
        location.rating = Math.round((location.reviews.reduce(function(sum, item) {
            return sum + item.rating;
        }, 0) / location.reviews.length) * 10) / 10;

        await Location.findByIdAndUpdate(location._id, { reviews: location.reviews, rating: location.rating });
        res.redirect('/locations/' + encodeURIComponent(location.name));
    } catch (err) {
        res.status(500).send(err.message);
    }
};