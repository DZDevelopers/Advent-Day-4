import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";

initializeApp({
    credential: applicationDefault(),
    databaseURL: "https://mytree-1e484-default-rtdb.europe-west1.firebasedatabase.app"
});

export const gifts = getDatabase().ref("gifts");

// Possible positions on the Christmas tree (percentages)
const positions = [
    { x: 50, y: 20 },
    { x: 40, y: 30 },
    { x: 50, y: 30 },
    { x: 60, y: 30 },
    { x: 30, y: 40 },
    { x: 45, y: 40 },
    { x: 60, y: 40 },
    { x: 70, y: 40 },
    { x: 20, y: 50 },
    { x: 35, y: 50 },
    { x: 50, y: 50 },
    { x: 65, y: 50 },
    { x: 80, y: 50 },
    { x: 20, y: 60 },
    { x: 35, y: 60 },
    { x: 50, y: 60 },
    { x: 65, y: 60 },
    { x: 80, y: 60 },
    { x: 15, y: 70 },
    { x: 30, y: 70 },
    { x: 45, y: 70 },
    { x: 60, y: 70 },
    { x: 75, y: 70 },
    { x: 85, y: 70 }
];

export async function addGift(name: string, message: string) {
    const giftKey = gifts.push().key;

    if (!giftKey) {
        throw new Error("Could not generate gift ID");
    }

    // Random ornament
    const picture = `gift${Math.floor(Math.random() * 7) + 1}.png`;

    // Allocate a free position atomically
    const result = await gifts.transaction((current) => {
        const allGifts = current || {};

        const occupied = Object.values(allGifts) as any[];

        const available = positions.filter(position => {
            return !occupied.some(gift => {
                if (gift.x == null || gift.y == null) return false;

                const distance = Math.hypot(
                    (Number(gift.x) - position.x) * 0.8,
                    Number(gift.y) - position.y
                );

                return distance < 10;
            });
        });

        // No positions left
        if (available.length === 0) {
            return;
        }

        const position = available[Math.floor(Math.random() * available.length)];
                // Make sure a position was found
                if (!position) {
                    return;
                    }

        allGifts[giftKey] = {
            name,
            message,
            picture,
            x: position.x,
            y: position.y
        };

        return allGifts;
    });

    if (!result.committed) {
        throw new Error("The Christmas tree is full!");
    }

    return result.snapshot.child(giftKey).val();
}
