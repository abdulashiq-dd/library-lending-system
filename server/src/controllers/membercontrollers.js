const {
    getAllMembers,
    getMemberById,
    updateMemberStatus
} = require("../services/memberservices");

// Get all members

const allMembers = async (req, res) => {

    try {

        const {
            search = "",
            status = "",
            page = "1",
            limit = "10"
        } = req.query;

        // Validate search

        if (
            typeof search !== "string" ||
            search.length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid search value"
            });
        }

        // Validate status

        const allowedStatuses = [
            "",
            "active",
            "inactive"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid member status"
            });
        }

        // Validate pagination

        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !/^[1-9]\d*$/.test(page) ||
            !/^[1-9]\d*$/.test(limit)
        ) {
            return res.status(400).json({
                success: false,
                message: "Page and limit must be positive integers"
            });
        }

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isSafeInteger(pageNumber) ||
            !Number.isSafeInteger(limitNumber) ||
            pageNumber > 100000 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Page or limit exceeds allowed range"
            });
        }

        const result = await getAllMembers(
            search,
            status,
            pageNumber,
            limitNumber
        );

        return res.status(200).json({
            success: true,
            message: "Members retrieved successfully",
            count: result.members.length,
            pagination: {
                totalMembers: result.totalMembers,
                totalPages: result.totalPages,
                currentPage: result.currentPage,
                limit: result.limit
            },
            data: result.members
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get individual member

const getMember = async (req, res) => {

    try {

        const memberId = req.params.id;

        const member = await getMemberById(memberId);

        return res.status(200).json({
            success: true,
            message: "Member retrieved successfully",
            data: member
        });

    } catch (error) {

        if (error.message === "Member not found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Activate or deactivate member

const changeMemberStatus = async (req, res) => {

    try {

        const memberId = req.params.id;

        const { isActive } = req.body;

        const member = await updateMemberStatus(
            memberId,
            isActive
        );

        return res.status(200).json({
            success: true,
            message: isActive
                ? "Member activated successfully"
                : "Member deactivated successfully",
            data: member
        });

    } catch (error) {

        if (error.message === "Member not found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    allMembers,
    getMember,
    changeMemberStatus
};