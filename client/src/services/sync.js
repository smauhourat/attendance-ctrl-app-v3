import { getPendingAttendances, clearPendingAttendances, saveEvents } from './db';
import { syncAttendances, fetchEvents } from './api';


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
    //console.log(`Found ${pendingAttendances.length} pending attendances to sync`);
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