const User = require("../models/usermodels");

// Get all members

const getAllMembers = async (
    search = "",
    status = "",
    page = 1,
    limit = 10
) => {

    const filter = {
        role: "member"
    };

    // Search by name or email

    if (search.trim()) {

        const escapedSearch = search.trim()
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        filter.$or = [
            {
                name: {
                    $regex: escapedSearch,
                    $options: "i"
                }
            },
            {
                email: {
                    $regex: escapedSearch,
                    $options: "i"
                }
            }
        ];
    }

    // Filter by account status

    if (status === "active") {
        filter.isActive = true;
    }

    if (status === "inactive") {
        filter.isActive = false;
    }

    // Pagination

    const skip = (page - 1) * limit;

    const totalMembers = await User.countDocuments(filter);

    const members = await User.find(filter)
        .select("name email role isActive activeLoanCount createdAt")
        .sort({
            createdAt: -1,
            _id: -1
        })
        .skip(skip)
        .limit(limit)
        .lean();

    return {
        members,
        totalMembers,
        totalPages: Math.ceil(totalMembers / limit),
        currentPage: page,
        limit
    };
};

// Get individual member

const getMemberById = async (memberId) => {

    const member = await User.findOne({
        _id: memberId,
        role: "member"
    })
    .select("name email role isActive activeLoanCount createdAt")
    .lean();

    if (!member) {
        throw new Error("Member not found");
    }

    return member;
};

// Activate or deactivate member

const updateMemberStatus = async (memberId, isActive) => {

    const member = await User.findOneAndUpdate(
        {
            _id: memberId,
            role: "member"
        },
        {
            $set: {
                isActive
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    )
    .select("name email role isActive activeLoanCount createdAt");

    if (!member) {
        throw new Error("Member not found");
    }

    return member;
};

module.exports = {
    getAllMembers,
    getMemberById,
    updateMemberStatus
};