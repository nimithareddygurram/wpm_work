var mongoose = require('mongoose');
var Location = require('./location');
var dbURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/loc8r';

mongoose.connect(dbURI);

mongoose.connection.on('connected', function() {
    console.log('Mongoose connected to ' + dbURI);
    seedLocations();
});

mongoose.connection.on('error', function(err) {
    console.log('Mongoose connection error: ' + err);
});

mongoose.connection.on('disconnected', function() {
    console.log('Mongoose disconnected');
});

async function seedLocations() {
    try {
        var seeds = [{
            name: 'Starcups',
            address: '125 High Street, Reading, RG6 1PS',
            rating: 3,
            facilities: ['Hot drinks', 'Food', 'Premium wifi'],
            distance: '100m',
            openingTimes: [
                { days: 'Monday - Friday', opening: '7:00am', closing: '7:00pm', closed: false },
                { days: 'Saturday', opening: '8:00am', closing: '5:00pm', closed: false },
                { days: 'Sunday', opening: '', closing: '', closed: true }
            ],
            reviews: [{ author: 'Simon Holmes', rating: 5, reviewText: 'Great place to work.' }]
        }, {
            name: 'Cafe Hero',
            address: '125 High Street, Reading, RG6 1PS',
            rating: 4,
            facilities: ['Hot drinks', 'Food', 'Premium wifi'],
            distance: '200m',
            openingTimes: [
                { days: 'Monday - Friday', opening: '6:30am', closing: '6:00pm', closed: false }
            ],
            reviews: [{ author: 'Charlie Chaplin', rating: 4, reviewText: 'Fast wifi and good coffee.' }]
        }, {
            name: 'Burger Queen',
            address: '90 King Road, Reading, RG7 2ST',
            rating: 2,
            facilities: ['Food', 'Premium wifi'],
            distance: '250m',
            openingTimes: [
                { days: 'Monday - Sunday', opening: '11:00am', closing: '10:00pm', closed: false }
            ],
            reviews: [{ author: 'Mina Patel', rating: 2, reviewText: 'Good burgers but noisy.' }]
        }];

        for (var seed of seeds) {
            await Location.findOneAndUpdate({ name: seed.name }, { $set: seed }, { upsert: true, new: true, setDefaultsOnInsert: true });
        }
    } catch (err) {
        console.log('Seed error: ' + err);
    }
}