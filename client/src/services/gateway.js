import { fetchEvents as fetchEventsAPI, markAttendance as markAttendanceAPI } from './api';
import { getOpenEvents as fetchEventsDB, saveAttendance as saveAttendanceDB, saveEventsFromMongo, updateEventAttendeeStatus } from './db';

// Recupera los eventos, intenta traerlos llamando a la api y si no tiene exito llama a la base local
export const getEvents = async () => {
    try {
        return await fetchEventsDB();
    } catch (dbError) {
        console.error('Error fetching events from DB:', dbError);
        return [];
    }
}

export const toggleAttendance = async (attendance) => {
    
}

export const markAttendance = async (attendance) => {
    try {
        await saveAttendanceDB(attendance);
        await updateEventAttendeeStatus(attendance.eventId, attendance.personId, true, attendance.timestamp);

    } catch (error) {
        console.error('Error marking attendance to DB:', error);
        throw error;
    }
}

export const markUnAttendance = async (attendance) => {
    try {
        console.log('Marking unattendance:', attendance);
        await saveAttendanceDB(attendance);
        await updateEventAttendeeStatus(attendance.eventId, attendance.personId, false, attendance.timestamp);

    } catch (error) {
        console.error('Error unmarking attendance to DB:', error);
        throw error;
    }
}

// export const markAttendance = async (attendance) => {
//     try {
//         console.log('Marking attendance:', attendance)
//         const response = await markAttendanceAPI(attendance);

//         if (!response.ok) {
//             throw new Error('Error marking attendance on server');
//         }

//         // Si la API funciona, también actualizar localmente para consistencia
//         await saveAttendanceDB(attendance);
//         await updateEventAttendeeStatus(attendance.eventId, attendance.personId, true, attendance.timestamp);

//         return response.json();
//     } catch (apiError) {
//         console.warn('Error marking attendance to API:', apiError);
//         console.log('Falling back to local storage...');

//         try {
//             // Guardar en base local
//             await saveAttendanceDB(attendance);

//             // Actualizar el estado del asistente en el evento local
//             await updateEventAttendeeStatus(attendance.eventId, attendance.personId, true, attendance.timestamp);

//             return { success: true, offline: true };
//         } catch (dbError) {
//             console.error('Error marking attendance to DB:', dbError);
//             throw dbError;
//         }
//     }
// }