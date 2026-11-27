require("dotenv").config();

const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const assert = require("node:assert/strict");
const connectDB = require("../config/db");

const testTransaction = async () => {

    let session;
    let collection;

    try {

        await connectDB();

        collection = await mongoose.connection.db.createCollection(
            `transaction_test_${randomUUID()}`
        );

        await collection.insertMany([
            {
                name: "book",
                availableCopies: 5
            },
            {
                name: "member",
                activeLoanCount: 0
            }
        ]);

        session = await mongoose.startSession();

        // Test 1: Successful transaction

        await session.withTransaction(async () => {

            await collection.updateOne(
                { name: "book" },
                { $inc: { availableCopies: -1 } },
                { session }
            );

            await collection.updateOne(
                { name: "member" },
                { $inc: { activeLoanCount: 1 } },
                { session }
            );

        });

        const committedBook = await collection.findOne({
            name: "book"
        });

        const committedMember = await collection.findOne({
            name: "member"
        });

        assert.equal(committedBook.availableCopies, 4);
        assert.equal(committedMember.activeLoanCount, 1);

        console.log("Commit test passed");
        console.log("Available copies:", committedBook.availableCopies);
        console.log("Active loans:", committedMember.activeLoanCount);

        // Test 2: Failed transaction

        const simulatedError = new Error("Simulated failure");

        try {

            await session.withTransaction(async () => {

                await collection.updateOne(
                    { name: "book" },
                    { $inc: { availableCopies: -1 } },
                    { session }
                );

                await collection.updateOne(
                    { name: "member" },
                    { $inc: { activeLoanCount: 1 } },
                    { session }
                );

                throw simulatedError;

            });

        } catch (error) {

            if (error !== simulatedError) {
                throw error;
            }

            console.log("Transaction aborted:", error.message);
        }

        const rolledBackBook = await collection.findOne({
            name: "book"
        });

        const rolledBackMember = await collection.findOne({
            name: "member"
        });

        assert.equal(rolledBackBook.availableCopies, 4);
        assert.equal(rolledBackMember.activeLoanCount, 1);

        console.log("Rollback test passed");
        console.log("Available copies:", rolledBackBook.availableCopies);
        console.log("Active loans:", rolledBackMember.activeLoanCount);

    } catch (error) {

        console.error("Transaction test failed:", error.message);
        process.exitCode = 1;

    } finally {

        try {

            if (session) {
                await session.endSession();
            }

            if (collection) {
                await collection.drop();
            }

        } finally {

            await mongoose.disconnect();

        }
    }
};

testTransaction();