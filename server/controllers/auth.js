import bcrypt from 'bcrypt';
import cron from 'node-cron';
import transporter from '../middlewares/transporter.js';
import 'dotenv/config.js'

// User Model
import { User } from '../models/user.js';
import { signToken } from '../middlewares/authMiddleware.js';

const TOKEN_EXPIRATION_DAYS = 30;

export async function signUp(req, res) {
    const { email, username, city, agreeToTerms, password } = req.body;

    const salts = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salts);
    const code = `${Math.floor(Math.random() * 9999)}-${Math.floor(Math.random() * 9999)}-${Math.floor(Math.random() * 9999)}-${Math.floor(Math.random() * 9999)}`;

    const newUser = new User({
        email,
        username,
        city,
        agreeToTerms,
        password: hashedPassword,
        verificationLink: code,
    })

    try {

        const isUserExisted = await User.findOne({ email: email });
        const isUserNameExisted = await User.findOne({ username: username });

        if (isUserNameExisted) return res.status(409).json({ error: 'Username is already taken', success: false });
        if (isUserExisted) return res.status(409).json({ error: 'Email has been used', success: false });

        const message = {
            from: "'Tapi' <noreply@tapi.cards>",
            to: email,
            subject: 'SignUp Verification - Tapi',
            html: `<p>${process.env.MAIN_WEB_URL}/verify/${code}</p>`
        };

        await transporter.sendMail(message);

        await newUser.save();

        return res.status(200).json({ message: "Successfully Registered! check your email for verify your account.", success: true });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
    }
}

export async function logIn(req, res) {
    const { usernameOrEmail, password } = req.body;

    try {

        const foundUser = await User.findOne({
            $or: [{ email: usernameOrEmail }, { username: usernameOrEmail }]
        });

        if (!foundUser) {
            return res.status(409).json({ error: 'Invalid Credentials, try register yourself!', success: false });
        }

        if (!foundUser.isVerified) {
            return res.status(409).json({ error: 'Try verifying yourself through the link that is already sent on your registered email.', success: false });
        }

        const comparePass = await bcrypt.compare(password, foundUser.password);

        if (!comparePass) {
            return res.status(401).json({ error: "Invalid Credentials", success: false });
        }

        const token = await signToken(foundUser.email, foundUser.username);

        if (token === "Internal Server Error") {
            return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
        }

        foundUser.tokens?.push({
            token,
            createdAt: new Date(Date.now())
        });
        await foundUser.save();

        return res.status(200).json({ success: true, token, message: "Login Successful." });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
    }
}

export async function forgotPassChallenge(req, res) {
    const { email } = req.body;

    try {
        const foundUser = await User.findOne({ email });

        if (!foundUser) {
            return res.status(409).json({ error: 'There is no user with this email, try register yourself!', success: false });
        }

        let otp = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');

        foundUser.otp = {
            otp,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000)
        }

        foundUser.save();

        const message = {
            from: "'Tapi' <noreply@tapi.cards>",
            to: email,
            subject: 'OTP For Password Recovery - Tapi',
            html: `<p>${otp}</p>`
        };

        await transporter.sendMail(message);

        return res.status(200).json({ message: 'The OTP is sent to your email!', success: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
    }
}

export async function verifyOTP(req, res) {
    const { email, otp } = req.body;

    try {
        const foundUser = await User.findOne({ email });

        if (!foundUser) {
            return res.status(409).json({ error: 'There is no user with this email, try register yourself!', success: false });
        }

        if (new Date() > new Date(foundUser.otp.expiresAt)) {
            return res.status(400).json({ error: "OTP is expired, try re-generate it!", success: false });
        }

        if (parseInt(otp) !== foundUser.otp.otp) {
            return res.status(400).json({ error: "Wrong OTP entered!", success: false });
        }

        return res.status(200).json({ message: "OTP matched!", success: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
    }
}

export async function forgotPass(req, res) {
    const { email, otp, password } = req.body;

    try {

        if (!otp) {
            return res.status(409).json({ error: 'OTP is required!', success: false });
        }

        const foundUser = await User.findOne({ email });

        if (!foundUser) {
            return res.status(409).json({ error: 'There is no user with this email, try register yourself!', success: false });
        }

        if (parseInt(otp) !== foundUser.otp.otp) {
            return res.status(400).json({ error: "Wrong OTP entered!", success: false });
        }

        const comparePass = await bcrypt.compare(password, foundUser.password);

        if (comparePass) {
            return res.status(401).json({ error: "Old password cannot be the new password.", success: false });
        }

        const salts = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salts);

        foundUser.password = hashedPassword;
        foundUser.save();
        return res.status(200).json({ message: "Password is changed successfully!", success: true });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
    }
}

export async function verify(req, res) {
    const { code } = req.query;

    try {
        const foundUser = await User.findOne({ verificationLink: code });

        if (!foundUser) {
            return res.status(409).json({ error: 'There is no valid verification code comparing to this, try register yourself!', success: false });
        }

        if (foundUser.isVerified) {
            return res.status(409).json({ error: 'The user is already verified!', success: false });
        }

        foundUser.isVerified = true;
        foundUser.save()

        return res.status(200).json({ message: "User is successfully verified, now you can login yourself to access your account.", success: true })
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
    }
}

function isTokenExpired(createdAt) {
    const createdDate = new Date(createdAt);
    const expirationDate = new Date(createdDate);
    expirationDate.setDate(createdDate.getDate() + TOKEN_EXPIRATION_DAYS);
    return expirationDate < new Date();
}

export async function getUserData(req, res) {
    try {
        const user = await User.findOne({ email: req.data.email })
            .select('username email city isVerified createdAt')
            .lean();

        if (!user) {
            return res.status(404).json({ error: "User not found", success: false });
        }

        return res.status(200).json({
            success: true,
            username: user.username,
            email: user.email,
            city: user.city,
            isVerified: user.isVerified,
            createdAt: user.createdAt
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Somthing went wrong, try again later!", success: false });
    }
}

cron.schedule('0 0 * * *', async () => {
    console.log('Running the token cleanup task...');

    try {
        const users = await User.find();

        for (const user of users) {
            const validTokens = user.tokens.filter(token => {
                const createdAt = token.createdAt instanceof Date ? token.createdAt : new Date(token.createdAt);
                return !isTokenExpired(createdAt);
            });

            if (validTokens.length !== user.tokens.length) {
                user.tokens = validTokens;
                await user.save();
                console.log(`Expired tokens removed for user: ${user.email}`);
            }
        }

    } catch (err) {
        console.error('Error during token cleanup:', err);
    }
});

cron.schedule('0 0 * * *', async () => {
    console.log('Running task for removing unverified users...');

    try {
        const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

        const usersToDelete = await User.find({
            isVerified: false,
            createdAt: { $lt: threeDaysAgo }
        });

        for (const user of usersToDelete) {
            await User.deleteOne({ _id: user._id });
            console.log(`Deleted unverified user: ${user.email}`);
        }

    } catch (err) {
        console.error('Error during unverified user cleanup:', err);
    }
});