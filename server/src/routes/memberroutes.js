const express = require("express");

const authenticate = require("../middlewares/authmiddleware");
const authorize = require("../middlewares/rolemiddleware");
const requireActive = require("../middlewares/activemiddleware");

const {
    validateMemberId,
    validateMemberStatus
} = require("../validators/membervalidators");

const {
    allMembers,
    getMember,
    changeMemberStatus
} = require("../controllers/membercontrollers");

const router = express.Router();

router.get(
    "/",
    authenticate,
    authorize("librarian"),
    requireActive,
    allMembers
);

router.get(
    "/:id",
    authenticate,
    authorize("librarian"),
    requireActive,
    validateMemberId,
    getMember
);

router.patch(
    "/:id/status",
    authenticate,
    authorize("librarian"),
    requireActive,
    validateMemberId,
    validateMemberStatus,
    changeMemberStatus
);

module.exports = router;