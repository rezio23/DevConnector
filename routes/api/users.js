const express = require('express');
const router = express.Router();
const gravatar = require('gravatar');
const bcrypt = require('bcryptjs'); // Important to add js
const jwt = require('jsonwebtoken');
const config = require('config'); // Import jwtSecret
const { check, validationResult } = require('express-validator'); // Can find out in the Documentation

// User models
const User = require('../../models/User')

// @route       POST api/users
// @desc        Register User
// @access      Public

router.post(
    '/',
    [ // Validation
        check('name', 'Name is required!').not().isEmpty(),
        check('email', 'Please include a valid email!').isEmail(),
        check('password','Please enter a password with at least 6 characters!',).isLength({ min: 6 }),
    ],
    async (req, res) => { // Register
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
        }

        const { name, email, password } = req.body;

        // Validation Existed User
        try {
            let user = await User.findOne({ email });

            if(user){
                res.status(400).json({ errors: [{ message: 'User already existed!'}] });

            }

            // Get User Gravatar Based on Email
            const avatar = gravatar.url(email, {
                s: '200', // size String 200
                r: 'pg',
                d: 'mm' // Default avatar
            });

            user = new User({
                name,
                email,
                avatar,
                password
            });

            // Encrypt Password Using Bcrypt
            const salt = await bcrypt.genSalt(10); // Recommend from documentation 10

            user.password = await bcrypt.hash(password, salt); // Hash password

            await user.save(); // Save to database

            // Return json web token
            const payload = {
                user: {
                    id: user.id
                }
            }
            
            jwt.sign(
                payload, 
                config.get('jwtSecret'),
                { expiresIn: 36000 },
                (err, token) => {
                    if(err) throw err;
                    res.json({ token });
                }
            );

            // To see the id -> Copy the token from POSTMAN -> jwt.io -> Paste the token -> the ID will be in Payload data

        } catch (err) {
            console.log(err.message);
            res.status(500).send('Server error!');
        }

    },
);

module.exports = router;
