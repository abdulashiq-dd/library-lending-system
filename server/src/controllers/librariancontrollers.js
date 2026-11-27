const {
    promoteToLibrarian
} = require("../services/librarianservices");

const promoteLibrarian = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await promoteToLibrarian(email);

        return res.status(200).json({
            success: true,
            message: "Member promoted to librarian successfully",
            data: user
        });

    } catch (error) {

        if (error.message === "User not found") {
            return res.status(404).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === "User is already a librarian") {
            return res.status(409).json({
                success: false,
                message: error.message
            });
        }

        if (error.message === "User account is deactivated") {
            return res.status(403).json({
                success: false,
                message: error.message
            });
        }

        if (
            error.message ===
            "User cannot be promoted. Check active loans or account status"
        ) {
            return res.status(409).json({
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
    promoteLibrarian
};