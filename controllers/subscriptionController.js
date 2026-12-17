const mongoose = require("mongoose");
const Subscription = require("../models/Subscription");
const checkEligibility = require("../eligibilityEngine");

const formatDateOnly = (value) => {
    if (!value) return "";
    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().slice(0, 10);
};

const toEligibilityInput = (subscription) => ({
    subscriberName: subscription.subscriberName || "",
    email: subscription.email || "",
    phone: subscription.phone || "",
    subscriptionType: subscription.subscriptionType || "",
    startDate: formatDateOnly(subscription.startDate),
    expiryDate: formatDateOnly(subscription.expiryDate),
    paymentStatus: subscription.paymentStatus || "",
    subscriptionStatus: subscription.subscriptionStatus || ""
});

const handleControllerError = (res, error, fallbackMessage) => {
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    return res.status(500).json({
        success: false,
        message: fallbackMessage
    });
};

// GET ALL SUBSCRIPTIONS
const getSubscriptions = async (req, res) => {
    try {
        const subscriptions = await Subscription.find();

        res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: subscriptions
        });

    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve subscriptions");
    }
};


// GET ONE SUBSCRIPTION
const getSubscriptionById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription not found"
            });
        }

        res.status(200).json({
            success: true,
            data: subscription
        });

    } catch (error) {
        return handleControllerError(res, error, "Failed to retrieve subscription");
    }
};


// ADD SUBSCRIPTION
const addSubscription = async (req, res) => {
    try {
        const body = req.body || {};
        const subscriberName = typeof body.subscriberName === "string" ? body.subscriberName.trim() : "";
        const email = typeof body.email === "string" ? body.email.trim() : "";
        const phone = typeof body.phone === "string" ? body.phone.trim() : "";
        const subscriptionType = typeof body.subscriptionType === "string" ? body.subscriptionType.trim() : "";
        const { startDate, expiryDate, paymentStatus, subscriptionStatus } = body;

        if (
            !subscriberName ||
            !email ||
            !phone ||
            !subscriptionType ||
            !startDate ||
            !expiryDate ||
            !paymentStatus ||
            !subscriptionStatus
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const parsedStart = new Date(startDate);
        const parsedExpiry = new Date(expiryDate);
        if (isNaN(parsedStart.getTime()) || isNaN(parsedExpiry.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid startDate or expiryDate"
            });
        }

        const subscription = await Subscription.create({
            subscriberName,
            email,
            phone,
            subscriptionType,
            startDate,
            expiryDate,
            paymentStatus,
            subscriptionStatus
        });

        res.status(201).json({
            success: true,
            message: "Subscription added successfully",
            data: subscription
        });

    } catch (error) {
        return handleControllerError(res, error, "Failed to add subscription");
    }
};


// UPDATE SUBSCRIPTION
const updateSubscription = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        const allowedFields = [
            "subscriberName",
            "email",
            "phone",
            "subscriptionType",
            "startDate",
            "expiryDate",
            "paymentStatus",
            "subscriptionStatus"
        ];
        const updates = {};
        for (const field of allowedFields) {
            if (req.body && req.body[field] !== undefined) {
                updates[field] =
                    typeof req.body[field] === "string"
                        ? req.body[field].trim()
                        : req.body[field];
            }
        }

        const subscription = await Subscription.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Subscription updated successfully",
            data: subscription
        });

    } catch (error) {
        return handleControllerError(res, error, "Failed to update subscription");
    }
};


// DELETE SUBSCRIPTION
const deleteSubscription = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        const subscription = await Subscription.findByIdAndDelete(req.params.id);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Subscription deleted successfully"
        });

    } catch (error) {
        return handleControllerError(res, error, "Failed to delete subscription");
    }
};


// CHECK ELIGIBILITY (Engine 2 integration)
const checkSubscriptionEligibility = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription not found"
            });
        }

        const eligibility = checkEligibility(toEligibilityInput(subscription));

        subscription.eligibilityStatus = eligibility.status;
        subscription.eligibilityReason = eligibility.reason;
        await subscription.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            data: {
                subscription,
                eligibilityStatus: eligibility.status,
                eligibilityReason: eligibility.reason
            }
        });

    } catch (error) {
        return handleControllerError(res, error, "Failed to check eligibility");
    }
};


module.exports = {
    getSubscriptions,
    getSubscriptionById,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    checkSubscriptionEligibility
};