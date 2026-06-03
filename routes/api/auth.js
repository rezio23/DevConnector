const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const auth = require('../../middleware/auth'); // Use middleware
const jwt = require('jsonwebtoken');
const config = require('config'); // Import jwtSecret
const { check, validationResult } = require('express-validator'); // Can find out in the Documentation

const User = require('../../models/User');

// @route       GET api/auth
// @desc        Test route
// @access      Public

router.get('/', auth, async(req,res) => {
    try {
        const user = await User.findById(req.user.id).select('-password'); // No need to send the password
        res.json(user);
    } catch (err) {
        console.log(err.message);
        res.status(500).send('Server Error!');
    }
});

// @route       POST api/auth
// @desc        Authenticate User & Get Token
// @access      Public

router.post(
    '/',
    [ // Validation
        check('email', 'Please include a valid email!').isEmail(),
        check('password','Password is required!',).exists(),
    ],
    async (req, res) => { // Register
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
        }

        const { email, password } = req.body;

        // Validation Existed User
        try {
            let user = await User.findOne({ email });

            if(!user){
                res.status(400).json({ errors: [{ message: 'Invalid Credentials!'}] });

            }

            // Check if the password matched
            const isMatch = await bcrypt.compare(password, user.password);
            if(!isMatch){
                return res.status(400).json({ errors: [{ msg: 'Invalid Credentials!'}] });
            }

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

        } catch (err) {
            console.log(err.message);
            res.status(500).send('Server error!');
        }

    },
);

module.exports = router;