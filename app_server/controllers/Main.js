var User = require('../model/users');

module.exports.index = function(req, res) {
    res.render('index', { title: 'Loc8r' });
};

module.exports.signin = function(req, res) {
    res.render('signin', { title: 'Sign in' });
};

module.exports.review = function(req, res) {
    res.render('locations-review-form', { title: 'Add Review', message: '' });
};

module.exports.register = function(req, res) {
    res.render('register', { title: 'Register' });
};

module.exports.handleSignin = async function(req, res) {
    try {
        var user = await User.findOne({ username: req.body.username });

        if (user && user.password === req.body.password) {
            return res.redirect('/');
        }

        return res.render('signin', { title: 'Sign in', error: 'Invalid username or password' });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

module.exports.handleRegister = async function(req, res) {
    try {
        if (req.body.password !== req.body.confirmPassword) {
            return res.render('register', { title: 'Register', error: 'Passwords do not match' });
        }

        var existing = await User.findOne({ username: req.body.username });
        if (existing) {
            return res.render('register', { title: 'Register', error: 'Username already exists' });
        }

        await User.create({ username: req.body.username, password: req.body.password });
        return res.redirect('/signin');
    } catch (err) {
        res.status(500).send(err.message);
    }
};