"use server";

import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

/**
 * Onboard user (create or update user in DB)
 */
export const onBoardUser = async () => {
    try {
        const user = await currentUser();

        if (!user) {
            return { success: false, error: "No authenticated user found" };
        }

        const { id, firstName, lastName, imageUrl, emailAddresses } = user;

        const newUser = await db.user.upsert({
            where: {
                clerkId: id,
            },
            update: {
                firstName: firstName || null,
                lastName: lastName || null,
                imageUrl: imageUrl || null,
                email: emailAddresses?.[0]?.emailAddress || "",
            },
            create: {
                clerkId: id,
                firstName: firstName || null,
                lastName: lastName || null,
                imageUrl: imageUrl || null,
                email: emailAddresses?.[0]?.emailAddress || "",
            },
        });

        return {
            success: true,
            user: newUser,
            message: "User onboarded successfully",
        };
    } catch (error) {
        console.error("❌ Error onboarding user:", error);
        return { success: false, error: "Failed to onboard user" };
    }
};

/**
 * Get current user role
 */
export const currentUserRole = async () => {
    try {
        const user = await currentUser();

        if (!user) return null;

        const roleData = await db.user.findUnique({
            where: {
                clerkId: user.id,
            },
            select: {
                role: true,
            },
        });

        return roleData?.role || null;
    } catch (error) {
        console.error("❌ Error fetching user role:", error);
        return null;
    }
};

/**
 * Get full current user data
 */
export const getCurrentUserData = async () => {
    try {
        const user = await currentUser();

        if (!user) return null;

        const data = await db.user.findUnique({
            where: {
                clerkId: user.id,
            },
            include: {
                submissions: true,
                solvedProblems: true,
                playlists: true,
            },
        });

        return data;
    } catch (error) {
        console.error("❌ Error fetching user:", error);
        return null;
    }
};

/**
 * Alias export (prevents Turbopack import errors)
 */
export { getCurrentUserData as getCurrentUser };
