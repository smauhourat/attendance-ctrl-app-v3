import { getPendingAttendances, clearPendingAttendances, saveEvents } from './db';
import { syncAttendances, fetchEvents } from './api';

// Obsolete function, kept for reference
export const syncPendingAttendances_old = async () => {
    try {
        const pending = await getPendingAttendances();
        if (pending.length > 0) {
            const success = await syncAttendances(pending);
            if (success) {
                await clearPendingAttendances();
                return { success: true, count: pending.length };
            }
        }
        return { success: false, count: 0 };
    } catch (error) {
        console.error('Sync failed:', error);
        return { success: false, error };
    }
};

// Obsolete function, kept for reference
export const checkAndSync = async () => {
    console.log(`checkAndSync........${(new Date()).toLocaleTimeString() }`)
    //await new Promise(resolve => setTimeout(resolve, 2000));
    const pending = await getPendingAttendances();
    if (pending.length > 0) {
        return await syncPendingAttendances();
    }
    return { success: true, count: 0 };
};

const syncPendingAttendances = async (pendingAttendances) => {
    try {
        const success = await syncAttendances(pendingAttendances);
        if (success) {
            await clearPendingAttendances();
            return { success: true, count: pendingAttendances.length };
        }    
    } catch (error) {
        console.error('Sync failed:', error);
        return { success: false, error };
    }    
}

export const syncAllData = async () => {

    // First sync pending attendances
    const pendingAttendances = await getPendingAttendances();
    if (pendingAttendances.length > 0) {
        await syncPendingAttendances(pendingAttendances);
    }

    // Get Events from Server to Local DB
    const events = await fetchEvents();
    console.log(`Fetched ${events.length} events from server`);
    console.log(events);
    if (events.length > 0) {
        await saveEvents(events);
        console.log(`Saved ${events.length} events to local DB`);
    } else {
        console.log('No events to save');
    }
};