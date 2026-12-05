import B2 from "backblaze-b2";
import 'dotenv/config';
import { Coupon } from "../models/coupon.js";
import { User } from "../models/user.js";
import { Order } from "../models/order.js";
import { Card } from "../models/card.js";

const b2 = new B2({
    applicationKeyId: process.env.B2_KEY_ID,
    applicationKey: process.env.B2_APPLICATION_KEY,
});

export async function uploadImage(req, res) {

    try {
        const { imageBase64 } = req.body;

        const fileId = Math.floor(Math.random() * 999999);

        if (!imageBase64) {
            return res.status(400).json({ error: "Missing imageBase64", success: false });
        }

        await b2.authorize();

        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, "base64");

        const uploadUrl = await b2.getUploadUrl({
            bucketId: process.env.B2_BUCKET_ID,
        });

        const result = await b2.uploadFile({
            uploadUrl: uploadUrl.data.uploadUrl,
            uploadAuthToken: uploadUrl.data.authorizationToken,
            fileName: `${Date.now()}-${fileId}`,
            data: buffer,
        });

        const imageUrl = `${process.env.SERVER_URL}/images/${result.data.fileId}`;

        return res.json({
            success: true,
            url: imageUrl,
        });
    } catch (error) {
        console.log("Upload failed:", error.message);
        return res.status(500).json({ error: "Something went wrong, try again later.", success: false });
    }
}

export async function getImage(req, res) {
    try {
        await b2.authorize();

        const file = await b2.downloadFileById({
            fileId: req.params.fileId,
            responseType: "stream",
        });

        res.setHeader("Content-Type", "image/png");
        file.data.pipe(res);
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching image");
    }
}

export async function applyCoupon(req, res) {
    const { code } = req.body;

    try {
        const isCouponExisted = await Coupon.findOne({ code });

        if (!isCouponExisted) {
            return res.status(404).json({ error: "Coupon not existed", success: false });
        }

        let currentDate = new Date();
        let expiryDate = new Date(isCouponExisted.expiry);

        if (expiryDate < currentDate) {
            return res.status(400).json({ error: "Coupon is expired", success: false });
        }

        return res.status(200).json({ success: true, discount: isCouponExisted.discount });
    } catch (error) {
        console.log("Coupon failed:", error.message);
        return res.status(500).json({ error: "Something went wrong, try again later.", success: false });
    }
}

export async function checkOut(req, res) {

    const { checkoutData } = req.body;

    try {
        const user = await User.findOne({ 'tokens.token': checkoutData.token });

        const checkOutObject = new Order({
            orderId: `order_${Math.floor(Math.random() * 9999)}`,
            personalData: checkoutData.formData,
            card: checkoutData.cardData,
            paymentMethod: checkoutData.paymentMethod == '' ? 'coupon' : checkoutData.paymentMethod,
            onlinePaymentDetails: checkoutData.paymentMethod !== 'online' ? {} : checkoutData.onlinePaymentDetails,
            couponCode: checkoutData.couponCode,
            email: user.email,
            status: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            total: checkoutData.calculateTotal,
            discount: checkoutData.discount
        });

        await checkOutObject.save();

        const isCardIdExisted = await Card.findOne({ cardId: checkoutData.cardData.customLink });

        if (isCardIdExisted) {
            return res.status(401).json({ success: false, error: "Custom link must be unique" });
        }

        const newCard = new Card({
            displayName: checkoutData.cardData.displayName,
            cardId: checkoutData.cardData.customLink,
            isActive: false
        });

        await newCard.save();

        if (checkoutData.couponCode !== '') {
            const coupon = await Coupon.findOne({ code: checkoutData.couponCode });

            if (coupon.oneTime) {
                await Coupon.findOneAndDelete({ code: checkoutData.couponCode })
            }
        }

        return res.status(200).json({ success: true });

    } catch (error) {
        console.log("Checkout failed:", error.message);
        return res.status(500).json({ error: "Something went wrong, try again later.", success: false });
    }
}

export async function getOrderedCards(req, res) {
    const { page, limit = 5 } = req.query;

    try {
        const orderedCard = await Order.find({ email: req.data.email }).sort({ createdAt: -1 }).skip((parseInt(page) - 1) * parseInt(limit)).limit(parseInt(limit));

        if (orderedCard.length < 1) {
            return res.status(404).json({ error: "No ordered cards found", success: false });
        }

        const totalItems = await Order.countDocuments({ email: req.data.email })

        let cardsData = await orderedCard.map((order) => {
            return {
                cardId: order.card.customLink,
                displayName: order.card.displayName,
                status: order.status,
            }
        })

        return res.status(200).json({ success: true, cardsData, currentPage: parseInt(page), totalItems, totalPages: Math.ceil(totalItems / limit) })
    } catch (error) {
        console.log("Feteching ordered cards failed:", error.message);
        return res.status(500).json({ error: "Something went wrong, try again later.", success: false });
    }
} 